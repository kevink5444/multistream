const { spawn } = require("child_process");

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

    updateStatus(streamId, "reconnecting", {
        retryAttempt: nextAttempt,
        maxRetries: MAX_RETRIES,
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
        "info",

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

    let stderrBuffer = "";
    let stdoutBuffer = "";

    let hasOutputError = false;
    let processErrorHandled = false;
    let closeHandled = false;
    let hasConnected = false;

    /* =====================================================
       HANDLE FFMPEG PROGRESS
    ===================================================== */

    function handleProgressLine(rawLine) {
        const line = String(rawLine || "").trim();

        if (!line) {
            return;
        }

        const [key, ...valueParts] =
            line.split("=");

        const value = valueParts.join("=").trim();

        if (!key || !value) {
            return;
        }

        /* ================================================
           PROGRESS FRAME DETECTION
        ================================================ */

        if (
            key === "frame" &&
            Number(value) > 0 &&
            !hasOutputError
        ) {
            const currentStatus =
                forwarderStatuses.get(streamId)?.status;

            if (
                currentStatus === "connecting" &&
                !hasConnected
            ) {
                hasConnected = true;

                retryAttempts.delete(streamId);

                updateStatus(streamId, "connected", {
                    connectedAt: new Date().toISOString(),
                    lastError: null,
                    retryAttempt: 0,
                    maxRetries: MAX_RETRIES,
                });

                console.log(
                    `[Forwarder] Output processing detected: ${streamId}`
                );
            }
        }

        /* ================================================
           PROGRESS END
        ================================================ */

        if (key === "progress" && value === "end") {
            console.log(
                `[Forwarder] FFmpeg progress ended: ${streamId}`
            );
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

    updateStatus(streamId, "stopping");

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
   GETTERS
========================================================= */

function getActiveForwarders() {
    return Array.from(activeForwarders.keys());
}

function getForwarderStatus(streamId) {
    return forwarderStatuses.get(streamId) || null;
}

function getForwarderStatuses() {
    return Array.from(forwarderStatuses.values());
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
    getActiveForwarders,
    getForwarderStatus,
    getForwarderStatuses,
};