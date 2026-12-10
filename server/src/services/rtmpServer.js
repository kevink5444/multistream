/* =========================================================
   MULTISTREAMS RTMP SERVER
   Compatible with Node Media Server 4.4.6
   ========================================================= */

const NodeMediaServer = require("node-media-server");
const Context = require("node-media-server/src/core/context.js");

const {
  startForwarder,
  stopForwardersByStream,
  stopForwardersByDestination,
} = require("./streamForwarder");

const destinationService = require("./destinationService");
const sourceService = require("./sourceService");
const accountStreamKeyService = require("./accountStreamKeyService");

/* =========================================================
   RTMP SERVER CONFIGURATION
========================================================= */

const RTMP_PORT = Number.parseInt(process.env.RTMP_PORT || "1935", 10);

if (!Number.isInteger(RTMP_PORT) || RTMP_PORT < 1 || RTMP_PORT > 65535) {
  throw new Error("RTMP_PORT must be a valid TCP port (1-65535).");
}

const RTMP_PUBLIC_HOST =
  process.env.RTMP_PUBLIC_HOST || "rtmp.multistreams.id";

const config = {
  bind: process.env.RTMP_BIND_HOST || "0.0.0.0",
  rtmp: {
    port: RTMP_PORT,
    chunk_size: 60000,
    gop_cache: true,
    ping: 30,
    ping_timeout: 60,
  },

  logType: 3,
};

const nms = new NodeMediaServer(config);

/* =========================================================
   SUPPORTED PLATFORMS
========================================================= */

const SUPPORTED_PLATFORMS = [
  "youtube",
  "facebook",
  "instagram",
  "tiktok",
  "custom",
];

/* =========================================================
   STREAM TRACKING
========================================================= */

const processedStreams = new Set();
const authorizedStreams = new Map();
// Currently published sources, retained even when they have no active destinations.
const publishedSources = new Map();
const rejectedSessions = new Set();
const activeSourceSessions = new Map();
const publisherSessions = new Map();

// A key reset invalidates active publishers for that account immediately.
accountStreamKeyService.onKeyReset(({ userId }) => {
  const ownerId = String(userId);
  const affectedSources = new Set();

  for (const [sessionId, source] of authorizedStreams.entries()) {
    if (String(source?.userId) !== ownerId) continue;

    const sourceId = getSourceId(source);
    if (sourceId) affectedSources.add(String(sourceId));

    const session = publisherSessions.get(sessionId);
    try {
      if (session?.socket && !session.socket.destroyed) {
        session.socket.destroy();
      } else if (typeof session?.close === "function") {
        session.close();
      }
    } catch (error) {
      console.warn(`[RTMP] Failed to close publisher after key reset (${sessionId}): ${error.message}`);
    }

    cleanupSession(sessionId);
  }

  for (const sourceId of affectedSources) {
    publishedSources.delete(sourceId);
    try {
      const stopped = stopForwardersByStream(sourceId);
      console.log(`[RTMP] Key reset stopped ${stopped} forwarder(s) for source ${sourceId}`);
    } catch (error) {
      console.error(`[RTMP] Forwarder cleanup after key reset failed (${sourceId}): ${error.message}`);
    }

    activeSourceSessions.delete(sourceId);
  }

  console.log(`[RTMP] Account Stream Key reset applied; active publishers revoked for account ${ownerId}`);
});

/* =========================================================
   HELPER FUNCTIONS
========================================================= */

/* =========================================================
   GET SESSION ID
========================================================= */

const getSessionId = (sessionOrId) => {
  if (
    sessionOrId &&
    typeof sessionOrId === "object"
  ) {
    return sessionOrId.id
      ? String(sessionOrId.id)
      : null;
  }

  if (
    sessionOrId !== undefined &&
    sessionOrId !== null
  ) {
    return String(sessionOrId);
  }

  return null;
};

/* =========================================================
   GET STREAM PATH
========================================================= */

const getStreamPath = (session) => {
  if (
    session &&
    typeof session === "object" &&
    typeof session.streamPath === "string"
  ) {
    return session.streamPath;
  }

  return null;
};

/* =========================================================
   EXTRACT STREAM KEY
========================================================= */

