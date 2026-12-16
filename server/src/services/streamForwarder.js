const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

/* =========================================================
   FFMPEG CONFIGURATION
========================================================= */

const FFMPEG_PATH =
    process.env.FFMPEG_PATH ||
    (process.platform === "win32"
        ? "C:\\ffmpeg\\bin\\ffmpeg.exe"
        : "ffmpeg");

const MAX_RETRIES = 3;
const RETRY_DELAYS = [2000, 5000, 10000];
const STOP_TIMEOUT_MS = 5000;

/* =========================================================
   FORWARDER STORAGE
========================================================= */

const activeForwarders = new Map();
const forwarderStatuses = new Map();
const forwarderConfigs = new Map();
const retryTimers = new Map();
const retryAttempts = new Map();
const stopTimers = new Map();
const qualityTimers = new Map();
const bitrateSamples = new Map();
const fpsSamples = new Map();

// Bounded quality incident history. Events are created only when a
// destination changes quality state, not on every monitoring poll.
const MAX_QUALITY_EVENTS = Math.max(
    50,
    Number(process.env.FORWARDER_MAX_QUALITY_EVENTS) || 200
);
const { serverDataPath } = require("../utils/dataPaths");
const QUALITY_INCIDENTS_FILE = process.env.FORWARDER_QUALITY_INCIDENTS_FILE
    ? path.resolve(process.env.FORWARDER_QUALITY_INCIDENTS_FILE)
    : serverDataPath("quality_incidents.json");

function loadQualityEvents() {
    try {
        if (!fs.existsSync(QUALITY_INCIDENTS_FILE)) {
            return [];
        }

        const parsed = JSON.parse(fs.readFileSync(QUALITY_INCIDENTS_FILE, "utf8"));
        return Array.isArray(parsed)
            ? parsed.filter((event) => event && typeof event === "object").slice(0, MAX_QUALITY_EVENTS)
            : [];
    } catch (error) {
        console.error("[Forwarder] Could not load quality incident history:", error.message);
        return [];
    }
}

let qualityEvents = loadQualityEvents();
let qualityEventSequence = 0;

function persistQualityEvents() {
    try {
        fs.mkdirSync(path.dirname(QUALITY_INCIDENTS_FILE), { recursive: true });
        fs.writeFileSync(
            QUALITY_INCIDENTS_FILE,
            JSON.stringify(qualityEvents, null, 2),
            "utf8"
        );
    } catch (error) {
        console.error("[Forwarder] Could not persist quality incident history:", error.message);
    }
}

// Thresholds can be tuned through environment variables per deployment.
const MIN_OUTPUT_FPS = Math.max(1, Number(process.env.FORWARDER_MIN_OUTPUT_FPS) || 20);
const BITRATE_VARIATION_THRESHOLD = Math.min(
    1,
    Math.max(0.05, Number(process.env.FORWARDER_BITRATE_VARIATION_THRESHOLD) || 0.5)
);
const BITRATE_SAMPLE_WINDOW = 10;
const FRAME_STALL_MS = Math.max(
    5000,
    Number(process.env.FORWARDER_FRAME_STALL_MS) || 10000
);

/* =========================================================
   URL / ERROR SANITIZATION
========================================================= */

