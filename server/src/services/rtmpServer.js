/* =========================================================
   MULTISTREAM RTMP SERVER
   Compatible with Node Media Server 4.4.6
   ========================================================= */

const NodeMediaServer = require("node-media-server");

const {
  startForwarder,
  stopForwardersByStream,
} = require("./streamForwarder");

const destinationService = require("./destinationService");
const sourceService = require("./sourceService");

/* =========================================================
   RTMP SERVER CONFIGURATION
========================================================= */

const RTMP_PORT = Number.parseInt(process.env.RTMP_PORT || "1935", 10);

if (!Number.isInteger(RTMP_PORT) || RTMP_PORT < 1 || RTMP_PORT > 65535) {
  throw new Error("RTMP_PORT must be a valid TCP port (1-65535).");
}

const RTMP_PUBLIC_HOST =
  process.env.RTMP_PUBLIC_HOST || "localhost";

const config = {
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
const rejectedSessions = new Set();
const activeSourceSessions = new Map();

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
   RELEASE SOURCE SESSION LOCK
========================================================= */

const releaseSourceSession = (
  sourceId,
  sessionId
) => {
  if (!sourceId || !sessionId) {
    return;
  }

  const currentSession =
    activeSourceSessions.get(sourceId);

  if (
    currentSession === String(sessionId)
  ) {
    activeSourceSessions.delete(sourceId);
  }
};

/* =========================================================
   CLEANUP SESSION
========================================================= */

const cleanupSession = (sessionId) => {
  if (!sessionId) {
    return;
  }

  const source =
    authorizedStreams.get(sessionId);

  const sourceId = source
    ? getSourceId(source)
    : null;

  try {
    stopForwardersByStream(sessionId);
  } catch (error) {
    console.error(
      "[Forwarder] Cleanup failed:",
      error.message
    );
  }

  if (source) {
    const currentSession =
      activeSourceSessions.get(sourceId);

    /*
      Only mark source inactive if this session
      still owns the source publishing lock.
    */

    if (
      currentSession === sessionId ||
      !currentSession
    ) {
      updateSourceRuntimeStatus(
        source,
        "inactive"
      );
    }
  }

  processedStreams.delete(sessionId);
  authorizedStreams.delete(sessionId);
  rejectedSessions.delete(sessionId);

  releaseSourceSession(
    sourceId,
    sessionId
  );
};

/* =========================================================
   BIND SOCKET CLEANUP
========================================================= */

const bindSocketCleanup = (
  session,
  sessionId
) => {
  if (
    !session?.socket ||
    session.socket._multistreamCleanupBound
  ) {
    return;
  }

  session.socket._multistreamCleanupBound = true;

  session.socket.on("close", () => {
    console.log(
      `[RTMP] Socket closed. Session: ${sessionId}`
    );

    cleanupSession(sessionId);
  });

  session.socket.on("error", (err) => {
    console.warn(
      `[RTMP] Session socket error (${sessionId}): ${err.message}`
    );

    cleanupSession(sessionId);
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
  processedStreams.delete(sessionId);

  /*
    Release any source lock belonging
    to the rejected session.
  */

  for (
    const [
      sourceId,
      lockedSessionId,
    ] of activeSourceSessions.entries()
  ) {
    if (
      lockedSessionId === sessionId
    ) {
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
  const sessionId =
    getSessionId(session);

  const streamPath =
    getStreamPath(session);

  if (!sessionId) {
    console.error(
      "[RTMP] Invalid session received in prePublish"
    );

    rejectSession(
      session,
      "Invalid session"
    );

    return;
  }

  bindSocketCleanup(
    session,
    sessionId
  );

  console.log("------------------------------------");
  console.log("[RTMP] Publish attempt");
  console.log(`Session ID: ${sessionId}`);
  console.log(
    `Stream Path: ${sanitizeStreamPath(streamPath)}`
  );
  console.log("------------------------------------");

  /* =====================================================
     STREAM PATH VALIDATION
  ===================================================== */

  const streamKey =
    extractStreamKey(streamPath);

  if (!streamKey) {
    rejectSession(
      session,
      "Invalid RTMP application or stream path"
    );

    return;
  }

  /* =====================================================
     SOURCE AUTHENTICATION
  ===================================================== */

  let source = null;

  try {
    source =
      sourceService.getSourceByStreamKey(
        streamKey
      );
  } catch (error) {
    console.error(
      "[RTMP] Source lookup failed:",
      error.message
    );

    rejectSession(
      session,
      "Source lookup failed"
    );

    return;
  }

  if (!source) {
    rejectSession(
      session,
      "Invalid Input Stream Key"
    );

    return;
  }

  /* =====================================================
     SOURCE ID VALIDATION
  ===================================================== */

  const sourceId =
    getSourceId(source);

  if (!sourceId) {
    rejectSession(
      session,
      "Source ID is missing"
    );

    return;
  }

  /* =====================================================
     OWNER VALIDATION
  ===================================================== */

  if (!source.userId) {
    rejectSession(
      session,
      "Source owner is missing"
    );

    return;
  }

  /* =====================================================
     PREVENT DUPLICATE SOURCE PUBLISHING
  ===================================================== */

  const existingSession =
    activeSourceSessions.get(sourceId);

  if (
    existingSession &&
    existingSession !== sessionId
  ) {
    rejectSession(
      session,
      "Source is already publishing"
    );

    return;
  }

  /* =====================================================
     AUTHORIZE SESSION
  ===================================================== */

  authorizedStreams.set(
    sessionId,
    source
  );

  activeSourceSessions.set(
    sourceId,
    sessionId
  );

  rejectedSessions.delete(sessionId);

  console.log("------------------------------------");
  console.log("[RTMP] Stream Key authenticated");
  console.log(`Session ID: ${sessionId}`);
  console.log(`Source ID: ${sourceId}`);
  console.log(
    `Source Name: ${source.name || "Unnamed Source"}`
  );
  console.log(`Owner ID: ${source.userId}`);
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
     VALIDATE DESTINATIONS
  ===================================================== */

  const activeDestinations = [];

  destinations.forEach((destination) => {
    const validation =
      validateDestination(destination);

    if (!validation.valid) {
      const destinationName =
        destination?.name ||
        destination?.id ||
        "Unknown Destination";

      console.log(
        `[Forwarder] Destination skipped (${destinationName}): ${validation.reason}`
      );

      return;
    }

    activeDestinations.push({
      destination,
      platform: validation.platform,
    });
  });

  /* =====================================================
     NO ACTIVE DESTINATION
  ===================================================== */

  if (
    activeDestinations.length === 0
  ) {
    const ownerStatuses =
      destinations.map((destination) => {
        const name =
          destination?.name ||
          destination?.id ||
          "Unknown";

        const status =
          destination?.status ||
          "unknown";

        return `${name}:${status}`;
      });

    console.log(
      `[Forwarder] No active destination for owner ${source.userId}${
        ownerStatuses.length > 0
          ? ` (found: ${ownerStatuses.join(", ")})`
          : ""
      }`
    );

    return;
  }

  console.log(
    `[Forwarder] Found ${activeDestinations.length} active destination(s)`
  );

  /* =====================================================
     START DESTINATION FORWARDERS
  ===================================================== */

  activeDestinations.forEach(
    ({ destination, platform }, index) => {
      try {
        /* ================================================
           DESTINATION SERVER URL
        ================================================ */

        const streamUrl =
          String(destination.streamUrl || "")
            .trim();

        const streamKey =
          String(destination.streamKey || "")
            .trim();

        /* ================================================
           BUILD FINAL RTMP URL
        ================================================ */

        const destinationUrl =
          buildDestinationUrl(
            streamUrl,
            streamKey
          );

        /* ================================================
           DESTINATION ID
        ================================================ */

        const destinationId =
          destination.id ??
          destination._id ??
          `${platform}_${index}`;

        const forwarderId =
          `${sessionId}_destination_${destinationId}`;

        /* ================================================
           METADATA
        ================================================ */

        const metadata = {
          streamId: sessionId,
          sourceId,
          sourceName:
            source.name || "Unnamed Source",
          userId: source.userId,
          destinationId,
          platform,
          destinationName:
            destination.name ||
            "Unnamed Destination",

          /*
            Store only the base server URL.
            Never include the stream key in metadata.
          */

          destinationUrl: sanitizeUrl(
            streamUrl
          ),
        };

        /* ================================================
           LOG DESTINATION
        ================================================ */

        console.log("------------------------------------");
        console.log(
          "[Forwarder] Destination selected"
        );
        console.log(`Platform: ${platform}`);
        console.log(
          `Channel: ${destination.name || "Unnamed"}`
        );
        console.log(
          `Destination ID: ${destinationId}`
        );
        console.log(
          `Owner ID: ${source.userId}`
        );
        console.log("------------------------------------");

        /* ================================================
           START FORWARDER
        ================================================ */

        const started =
          startForwarder(
            forwarderId,
            sourceUrl,
            destinationUrl,
            metadata
          );

        if (!started) {
          console.warn(
            `[Forwarder] Failed to start: ${destinationId}`
          );
        }
      } catch (error) {
        console.error(
          `[Forwarder] Destination processing error (${index}):`,
          error.message
        );
      }
    }
  );
});

/* =========================================================
   STREAM STOP
========================================================= */

nms.on("donePublish", (session) => {
  const sessionId =
    getSessionId(session);

  if (!sessionId) {
    return;
  }

  const streamPath =
    getStreamPath(session);

  const source =
    authorizedStreams.get(sessionId);

  const sourceId =
    source ? getSourceId(source) : null;

  console.log("------------------------------------");
  console.log("[RTMP] Stream unpublished");
  console.log(`Session ID: ${sessionId}`);
  console.log(
    `Stream Path: ${sanitizeStreamPath(streamPath)}`
  );

  if (source) {
    console.log(`Source ID: ${sourceId}`);
    console.log(`Owner ID: ${source.userId}`);
  }

  console.log("------------------------------------");

  try {
    const stoppedCount =
      stopForwardersByStream(sessionId);

    console.log(
      `[Forwarder] Stop requested for ${stoppedCount} destination(s)`
    );
  } catch (error) {
    console.error(
      "[Forwarder] Stop error:",
      error.message
    );
  }

  cleanupSession(sessionId);
});

/* =========================================================
   CLIENT DISCONNECT
========================================================= */

nms.on("doneConnect", (sessionOrId) => {
  const sessionId =
    getSessionId(sessionOrId);

  if (!sessionId) {
    return;
  }

  console.log(
    `[RTMP] Client disconnected. Session: ${sessionId}`
  );

  cleanupSession(sessionId);
});

/* =========================================================
   START RTMP SERVER
========================================================= */

function startRTMPServer() {
  try {
    nms.run();

    console.log("------------------------------------");
    console.log("MultiStream RTMP Server Started");
    console.log(
      `RTMP Ingest: rtmp://${RTMP_PUBLIC_HOST}:${RTMP_PORT}/live`
    );
    console.log(
      "Input Stream Key: required and validated"
    );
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
};