const extractStreamKey = (streamPath) => {
  if (typeof streamPath !== "string") {
    return null;
  }

  const parts = streamPath
    .split("/")
    .filter(Boolean);

  if (
    parts.length !== 2 ||
    parts[0] !== "live"
  ) {
    return null;
  }

  return parts[1] || null;
};

/* =========================================================
   SANITIZE STREAM PATH
========================================================= */

const sanitizeStreamPath = (streamPath) => {
  if (typeof streamPath !== "string") {
    return "Unknown";
  }

  const parts = streamPath
    .split("/")
    .filter(Boolean);

  if (
    parts.length === 2 &&
    parts[0] === "live"
  ) {
    return "/live/[STREAM_KEY_REDACTED]";
  }

  return streamPath;
};

/* =========================================================
   SANITIZE URL FOR LOGS
========================================================= */

const sanitizeUrl = (value) => {
  if (!value) {
    return "[URL_REDACTED]";
  }

  return String(value).replace(
    /(?:rtmp|rtmps|srt|https?):\/\/[^\s"'<>]+/gi,
    "[STREAM_URL_REDACTED]"
  );
};

/* =========================================================
   GET SOURCE ID
========================================================= */

const getSourceId = (source) => {
  return source?.id || source?._id || null;
};

/* =========================================================
   UPDATE SOURCE RUNTIME STATUS
========================================================= */

const updateSourceRuntimeStatus = (
  source,
  status
) => {
  const sourceId = getSourceId(source);

  if (
    !sourceId ||
    typeof sourceService.setSourceStatus !== "function"
  ) {
    return;
  }

  try {
    sourceService.setSourceStatus(
      sourceId,
      status
    );
  } catch (error) {
    console.error(
      `[RTMP] Failed to update source status (${sourceId}):`,
      error.message
    );
  }
};

/* =========================================================
   SESSION BOOKKEEPING
   Socket disconnect is not final: Node Media Server retains the
   publisher for a 30-second reconnect grace period.
========================================================= */

const cleanupSession = (sessionId) => {
  if (!sessionId) return;
  processedStreams.delete(String(sessionId));
  authorizedStreams.delete(String(sessionId));
  publisherSessions.delete(String(sessionId));
  rejectedSessions.delete(String(sessionId));
};

/* =========================================================
   BIND SOCKET CLEANUP
========================================================= */

const bindSocketCleanup = (session, sessionId) => {
  if (!session?.socket || session.socket._multistreamCleanupBound) return;
  session.socket._multistreamCleanupBound = true;

  session.socket.on("close", () => {
    console.log(`[RTMP] Publisher socket closed; waiting for reconnect grace. Session: ${sessionId}`);
  });

  session.socket.on("error", (error) => {
    console.warn(`[RTMP] Publisher socket error (${sessionId}): ${error.message}`);
  });
};

/* =========================================================
   REJECT SESSION
========================================================= */

function rejectSession(
  session,
  reason = "Unauthorized publish"
) {
  const sessionId =
    getSessionId(session);

  if (!sessionId) {
    console.error(
      "[RTMP] Cannot reject invalid session"
    );

    return;
  }

  rejectedSessions.add(sessionId);

  authorizedStreams.delete(sessionId);
  publisherSessions.delete(sessionId);
  processedStreams.delete(sessionId);

  /*
    Release any source lock belonging
    to the rejected session.
  */

  for (const [sourceId, lock] of activeSourceSessions.entries()) {
    if (lock?.activeSessionId === sessionId) {
      activeSourceSessions.delete(sourceId);
    }
  }

  console.warn("------------------------------------");
  console.warn("[RTMP] PUBLISH REJECTED");
  console.warn(`Session ID: ${sessionId}`);
  console.warn(`Reason: ${reason}`);
  console.warn("------------------------------------");

  try {
    if (
      session?.socket &&
      !session.socket.destroyed
    ) {
      session.socket.end();
      return;
    }

    if (
      session &&
      typeof session.close === "function"
    ) {
      session.close();
      return;
    }

    console.warn(
      "[RTMP] No socket or close method available"
    );
  } catch (error) {
    console.error(
      "[RTMP] Failed to close session:",
      error.message
    );
  }
}

/* =========================================================
   GET OWNER DESTINATIONS
========================================================= */

const getOwnerDestinations = (source) => {
  if (
    !source ||
    !source.userId
  ) {
    return [];
  }

  return destinationService.getAllDestinations({
    id: source.userId,
  });
};

/* =========================================================
   BUILD DESTINATION RTMP URL
========================================================= */

const buildDestinationUrl = (
  streamUrl,
  streamKey
) => {
  const cleanStreamUrl =
    String(streamUrl || "").trim();

  const cleanStreamKey =
    String(streamKey || "").trim();

  if (
    !cleanStreamUrl ||
    !cleanStreamKey
  ) {
    throw new Error(
      "Destination URL or stream key is missing"
    );
  }

  let parsedUrl;

  try {
    parsedUrl = new URL(cleanStreamUrl);
  } catch {
    throw new Error(
      "Destination server URL is invalid"
    );
  }

  const protocol =
    parsedUrl.protocol.toLowerCase();

  if (
    protocol !== "rtmp:" &&
    protocol !== "rtmps:"
  ) {
    throw new Error(
      "Destination must use RTMP or RTMPS protocol"
    );
  }

  if (!parsedUrl.hostname) {
    throw new Error(
      "Destination hostname is missing"
    );
  }

  /*
    Remove trailing slash from pathname.
  */

  let pathname =
    parsedUrl.pathname.replace(/\/+$/, "");

  /*
    Split query parameters if the stream key carries a query string
    (common on Facebook Live, TikTok, or signed RTMP URLs).
  */

  const queryIndex = cleanStreamKey.indexOf("?");
  const rawKeyPath =
    queryIndex === -1
      ? cleanStreamKey
      : cleanStreamKey.slice(0, queryIndex);
  const rawKeyQuery =
    queryIndex === -1
      ? ""
      : cleanStreamKey.slice(queryIndex + 1);

  if (!rawKeyPath) {
    throw new Error("Destination stream key is invalid");
  }

  /*
    Prevent accidental duplicate stream key
    when the supplied server URL already
    contains the stream key at its end.
  */

  const encodedStreamKey =
    encodeURIComponent(rawKeyPath);

  const decodedLastSegment = pathname
    .split("/")
    .filter(Boolean)
    .pop();

  if (
    decodedLastSegment === rawKeyPath
  ) {
    /*
      Stream key is already included.
      Keep existing path.
    */
  } else {
    pathname =
      `${pathname}/${encodedStreamKey}`;
  }

  parsedUrl.pathname = pathname || "/";

  if (rawKeyQuery) {
    parsedUrl.search = parsedUrl.search
      ? `${parsedUrl.search}&${rawKeyQuery}`
      : `?${rawKeyQuery}`;
  }

  /*
    Preserve query parameters.
    Example:
    rtmps://server/live?token=123

    Becomes:
    rtmps://server/live/streamkey?token=123
  */

  return parsedUrl.toString();
};

/* =========================================================
   VALIDATE DESTINATION
========================================================= */

const validateDestination = (destination) => {
  if (!destination) {
    return {
      valid: false,
      reason: "Destination is missing",
    };
  }

  const platform = String(
    destination.platform || ""
  )
    .toLowerCase()
    .trim();

  if (
    !SUPPORTED_PLATFORMS.includes(platform)
  ) {
    return {
      valid: false,
      reason: "Unsupported destination platform",
    };
  }

  const status = String(
    destination.status || ""
  )
    .toLowerCase()
    .trim();

  if (status !== "connected") {
    return {
      valid: false,
      reason: "Destination is not enabled",
    };
  }

  if (
    typeof destination.streamUrl !== "string" ||
    !destination.streamUrl.trim()
  ) {
    return {
      valid: false,
      reason: "Destination server URL is missing",
    };
  }

  if (
    typeof destination.streamKey !== "string" ||
    !destination.streamKey.trim()
  ) {
    return {
      valid: false,
      reason: "Destination stream key is missing",
    };
  }

  try {
    buildDestinationUrl(
      destination.streamUrl,
      destination.streamKey
    );
  } catch (error) {
    return {
      valid: false,
      reason: error.message,
    };
  }

  return {
    valid: true,
    platform,
  };
};

/* =========================================================
   START ONE DESTINATION FOR AN ACTIVE SOURCE
========================================================= */

const startDestinationForwarder = (publishedSource, destination) => {
  const source = publishedSource?.source;
  const sourceId = getSourceId(source);
  const destinationId = destination?.id ?? destination?._id;

  if (!source || !sourceId || destinationId === undefined || destinationId === null) {
    console.warn("[Forwarder] Cannot start destination: source or destination ID is missing");
    return false;
  }

  const validation = validateDestination(destination);
  if (!validation.valid) {
    console.log(`[Forwarder] Destination skipped (${destination.name || destinationId}): ${validation.reason}`);
    return false;
  }

  try {
    const streamUrl = String(destination.streamUrl || "").trim();
    const destinationUrl = buildDestinationUrl(streamUrl, destination.streamKey);
    const forwarderId = `${sourceId}_destination_${destinationId}`;
    const metadata = {
      streamId: String(sourceId),
      sourceId: String(sourceId),
      sourceName: source.name || "Unnamed Source",
      userId: source.userId,
      destinationId,
      platform: validation.platform,
      destinationName: destination.name || "Unnamed Destination",
      destinationUrl: sanitizeUrl(streamUrl),
    };

    const started = startForwarder(
      forwarderId,
      publishedSource.sourceUrl,
      destinationUrl,
      metadata
    );

    if (!started) {
      console.warn(`[Forwarder] Failed to start destination ${destinationId} for source ${sourceId}`);
    }

    return Boolean(started);
  } catch (error) {
    console.error(`[Forwarder] Destination processing error (${destinationId}):`, error.message);
    return false;
  }
};

/* =========================================================
   SYNCHRONIZE A DESTINATION WITH ALL LIVE SOURCES OF ITS OWNER
========================================================= */

const syncDestinationForActiveSources = (destination, ownerId) => {
  if (!destination || ownerId === undefined || ownerId === null) return 0;

  const destinationId = destination.id ?? destination._id;
  if (destinationId === undefined || destinationId === null) return 0;

  let affectedSources = 0;
  for (const publishedSource of publishedSources.values()) {
    if (String(publishedSource.source?.userId) !== String(ownerId)) continue;
    affectedSources += 1;

    const validation = validateDestination(destination);

    if (!validation.valid) {
      // Invalid/disabled configuration must not leave a stale relay running.
      try {
        stopForwardersByDestination(destinationId);
      } catch (error) {
        console.error(`[Forwarder] Failed stopping destination ${destinationId}:`, error.message);
      }
      continue;
    }

    startDestinationForwarder(publishedSource, destination);
  }

  return affectedSources;
};

/* =========================================================
   SYNCHRONOUS PUBLISH AUTHENTICATION

   NMS 4.4.6 defines BroadcastServer.postPublish as an instance class
   field (arrow function), not a prototype method. The package's
   broadcast_server.js calls this Context hook before accepting a publisher.
========================================================= */

const getClientAddress = (ip) => String(ip || "").replace(/:\d+$/, "");

Context.multistreamAuthorizePublish = function multistreamAuthorizePublish(session) {
  const sessionId = getSessionId(session);
  const streamPath = getStreamPath(session);
  const streamKey = extractStreamKey(streamPath);

  if (!sessionId || !streamKey) {
    return "Invalid RTMP publish session or stream path";
  }

  let source;
  try {
    source = sourceService.getSourceByStreamKey(streamKey);
  } catch (error) {
    console.error("[RTMP] Source lookup failed:", error.message);
    return "Source authentication failed";
  }

  if (!source) return "Invalid Input Stream Key";

  const sourceId = getSourceId(source);
  if (!sourceId || !source.userId) return "Source owner or source ID is missing";

  const clientAddress = getClientAddress(session.ip);
  const currentLock = activeSourceSessions.get(String(sourceId));
  const isGraceReconnect = Boolean(
    currentLock &&
    this._publishGraceTimer !== null &&
    this.publisher &&
    getClientAddress(this.publisher.ip) === clientAddress &&
    currentLock.clientAddress === clientAddress
  );

  if (currentLock && !isGraceReconnect) {
    return "Source is already publishing from another active connection";
  }

  const previousLock = currentLock || null;
  activeSourceSessions.set(String(sourceId), {
    source,
    clientAddress,
    activeSessionId: sessionId,
    startedAt: previousLock?.startedAt || new Date().toISOString(),
  });
  authorizedStreams.set(sessionId, source);
  publisherSessions.set(sessionId, session);
  rejectedSessions.delete(sessionId);
  bindSocketCleanup(session, sessionId);

  console.log(`[RTMP] Source authenticated: ${sourceId}; session ${sessionId}`);
  return null;
};

Context.multistreamPublishRejected = (session, reason) => {
  const sessionId = getSessionId(session);
  if (!sessionId) return;
  const source = authorizedStreams.get(sessionId);
  const sourceId = source ? String(getSourceId(source) || "") : "";
  authorizedStreams.delete(sessionId);
  publisherSessions.delete(sessionId);
  processedStreams.delete(sessionId);
  if (sourceId) {
    const lock = activeSourceSessions.get(sourceId);
    if (lock?.activeSessionId === sessionId) activeSourceSessions.delete(sourceId);
  }
  console.warn(`[RTMP] NMS rejected publish (${sessionId}): ${reason}`);
};

/* =========================================================
   RTMP CONNECTION EVENTS
========================================================= */

nms.on("preConnect", (id) => {
  console.log(
    `[RTMP] Client connecting. Session: ${id}`
  );
});

nms.on("postConnect", (id) => {
  console.log(
    `[RTMP] Client connected. Session: ${id}`
  );
});

/* =========================================================
   STREAM AUTHENTICATION
========================================================= */

nms.on("prePublish", (session) => {
  const sessionId = getSessionId(session);
  bindSocketCleanup(session, sessionId);
  console.log("------------------------------------");
  console.log("[RTMP] Authenticated publish accepted by synchronous gate");
  console.log(`Session ID: ${sessionId || "Unknown"}`);
  console.log(`Stream Path: ${sanitizeStreamPath(getStreamPath(session))}`);
  console.log("------------------------------------");
});

/* =========================================================
   STREAM PUBLISHED
========================================================= */

nms.on("postPublish", (session) => {
  const sessionId =
    getSessionId(session);

  const streamPath =
    getStreamPath(session);

  if (!sessionId) {
    console.error(
      "[RTMP] Invalid session in postPublish"
    );

    return;
  }

  bindSocketCleanup(
    session,
    sessionId
  );

  /* =====================================================
     REJECTED SESSION CHECK
  ===================================================== */

  if (
    rejectedSessions.has(sessionId)
  ) {
    console.warn(
      `[RTMP] Ignoring rejected session: ${sessionId}`
    );

    try {
      if (
        session?.socket &&
        !session.socket.destroyed
      ) {
        session.socket.end();
      }
    } catch (error) {
      console.error(
        "[RTMP] Failed closing rejected session:",
        error.message
      );
    }

    return;
  }

  /* =====================================================
     AUTHORIZATION CHECK
  ===================================================== */

  const source =
    authorizedStreams.get(sessionId);

  if (!source) {
    rejectSession(
      session,
      "Session was not authenticated"
    );

    return;
  }

  const sourceId =
    getSourceId(source);

  /* =====================================================
     DUPLICATE PROCESS CHECK
  ===================================================== */

  if (
    processedStreams.has(sessionId)
  ) {
    console.warn(
      `[RTMP] Session already processed: ${sessionId}`
    );

    return;
  }

  processedStreams.add(sessionId);

  updateSourceRuntimeStatus(
    source,
    "active"
  );

  console.log("------------------------------------");
  console.log("[RTMP] Stream published");
  console.log(`Session ID: ${sessionId}`);
  console.log(
    `Stream Path: ${sanitizeStreamPath(streamPath)}`
  );
  console.log(`Source ID: ${sourceId}`);
  console.log(`Owner ID: ${source.userId}`);
  console.log("------------------------------------");

  /* =====================================================
     SOURCE URL
  ===================================================== */

  // The forwarder reads the ingest stream locally on the same machine.
  // Do not use RTMP_PUBLIC_HOST here: this is an internal loopback URL.
  const sourceUrl =
    `rtmp://127.0.0.1:${RTMP_PORT}${streamPath}`;

  publishedSources.set(String(sourceId), {
    source,
    sourceUrl,
    sessionId,
  });

  /* =====================================================
     RETRIEVE OWNER DESTINATIONS
  ===================================================== */

  let destinations = [];

  try {
    destinations =
      getOwnerDestinations(source) || [];
  } catch (error) {
    console.error(
      "[Forwarder] Failed to retrieve destinations:",
      error.message
    );

    processedStreams.delete(sessionId);

    return;
  }

  /* =====================================================
     START DESTINATION FORWARDERS
  ===================================================== */

  const activeDestinations = destinations.filter((destination) =>
    validateDestination(destination).valid
  );

  if (activeDestinations.length === 0) {
    const ownerStatuses = destinations.map((destination) =>
      `${destination?.name || destination?.id || "Unknown"}:${destination?.status || "unknown"}`
    );
    console.log(
      `[Forwarder] No active destination for owner ${source.userId}${
        ownerStatuses.length > 0 ? ` (found: ${ownerStatuses.join(", ")})` : ""
      }`
    );
    return;
  }

  console.log(`[Forwarder] Found ${activeDestinations.length} active destination(s)`);
  const publishedSource = publishedSources.get(String(sourceId));
  activeDestinations.forEach((destination) =>
    startDestinationForwarder(publishedSource, destination)
  );
});

/* =========================================================
   STREAM STOP
========================================================= */

nms.on("donePublish", (session) => {
  const sessionId = getSessionId(session);
  if (!sessionId) return;

  const source = authorizedStreams.get(sessionId);
  const sourceId = source ? String(getSourceId(source) || "") : "";

  console.log("------------------------------------");
  console.log("[RTMP] Publish ended after reconnect grace period");
  console.log(`Session ID: ${sessionId}`);
  console.log(`Source ID: ${sourceId || "Unknown"}`);
  console.log("------------------------------------");

  if (sourceId) {
    const lock = activeSourceSessions.get(sourceId);
    const isCurrentPublisher = Boolean(
      lock && lock.activeSessionId === sessionId
    );

    if (isCurrentPublisher) {
      try {
        const stoppedCount = stopForwardersByStream(sourceId);
        console.log(`[Forwarder] Final cleanup stopped ${stoppedCount} destination(s) for source ${sourceId}`);
      } catch (error) {
        console.error("[Forwarder] Final cleanup failed:", error.message);
      }

      publishedSources.delete(sourceId);
      activeSourceSessions.delete(sourceId);
      updateSourceRuntimeStatus(source, "inactive");
    } else {
      console.log(`[RTMP] Ignoring stale donePublish cleanup for source ${sourceId}; a newer publisher session is active.`);
    }
  }

  cleanupSession(sessionId);
});

/* =========================================================
   CLIENT DISCONNECT
   Do not clean publisher state here. NMS owns the 30-second
   grace timer and emits donePublish only after it expires.
========================================================= */

nms.on("doneConnect", (sessionOrId) => {
  const sessionId = getSessionId(sessionOrId);
  if (!sessionId) return;
  console.log(`[RTMP] Client disconnected. Session: ${sessionId}; publisher cleanup deferred to donePublish.`);
});

/* =========================================================
   START RTMP SERVER
========================================================= */

function startRTMPServer() {
  try {
    nms.run();

    console.log("------------------------------------");
    console.log("MultiStreams RTMP Server Started");
    console.log(
      `RTMP Ingest: rtmp://${RTMP_PUBLIC_HOST}:${RTMP_PORT}/live`
    );
    console.log(
      "Input Stream Key: required and synchronously validated"
    );
    console.log("Reconnect Grace: 30 seconds; FFmpeg relays remain active during reconnect");
    console.log(
      "Destination Routing: owner-isolated"
    );
    console.log("Supported Destinations:");
    console.log("- YouTube Live");
    console.log("- Facebook Live");
    console.log("- Instagram Live");
    console.log("- TikTok Live");
    console.log("- Custom RTMP");
    console.log("------------------------------------");
  } catch (error) {
    console.error(
      "[RTMP] Failed to start server:",
      error.message
    );
  }
}

/* =========================================================
   EXPORT
========================================================= */

module.exports = {
  startRTMPServer,
  syncDestinationForActiveSources,
};