function sanitizeLog(message, secrets = []) {
    let text = String(message ?? "");

    // Hide RTMP / RTMPS / HTTP URLs from logs.
    text = text.replace(
        /(?:rtmp|rtmps|srt|https?):\/\/[^\s"'<>]+/gi,
        "[STREAM_URL_REDACTED]"
    );

    // Hide known stream keys.
    for (const secret of secrets) {
        if (!secret) continue;

        text = text
            .split(String(secret))
            .join("[STREAM_KEY_REDACTED]");
    }

    return text;
}

/* =========================================================
   EXTRACT SECRETS FROM DESTINATION URL
========================================================= */

function getSecretsFromUrl(url) {
    const secrets = [];

    try {
        const parsed = new URL(String(url));

        const pathParts = parsed.pathname
            .split("/")
            .filter(Boolean);

        if (pathParts.length > 0) {
            secrets.push(pathParts[pathParts.length - 1]);
        }

        for (const [, value] of parsed.searchParams.entries()) {
            if (value) {
                secrets.push(value);
            }
        }

        if (parsed.username) {
            secrets.push(parsed.username);
        }

        if (parsed.password) {
            secrets.push(parsed.password);
        }
    } catch {
        // Ignore invalid URLs during secret extraction.
    }

    return secrets.filter(Boolean);
}

/* =========================================================
   GET FORWARDER SECRETS
========================================================= */

function getForwarderSecrets(streamId) {
    const config = forwarderConfigs.get(streamId);

    if (!config) {
        return [];
    }

    return getSecretsFromUrl(config.destinationUrl);
}

/* =========================================================
   SANITIZE STATUS DETAILS
========================================================= */

function sanitizeDetails(streamId, details = {}) {
    const secrets = getForwarderSecrets(streamId);
    const sanitized = {};

    for (const [key, value] of Object.entries(details)) {
        if (typeof value === "string") {
            sanitized[key] = sanitizeLog(value, secrets);
        } else if (Array.isArray(value)) {
            sanitized[key] = value.map((item) => {
                if (typeof item === "string") {
                    return sanitizeLog(item, secrets);
                }

                return item;
            });
        } else {
            sanitized[key] = value;
        }
    }

    return sanitized;
}

/* =========================================================
   FFMPEG PROGRESS METRICS
========================================================= */

function parseProgressNumber(value) {
    if (value === undefined || value === null || value === "") {
        return null;
    }

    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
}

function parseProgressMetrics(progress = {}) {
    const bitrateMatch = String(progress.bitrate || "").match(/^([0-9.]+)\s*(kbits\/s|Mbits\/s|bits\/s)$/i);
    const bitrateValue = bitrateMatch ? Number(bitrateMatch[1]) : null;
    const bitrateUnit = bitrateMatch ? bitrateMatch[2] : null;

    return {
        fps: parseProgressNumber(progress.fps),
        frame: parseProgressNumber(progress.frame),
        totalSizeBytes: parseProgressNumber(progress.total_size),
        outputTime: progress.out_time || null,
        outputTimeMs: parseProgressNumber(progress.out_time_ms),
        bitrate: Number.isFinite(bitrateValue) ? bitrateValue : null,
        bitrateUnit,
        speed: progress.speed && progress.speed !== "N/A" ? progress.speed : null,
        duplicateFrames: parseProgressNumber(progress.dup_frames),
        droppedFrames: parseProgressNumber(progress.drop_frames),
    };
}

function bitrateToKbps(value, unit) {
    if (!Number.isFinite(value)) return null;
    const normalizedUnit = String(unit || "").toLowerCase();
    if (normalizedUnit === "mbits/s") return value * 1000;
    if (normalizedUnit === "bits/s") return value / 1000;
    if (normalizedUnit === "kbits/s") return value;
    return null;
}

function recordQualityTransition(streamId, previousQualityStatus, nextQualityStatus, quality) {
    if (previousQualityStatus === nextQualityStatus) {
        return;
    }

    // The first healthy sample is a baseline, not an incident.
    if (nextQualityStatus === "unknown" || (previousQualityStatus === "unknown" && nextQualityStatus === "healthy")) {
        return;
    }

    const current = forwarderStatuses.get(streamId) || {};
    const isRecovery = nextQualityStatus === "healthy";
    const issues = Array.isArray(quality.issues) ? quality.issues : [];

    qualityEventSequence += 1;

    qualityEvents.unshift({
        id: `${Date.now()}-${qualityEventSequence}`,
        streamId,
        destinationId: current.destinationId ?? null,
        platform: current.platform ?? null,
        destinationName: current.destinationName ?? current.platform ?? "Destination",
        type: isRecovery ? "recovery" : "alert",
        fromStatus: previousQualityStatus || "unknown",
        toStatus: nextQualityStatus,
        severity: nextQualityStatus,
        message: isRecovery
            ? "Kualitas output kembali normal"
            : issues.map((issue) => issue.message).filter(Boolean).join("; ") || "Kualitas output menurun",
        issues: issues.map((issue) => ({
            code: issue.code,
            severity: issue.severity,
            message: issue.message,
            value: issue.value,
            threshold: issue.threshold,
            variation: issue.variation,
            stalledForMs: issue.stalledForMs,
            thresholdMs: issue.thresholdMs,
        })),
        occurredAt: quality.checkedAt || new Date().toISOString(),
    });

    if (qualityEvents.length > MAX_QUALITY_EVENTS) {
        qualityEvents.length = MAX_QUALITY_EVENTS;
    }

    persistQualityEvents();
}

function getQualityEvents() {
    return qualityEvents.slice();
}

function evaluateQuality(streamId, { checkFrameStall = false } = {}) {
    const previous = forwarderStatuses.get(streamId);
    if (!previous || !["connecting", "connected"].includes(previous.status)) return;

    const issues = [];
    let severity = "healthy";
    const now = Date.now();

    const currentFpsSamples = fpsSamples.get(streamId) || [];
    const averageFps = currentFpsSamples.length
        ? currentFpsSamples.reduce((sum, value) => sum + value, 0) / currentFpsSamples.length
        : null;
    if (
        currentFpsSamples.length >= 3 &&
        Number.isFinite(averageFps) &&
        averageFps > 0 &&
        averageFps < MIN_OUTPUT_FPS
    ) {
        issues.push({
            code: "low_fps",
            severity: "warning",
            message: `Rata-rata output FPS di bawah ${MIN_OUTPUT_FPS} FPS`,
            value: Number(averageFps.toFixed(2)),
            threshold: MIN_OUTPUT_FPS,
            samples: currentFpsSamples.length,
        });
        severity = "degraded";
    }

    const samples = bitrateSamples.get(streamId) || [];
    if (samples.length >= 5) {
        const mean = samples.reduce((sum, value) => sum + value, 0) / samples.length;
        const variance = samples.reduce((sum, value) => sum + ((value - mean) ** 2), 0) / samples.length;
        const coefficientOfVariation = mean > 0 ? Math.sqrt(variance) / mean : 0;
        if (coefficientOfVariation >= BITRATE_VARIATION_THRESHOLD) {
            issues.push({
                code: "bitrate_unstable",
                severity: "warning",
                message: "Bitrate output berubah secara signifikan",
                variation: Number(coefficientOfVariation.toFixed(3)),
                threshold: BITRATE_VARIATION_THRESHOLD,
            });
            severity = "degraded";
        }
    }

    const lastFrameAt = previous.lastFrameAt ? new Date(previous.lastFrameAt).getTime() : null;
    if (
        checkFrameStall &&
        Number.isFinite(previous.frame) &&
        previous.frame > 0 &&
        lastFrameAt &&
        now - lastFrameAt >= FRAME_STALL_MS
    ) {
        issues.push({
            code: "frame_stalled",
            severity: "critical",
            message: "Output tidak menghasilkan frame baru",
            stalledForMs: now - lastFrameAt,
            thresholdMs: FRAME_STALL_MS,
        });
        severity = "critical";
    }

    const quality = {
        status: severity,
        issues,
        checkedAt: new Date(now).toISOString(),
        thresholds: {
            minFps: MIN_OUTPUT_FPS,
            bitrateVariation: BITRATE_VARIATION_THRESHOLD,
            frameStallMs: FRAME_STALL_MS,
        },
    };

    const previousQualityStatus = previous.qualityStatus || previous.quality?.status || "unknown";

    forwarderStatuses.set(streamId, {
        ...previous,
        quality,
        qualityStatus: severity,
        qualityUpdatedAt: quality.checkedAt,
    });

    recordQualityTransition(
        streamId,
        previousQualityStatus,
        severity,
        quality
    );
}

function startQualityMonitor(streamId) {
    clearQualityMonitor(streamId);
    const timer = setInterval(() => evaluateQuality(streamId, { checkFrameStall: true }), 3000);
    if (typeof timer.unref === "function") timer.unref();
    qualityTimers.set(streamId, timer);
}

function clearQualityMonitor(streamId) {
    const timer = qualityTimers.get(streamId);
    if (timer) {
        clearInterval(timer);
        qualityTimers.delete(streamId);
    }
    bitrateSamples.delete(streamId);
    fpsSamples.delete(streamId);
}

function updateProgressMetrics(streamId, metrics) {
    const previous = forwarderStatuses.get(streamId) || {};
    const now = Date.now();
    const connectedAtMs = previous.connectedAt
        ? Date.parse(previous.connectedAt)
        : NaN;
    const uptimeSeconds = previous.status === "connected" && Number.isFinite(connectedAtMs)
        ? Math.max(0, Math.floor((now - connectedAtMs) / 1000))
        : null;
    const frameAdvanced = Number.isFinite(metrics.frame) &&
        (!Number.isFinite(previous.frame) || metrics.frame > previous.frame);
    const bitrateKbps = bitrateToKbps(metrics.bitrate, metrics.bitrateUnit);

    if (Number.isFinite(metrics.fps) && metrics.fps > 0) {
        const samples = fpsSamples.get(streamId) || [];
        samples.push(metrics.fps);
        if (samples.length > BITRATE_SAMPLE_WINDOW) samples.shift();
        fpsSamples.set(streamId, samples);
    }

    if (bitrateKbps !== null && bitrateKbps > 0) {
        const samples = bitrateSamples.get(streamId) || [];
        samples.push(bitrateKbps);
        if (samples.length > BITRATE_SAMPLE_WINDOW) samples.shift();
        bitrateSamples.set(streamId, samples);
    }

    forwarderStatuses.set(streamId, {
        ...previous,
        ...metrics,
        lastFrameAt: frameAdvanced ? new Date(now).toISOString() : previous.lastFrameAt || null,
        bitrateKbps,
        uptimeSeconds,
        metricsUpdatedAt: new Date(now).toISOString(),
        updatedAt: new Date(now).toISOString(),
    });

    evaluateQuality(streamId);
}

/* =========================================================
   UPDATE FORWARDER STATUS
========================================================= */

function updateStatus(streamId, status, details = {}) {
    const previous =
        forwarderStatuses.get(streamId) || {};

    const sanitizedDetails =
        sanitizeDetails(streamId, details);

    const updated = {
        ...previous,
        streamId,
        status,
        updatedAt: new Date().toISOString(),
        ...sanitizedDetails,
    };

    forwarderStatuses.set(streamId, updated);

    console.log(
        `[Forwarder] Status ${streamId}: ${status.toUpperCase()}`
    );

    return updated;
}

/* =========================================================
   TIMER MANAGEMENT
========================================================= */

function clearRetryTimer(streamId) {
    const timer = retryTimers.get(streamId);

    if (timer) {
        clearTimeout(timer);
        retryTimers.delete(streamId);
    }
}

function clearStopTimer(streamId) {
    const timer = stopTimers.get(streamId);

    if (timer) {
        clearTimeout(timer);
        stopTimers.delete(streamId);
    }
}

/* =========================================================
   CLEANUP FORWARDER STATE
========================================================= */

function cleanupForwarderState(
    streamId,
    { removeConfig = true } = {}
) {
    clearRetryTimer(streamId);
    clearStopTimer(streamId);
    clearQualityMonitor(streamId);

    retryAttempts.delete(streamId);

    if (removeConfig) {
        forwarderConfigs.delete(streamId);
    }
}

/* =========================================================
   SCHEDULE RETRY
========================================================= */

function scheduleRetry(streamId) {
    if (retryTimers.has(streamId)) {
        return;
    }

    const attempts =
        retryAttempts.get(streamId) || 0;

    if (attempts >= MAX_RETRIES) {
        updateStatus(streamId, "failed", {
            retryAttempt: attempts,
            maxRetries: MAX_RETRIES,
            retryDelayMs: null,
            nextRetryAt: null,
            lastError: "Maximum retry attempts reached",
        });

        console.warn(
            `[Forwarder] Retry limit reached: ${streamId}`
        );

        // Configuration remains available for manual retry.
        return;
    }

    const nextAttempt = attempts + 1;

    const delay =
        RETRY_DELAYS[attempts] ??
        RETRY_DELAYS[RETRY_DELAYS.length - 1];

    retryAttempts.set(streamId, nextAttempt);

    const nextRetryAt = new Date(Date.now() + delay).toISOString();

    updateStatus(streamId, "reconnecting", {
        retryAttempt: nextAttempt,
        maxRetries: MAX_RETRIES,
        retryDelayMs: delay,
        nextRetryAt,
    });

    console.log(
        `[Forwarder] Retry ${nextAttempt}/${MAX_RETRIES} for ${streamId} in ${delay / 1000}s`
    );

    const timer = setTimeout(() => {
        retryTimers.delete(streamId);

        const config =
            forwarderConfigs.get(streamId);

        if (!config) {
            console.warn(
                `[Forwarder] Retry cancelled: config not found for ${streamId}`
            );

            return;
        }

        const currentStatus =
            forwarderStatuses.get(streamId)?.status;

        if (
            currentStatus === "stopping" ||
            currentStatus === "stopped"
        ) {
            console.log(
                `[Forwarder] Retry cancelled: ${streamId} has been stopped`
            );

            return;
        }

        if (activeForwarders.has(streamId)) {
            console.log(
                `[Forwarder] Retry skipped: process already active for ${streamId}`
            );

            return;
        }

        updateStatus(streamId, "connecting", {
            retryAttempt: nextAttempt,
            maxRetries: MAX_RETRIES,
            retryDelayMs: null,
            nextRetryAt: null,
            lastAttemptAt: new Date().toISOString(),
        });

        console.log(
            `[Forwarder] Retrying relay: ${streamId}`
        );

        launchForwarder(
            streamId,
            config,
            { isRetry: true }
        );
    }, delay);

    retryTimers.set(streamId, timer);
}

/* =========================================================
   LAUNCH FFMPEG FORWARDER
========================================================= */

function launchForwarder(
    streamId,
    config,
    { isRetry = false } = {}
) {
    if (activeForwarders.has(streamId)) {
        console.log(
            `[Forwarder] Existing FFmpeg process retained: ${streamId}`
        );

        return true;
    }

    clearRetryTimer(streamId);
    clearStopTimer(streamId);

    const sourceUrl = config.sourceUrl;
    const destinationUrl = config.destinationUrl;
    const metadata = config.metadata || {};

    const secrets =
        getSecretsFromUrl(destinationUrl);

    const previousStatus =
        forwarderStatuses.get(streamId) || {};

    updateStatus(streamId, "connecting", {
        ...metadata,

        startedAt:
            isRetry && previousStatus.startedAt
                ? previousStatus.startedAt
                : new Date().toISOString(),

        connectedAt: null,
        stoppedAt: null,
        fps: null,
        frame: null,
        totalSizeBytes: null,
        outputTime: null,
        outputTimeMs: null,
        bitrate: null,
        bitrateUnit: null,
        speed: null,
        duplicateFrames: null,
        droppedFrames: null,
        uptimeSeconds: null,
        metricsUpdatedAt: null,
        lastFrameAt: null,
        bitrateKbps: null,
        quality: { status: "unknown", issues: [], checkedAt: null, thresholds: null },
        qualityStatus: "unknown",
        qualityUpdatedAt: null,
        lastAttemptAt: new Date().toISOString(),
        nextRetryAt: null,
        retryDelayMs: null,
        lastError: null,
        exitCode: null,
        signal: null,

        retryAttempt:
            retryAttempts.get(streamId) || 0,

        maxRetries: MAX_RETRIES,
    });

    /* =====================================================
       FFMPEG ARGUMENTS
    ===================================================== */

    const args = [
        "-hide_banner",
        "-loglevel",
        "debug",

        "-i",
        sourceUrl,

        "-c:v",
        "copy",

        "-c:a",
        "copy",

        "-max_muxing_queue_size",
        "1024",

        "-f",
        "flv",

        "-nostats",
        "-progress",
        "pipe:1",

        destinationUrl,
    ];

    console.log("------------------------------------");
    console.log("[Forwarder] Starting relay");
    console.log(`Forwarder ID: ${streamId}`);
    console.log("------------------------------------");

    let ffmpeg;

    try {
        ffmpeg = spawn(FFMPEG_PATH, args, {
            windowsHide: true,
            stdio: ["ignore", "pipe", "pipe"],
        });
    } catch (error) {
        const safeError =
            sanitizeLog(error.message, secrets);

        console.error(
            `[Forwarder] Failed to spawn FFmpeg (${streamId}): ${safeError}`
        );

        updateStatus(streamId, "failed", {
            lastError: safeError,
            stoppedAt: new Date().toISOString(),
        });

        scheduleRetry(streamId);

        return false;
    }

    activeForwarders.set(streamId, ffmpeg);
    startQualityMonitor(streamId);

    let stderrBuffer = "";
    let stdoutBuffer = "";

    let hasOutputError = false;
    let processErrorHandled = false;
    let closeHandled = false;
    let hasConnected = false;

    /* =====================================================
       HANDLE FFMPEG PROGRESS
    ===================================================== */

    const progressSnapshot = {};

    function handleProgressLine(rawLine) {
        const line = String(rawLine || "").trim();

        if (!line) return;

        const separatorIndex = line.indexOf("=");
        if (separatorIndex <= 0) return;

        const key = line.slice(0, separatorIndex).trim();
        const value = line.slice(separatorIndex + 1).trim();
        if (!key) return;

        progressSnapshot[key] = value;

        /* ================================================
           FIRST OUTPUT FRAME / CONNECTION DETECTION
        ================================================ */
        if (
            key === "frame" &&
            Number(value) > 0 &&
            !hasOutputError
        ) {
            const currentStatus = forwarderStatuses.get(streamId)?.status;

            if (currentStatus === "connecting" && !hasConnected) {
                hasConnected = true;
                retryAttempts.delete(streamId);

                updateStatus(streamId, "connected", {
                    connectedAt: new Date().toISOString(),
                    lastError: null,
                    retryAttempt: 0,
                    maxRetries: MAX_RETRIES,
                    retryDelayMs: null,
                    nextRetryAt: null,
                });

                console.log(`[Forwarder] Output processing detected: ${streamId}`);
            }
        }

        /* ================================================
           PUBLISH A COMPLETE PROGRESS SNAPSHOT
        ================================================ */
        if (key === "progress" && ["continue", "end"].includes(value)) {
            if (!hasOutputError) {
                updateProgressMetrics(
                    streamId,
                    parseProgressMetrics(progressSnapshot)
                );
            }

            if (value === "end") {
                console.log(`[Forwarder] FFmpeg progress ended: ${streamId}`);
            }
        }
    }

    ffmpeg.stdout.on("data", (data) => {
        stdoutBuffer += data.toString();

        const lines = stdoutBuffer.split(
            /\r\n|\n|\r/
        );

        stdoutBuffer = lines.pop() || "";

        lines.forEach(handleProgressLine);
    });

    ffmpeg.stdout.on("end", () => {
        if (stdoutBuffer.trim()) {
            handleProgressLine(stdoutBuffer);
        }

        stdoutBuffer = "";
    });

    /* =====================================================
       HANDLE FFMPEG STDERR
    ===================================================== */

    function handleStderrLine(rawLine) {
        const line = String(rawLine || "").trim();

        if (!line) {
            return;
        }

        const safeMessage =
            sanitizeLog(line, secrets);

        console.log(
            `[FFmpeg][${streamId}] ${safeMessage}`
        );

        /* ================================================
           OUTPUT / CONNECTION ERROR DETECTION
        ================================================ */

        const isOutputError =
            /error opening output|i\/o error|connection refused|connection reset|broken pipe|timed out|timeout|failed to update header|could not write header|unable to connect|authentication failed|server error|error writing trailer|av_interleaved_write_frame.*error|failed to connect|invalid argument.*output|network is unreachable|host is unreachable/i
                .test(line);

        
if (isOutputError) {
    // Cegah satu error memicu beberapa proses terminasi.
    if (hasOutputError) {
        return;
    }

    hasOutputError = true;

    const currentStatus =
        forwarderStatuses.get(streamId)?.status;

    if (
        currentStatus !== "stopping" &&
        currentStatus !== "stopped"
    ) {
        // Ubah status agar tidak tetap connected saat output gagal.
        updateStatus(streamId, "reconnecting", {
            lastError: safeMessage,
            connectedAt: null,
        });

        console.warn(
            `[Forwarder] Output failure detected; restarting FFmpeg: ${streamId}`
        );

        try {
            // Hentikan FFmpeg agar event close dapat memproses retry.
            ffmpeg.kill("SIGTERM");

            clearStopTimer(streamId);

            const timer = setTimeout(() => {
                const currentProcess =
                    activeForwarders.get(streamId);

                if (
                    currentProcess === ffmpeg &&
                    !closeHandled
                ) {
                    console.warn(
                        `[Forwarder] Force terminating failed output process: ${streamId}`
                    );

                    try {
                        ffmpeg.kill("SIGKILL");
                    } catch (error) {
                        const forceStopError =
                            sanitizeLog(error.message, secrets);

                        console.error(
                            `[Forwarder] Force termination error (${streamId}): ${forceStopError}`
                        );
                    }
                }

                stopTimers.delete(streamId);
            }, STOP_TIMEOUT_MS);

            stopTimers.set(streamId, timer);

        } catch (error) {
            const terminationError =
                sanitizeLog(error.message, secrets);

            updateStatus(streamId, "failed", {
                lastError:
                    `${safeMessage} | Termination error: ${terminationError}`,
            });

            console.error(
                `[Forwarder] Could not terminate failed process (${streamId}): ${terminationError}`
            );
        }
    }

    return;
}

        /* ================================================
           CONNECTION INFORMATION
        ================================================ */

        if (
            /opening .* for writing|output #0.*flv/i
                .test(line)
        ) {
            console.log(
                `[Forwarder] FFmpeg output initialization detected: ${streamId}`
            );
        }
    }

    ffmpeg.stderr.on("data", (data) => {
        stderrBuffer += data.toString();

        const lines = stderrBuffer.split(
            /\r\n|\n|\r/
        );

        stderrBuffer = lines.pop() || "";

        lines.forEach(handleStderrLine);
    });

    ffmpeg.stderr.on("end", () => {
        if (stderrBuffer.trim()) {
            handleStderrLine(stderrBuffer);
        }

        stderrBuffer = "";
    });

    /* =====================================================
       SPAWN EVENT
    ===================================================== */

    ffmpeg.on("spawn", () => {
        console.log(
            `[Forwarder] FFmpeg process started: ${streamId}`
        );
    });

    /* =====================================================
       PROCESS ERROR
    ===================================================== */

    ffmpeg.on("error", (error) => {
        processErrorHandled = true;

        const safeError =
            sanitizeLog(error.message, secrets);

        console.error(
            `[Forwarder] Process error (${streamId}): ${safeError}`
        );

        if (
            activeForwarders.get(streamId) === ffmpeg
        ) {
            activeForwarders.delete(streamId);
        }

        clearStopTimer(streamId);

        const currentStatus =
            forwarderStatuses.get(streamId)?.status;

        if (
            currentStatus === "stopping" ||
            currentStatus === "stopped"
        ) {
            cleanupForwarderState(streamId);

            updateStatus(streamId, "stopped", {
                stoppedAt: new Date().toISOString(),
            });

            return;
        }

        updateStatus(streamId, "failed", {
            lastError: safeError,
            stoppedAt: new Date().toISOString(),
        });

        scheduleRetry(streamId);
    });

    /* =====================================================
       PROCESS CLOSE
    ===================================================== */

    ffmpeg.on("close", (code, signal) => {
        if (closeHandled) {
            return;
        }

        closeHandled = true;
        clearQualityMonitor(streamId);

        console.log(
            `[Forwarder] Process closed: ${streamId}`
        );

        console.log(
            `[Forwarder] Exit code: ${code ?? "unknown"}`
        );

        if (signal) {
            console.log(
                `[Forwarder] Signal: ${signal}`
            );
        }

        if (
            activeForwarders.get(streamId) === ffmpeg
        ) {
            activeForwarders.delete(streamId);
        }

        clearStopTimer(streamId);

        const currentStatus =
            forwarderStatuses.get(streamId)?.status;

        /* ================================================
           USER STOP
        ================================================ */

        if (
            currentStatus === "stopping" ||
            currentStatus === "stopped"
        ) {
            cleanupForwarderState(streamId);

            updateStatus(streamId, "stopped", {
                stoppedAt: new Date().toISOString(),
                exitCode: code,
                signal: signal || null,
                lastError: null,
                nextRetryAt: null,
                retryDelayMs: null,
            });

            return;
        }

        /* ================================================
           PROCESS ERROR ALREADY HANDLED
        ================================================ */

        if (processErrorHandled) {
            return;
        }

        /* ================================================
           NORMAL EXIT
        ================================================ */

        if (code === 0 && !hasOutputError) {
            cleanupForwarderState(streamId);

            updateStatus(streamId, "stopped", {
                stoppedAt: new Date().toISOString(),
                exitCode: code,
                signal: signal || null,
            });

            return;
        }

        /* ================================================
           UNEXPECTED EXIT
        ================================================ */

        const previousError =
            forwarderStatuses.get(streamId)?.lastError;

        const errorMessage =
            hasOutputError && previousError
                ? previousError
                : code !== null
                    ? `FFmpeg exited with code ${code}`
                    : "FFmpeg terminated unexpectedly";

        updateStatus(streamId, "failed", {
            stoppedAt: new Date().toISOString(),
            exitCode: code,
            signal: signal || null,
            lastError: errorMessage,
        });

        console.warn(
            `[Forwarder] Relay ended unexpectedly: ${streamId}`
        );

        scheduleRetry(streamId);
    });

    return true;
}

/* =========================================================
   START FORWARDER
========================================================= */

function startForwarder(
    streamId,
    sourceUrl,
    destinationUrl,
    metadata = {}
) {
    const cleanSourceUrl =
        String(sourceUrl || "").trim();

    const cleanDestinationUrl =
        String(destinationUrl || "").trim();

    /* =====================================================
       REQUIRED URL VALIDATION
    ===================================================== */

    if (
        !cleanSourceUrl ||
        !cleanDestinationUrl
    ) {
        updateStatus(streamId, "failed", {
            lastError:
                "Missing sourceUrl or destinationUrl",
            stoppedAt: new Date().toISOString(),
        });

        return false;
    }

    /* =====================================================
       PROTOCOL VALIDATION
    ===================================================== */

    if (
        !/^rtmps?:\/\//i.test(cleanSourceUrl)
    ) {
        updateStatus(streamId, "failed", {
            lastError:
                "Source URL must use RTMP or RTMPS",
            stoppedAt: new Date().toISOString(),
        });

        return false;
    }

    if (
        !/^rtmps?:\/\//i.test(cleanDestinationUrl)
    ) {
        updateStatus(streamId, "failed", {
            lastError:
                "Destination URL must use RTMP or RTMPS",
            stoppedAt: new Date().toISOString(),
        });

        return false;
    }

    /* =====================================================
       DUPLICATE PROCESS PROTECTION
    ===================================================== */

    if (activeForwarders.has(streamId)) {
        console.log(
            `[Forwarder] Existing FFmpeg process retained for reconnect: ${streamId}`
        );

        return true;
    }

    clearRetryTimer(streamId);
    clearStopTimer(streamId);

    // A new manual start resets the retry counter.
    retryAttempts.delete(streamId);

    const config = {
        sourceUrl: cleanSourceUrl,
        destinationUrl: cleanDestinationUrl,
        metadata,
    };

    forwarderConfigs.set(streamId, config);

    return launchForwarder(
        streamId,
        config,
        { isRetry: false }
    );
}

/* =========================================================
   MANUAL RETRY
========================================================= */

function retryForwarder(streamId) {
    const config =
        forwarderConfigs.get(streamId);

    if (!config) {
        console.warn(
            `[Forwarder] Manual retry unavailable: config not found for ${streamId}`
        );

        return false;
    }

    if (activeForwarders.has(streamId)) {
        console.warn(
            `[Forwarder] Manual retry skipped: process already active for ${streamId}`
        );

        return false;
    }

    clearRetryTimer(streamId);
    clearStopTimer(streamId);

    retryAttempts.delete(streamId);

    return launchForwarder(
        streamId,
        config,
        { isRetry: false }
    );
}

/* =========================================================
   STOP FORWARDER
========================================================= */

function stopForwarder(streamId) {
    clearRetryTimer(streamId);
    retryAttempts.delete(streamId);

    const ffmpeg =
        activeForwarders.get(streamId);

    /* =====================================================
       NO ACTIVE PROCESS
    ===================================================== */

    if (!ffmpeg) {
        const currentStatus =
            forwarderStatuses.get(streamId)?.status;

        if (
            [
                "connecting",
                "connected",
                "reconnecting",
                "failed",
            ].includes(currentStatus)
        ) {
            cleanupForwarderState(streamId);

            updateStatus(streamId, "stopped", {
                stoppedAt: new Date().toISOString(),
                lastError: null,
                nextRetryAt: null,
                retryDelayMs: null,
            });

            console.log(
                `[Forwarder] Forwarder stopped: ${streamId}`
            );

            return true;
        }

        console.log(
            `[Forwarder] Forwarder not found: ${streamId}`
        );

        return false;
    }

    /* =====================================================
       STOP PROCESS
    ===================================================== */

    console.log(
        `[Forwarder] Stopping: ${streamId}`
    );

    updateStatus(streamId, "stopping", {
        nextRetryAt: null,
        retryDelayMs: null,
    });

    try {
        ffmpeg.kill("SIGTERM");

        /* ================================================
           FORCE STOP TIMEOUT
        ================================================ */

        const timer = setTimeout(() => {
            const currentProcess =
                activeForwarders.get(streamId);

            if (currentProcess === ffmpeg) {
                console.warn(
                    `[Forwarder] Force stopping process: ${streamId}`
                );

                try {
                    ffmpeg.kill("SIGKILL");
                } catch (error) {
                    const safeError =
                        sanitizeLog(
                            error.message,
                            getForwarderSecrets(streamId)
                        );

                    console.error(
                        `[Forwarder] Force stop error (${streamId}): ${safeError}`
                    );
                }
            }

            stopTimers.delete(streamId);
        }, STOP_TIMEOUT_MS);

        stopTimers.set(streamId, timer);

        return true;
    } catch (error) {
        const safeError =
            sanitizeLog(
                error.message,
                getForwarderSecrets(streamId)
            );

        console.error(
            `[Forwarder] Failed to stop ${streamId}: ${safeError}`
        );

        updateStatus(streamId, "failed", {
            lastError: safeError,
        });

        return false;
    }
}

/* =========================================================
   STOP FORWARDER AND WAIT FOR PROCESS EXIT
   ========================================================= */

function stopForwarderAndWait(streamId) {
    const ffmpeg = activeForwarders.get(streamId);

    if (!ffmpeg) {
        stopForwarder(streamId);
        return Promise.resolve(true);
    }

    return new Promise((resolve) => {
        let settled = false;
        let forceTimer = null;
        let finalTimer = null;

        const finish = () => {
            if (settled) return;
            settled = true;

            if (forceTimer) clearTimeout(forceTimer);
            if (finalTimer) clearTimeout(finalTimer);

            resolve(!activeForwarders.has(streamId));
        };

        // Register listeners before sending SIGTERM to avoid missing
        // a fast process-exit event.
        ffmpeg.once("close", finish);
        ffmpeg.once("error", finish);

        stopForwarder(streamId);

        forceTimer = setTimeout(() => {
            if (activeForwarders.get(streamId) === ffmpeg) {
                try {
                    ffmpeg.kill("SIGKILL");
                } catch (error) {
                    console.error(
                        `[Forwarder] Force-stop failed (${streamId}): ${
                            sanitizeLog(
                                error.message,
                                getForwarderSecrets(streamId)
                            )
                        }`
                    );
                }
            }

            // Do not block a request forever if the child process
            // fails to emit its close event.
            finalTimer = setTimeout(finish, 2000);
        }, STOP_TIMEOUT_MS + 1000);
    });
}

/* =========================================================
   STOP FORWARDERS BY SOURCE
========================================================= */

function stopForwardersByStream(streamId) {
    const prefix =
        `${streamId}_destination_`;

    const allForwarderIds = new Set([
        ...activeForwarders.keys(),
        ...forwarderConfigs.keys(),
        ...retryTimers.keys(),
        ...stopTimers.keys(),
        ...forwarderStatuses.keys(),
    ]);

    const forwarderIds =
        Array.from(allForwarderIds).filter((id) => {
            if (!id.startsWith(prefix)) {
                return false;
            }

            const status =
                forwarderStatuses.get(id)?.status;

            return (
                activeForwarders.has(id) ||
                forwarderConfigs.has(id) ||
                retryTimers.has(id) ||
                stopTimers.has(id) ||
                [
                    "connecting",
                    "connected",
                    "reconnecting",
                    "stopping",
                    "failed",
                ].includes(status)
            );
        });

    forwarderIds.forEach((forwarderId) => {
        stopForwarder(forwarderId);
    });

    console.log(
        `[Forwarder] Stopped ${forwarderIds.length} forwarder(s) for stream ${streamId}`
    );

    return forwarderIds.length;
}

/* =========================================================
   STOP FORWARDERS BY DESTINATION
========================================================= */

function stopForwardersByDestination(destinationId) {
    const suffix =
        `_destination_${destinationId}`;

    const allForwarderIds = new Set([
        ...activeForwarders.keys(),
        ...forwarderConfigs.keys(),
        ...retryTimers.keys(),
        ...stopTimers.keys(),
        ...forwarderStatuses.keys(),
    ]);

    const forwarderIds =
        Array.from(allForwarderIds).filter((id) => {
            if (!id.endsWith(suffix)) {
                return false;
            }

            const status =
                forwarderStatuses.get(id)?.status;

            return (
                activeForwarders.has(id) ||
                forwarderConfigs.has(id) ||
                retryTimers.has(id) ||
                stopTimers.has(id) ||
                [
                    "connecting",
                    "connected",
                    "reconnecting",
                    "stopping",
                    "failed",
                ].includes(status)
            );
        });

    forwarderIds.forEach((forwarderId) => {
        stopForwarder(forwarderId);
    });

    console.log(
        `[Forwarder] Stopped ${forwarderIds.length} forwarder(s) for destination ${destinationId}`
    );

    return forwarderIds.length;
}

/* =========================================================
   STOP DESTINATION FORWARDERS AND WAIT FOR EXIT
   ========================================================= */

async function stopForwardersByDestinationAndWait(destinationId) {
    const suffix = `_destination_${destinationId}`;

    const allForwarderIds = new Set([
        ...activeForwarders.keys(),
        ...forwarderConfigs.keys(),
        ...retryTimers.keys(),
        ...stopTimers.keys(),
        ...forwarderStatuses.keys(),
    ]);

    const forwarderIds = Array.from(allForwarderIds).filter((id) => {
        if (!id.endsWith(suffix)) return false;

        const status = forwarderStatuses.get(id)?.status;

        return (
            activeForwarders.has(id) ||
            forwarderConfigs.has(id) ||
            retryTimers.has(id) ||
            stopTimers.has(id) ||
            [
                "connecting",
                "connected",
                "reconnecting",
                "stopping",
                "failed",
            ].includes(status)
        );
    });

    const results = await Promise.all(
        forwarderIds.map((forwarderId) =>
            stopForwarderAndWait(forwarderId)
        )
    );

    const stoppedCount = results.filter(Boolean).length;

    console.log(
        `[Forwarder] Confirmed ${stoppedCount}/${forwarderIds.length} forwarder(s) stopped for destination ${destinationId}`
    );

    return {
        requested: forwarderIds.length,
        stopped: stoppedCount,
        complete: stoppedCount === forwarderIds.length,
    };
}

/* =========================================================
   GETTERS
========================================================= */

function getActiveForwarders() {
    return Array.from(activeForwarders.keys());
}

function getForwarderStatus(streamId) {
    return forwarderStatuses.get(streamId) || null;
}

function getForwarderStatuses() {
    const now = Date.now();

    return Array.from(forwarderStatuses.values(), (forwarder) => {
        if (forwarder.status !== "connected") {
            return {
                ...forwarder,
                uptimeSeconds: null,
            };
        }

        const connectedAtMs = forwarder.connectedAt
            ? Date.parse(forwarder.connectedAt)
            : NaN;

        return {
            ...forwarder,
            uptimeSeconds: Number.isFinite(connectedAtMs)
                ? Math.max(0, Math.floor((now - connectedAtMs) / 1000))
                : null,
        };
    });
}

/* =========================================================
   EXPORT
========================================================= */

module.exports = {
    startForwarder,
    retryForwarder,
    stopForwarder,
    stopForwardersByStream,
    stopForwardersByDestination,
    stopForwardersByDestinationAndWait,
    getActiveForwarders,
    getForwarderStatus,
    getForwarderStatuses,
    getQualityEvents,
};