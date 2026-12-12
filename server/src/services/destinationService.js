/* =========================================================
   DESTINATION SERVICE
   ========================================================= */

const fs = require("fs");
const path = require("path");
const channelLimitGrantService = require("./channelLimitGrantService");
const { appDataPath, ensureAppDataDirectory } = require("../utils/dataPaths");
/* =========================================================
   DATA STORAGE
   ========================================================= */

const dataPath = appDataPath("destinations.json");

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

const ALLOWED_STATUSES = [
  "connected",
  "pending",
  "disabled",
];

const ALLOWED_CONNECTION_METHODS = [
  "manual",
  "automatic",
];

/* =========================================================
   READ DESTINATIONS
   ========================================================= */

const readDestinations = () => {
  ensureAppDataDirectory();

  if (!fs.existsSync(dataPath)) {
    fs.writeFileSync(
      dataPath,
      JSON.stringify([], null, 2),
      "utf8"
    );
  }

  const data = fs.readFileSync(dataPath, "utf8");
  const destinations = JSON.parse(data);

  if (!Array.isArray(destinations)) {
    throw new Error("Invalid destination data.");
  }

  return destinations;
};

/* =========================================================
   SAVE DESTINATIONS
   ========================================================= */

const saveDestinations = (destinations) => {
  ensureAppDataDirectory();

  fs.writeFileSync(
    dataPath,
    JSON.stringify(destinations, null, 2),
    "utf8"
  );
};

/* =========================================================
   USER ACCESS HELPER
   ========================================================= */

const isAdmin = (user) => {
  return user?.role === "admin";
};

const getUserId = (user) => {
  return user?.id ?? user?._id ?? null;
};

const normalizeString = (value, fallback = "") => {
  if (typeof value !== "string") {
    return fallback;
  }

  return value.trim();
};

/* =========================================================
   PLATFORM VALIDATION
   ========================================================= */

const normalizePlatform = (value) => {
  return normalizeString(value).toLowerCase();
};

const isSupportedPlatform = (platform) => {
  return SUPPORTED_PLATFORMS.includes(
    normalizePlatform(platform)
  );
};

/* =========================================================
   STATUS VALIDATION
   ========================================================= */

const normalizeStatus = (value, fallback = "pending") => {
  const status = normalizeString(value).toLowerCase();

  if (ALLOWED_STATUSES.includes(status)) {
    return status;
  }

  return fallback;
};

/* =========================================================
   RTMP URL VALIDATION
   ========================================================= */

const isValidRtmpUrl = (value) => {
  if (!value) {
    return false;
  }

  try {
    const url = new URL(value);

    return (
      ["rtmp:", "rtmps:"].includes(url.protocol) &&
      Boolean(url.hostname)
    );
  } catch {
    return false;
  }
};

/* =========================================================
   GET ALL DESTINATIONS
   ========================================================= */

const getAllDestinations = (user) => {
  const destinations = readDestinations();

  if (isAdmin(user)) {
    return destinations;
  }

  const userId = getUserId(user);

  if (!userId) {
    throw new Error("Authentication required.");
  }

  return destinations.filter(
    (destination) =>
      String(destination.userId) === String(userId)
  );
};

/* =========================================================
   GET DESTINATION BY ID
   ========================================================= */

const getDestinationById = (id, user) => {
  const destinations = readDestinations();

  const destination = destinations.find(
    (item) => String(item.id) === String(id)
  );

  if (!destination) {
    return null;
  }

  if (isAdmin(user)) {
    return destination;
  }

  const userId = getUserId(user);

  if (
    !userId ||
    String(destination.userId) !== String(userId)
  ) {
    return null;
  }

  return destination;
};

/* =========================================================
   CREATE DESTINATION
   ========================================================= */

const createDestination = (data, user) => {
  const destinations = readDestinations();

  const userId = getUserId(user);

  if (!userId) {
    throw new Error("Authentication required.");
  }

  const cleanName = normalizeString(data.name);
  const cleanPlatform = normalizePlatform(data.platform);
  const cleanStreamKey = normalizeString(data.streamKey);
  const cleanStreamUrl = normalizeString(data.streamUrl).replace(
    /\/+$/,
    ""
  );
  const cleanConnectionMethod = normalizeString(
    data.connectionMethod,
    "manual"
  ).toLowerCase();

  /* NAME VALIDATION */

  if (!cleanName) {
    throw new Error("Destination name is required.");
  }

  /* PLATFORM VALIDATION */

  if (!isSupportedPlatform(cleanPlatform)) {
    throw new Error(
      `Unsupported platform: ${cleanPlatform}`
    );
  }

  /* STREAM URL VALIDATION */

  if (cleanStreamUrl && !isValidRtmpUrl(cleanStreamUrl)) {
    throw new Error(
      "Invalid RTMP or RTMPS server URL."
    );
  }

  /* CONNECTION METHOD */

  if (!ALLOWED_CONNECTION_METHODS.includes(cleanConnectionMethod)) {
    throw new Error(
      "Connection method must be manual or automatic."
    );
  }

  if (cleanPlatform === "tiktok" && cleanConnectionMethod === "automatic") {
    throw new Error(
      "TikTok automatic publishing is not integrated. Use manual RTMP with the Server URL and Stream Key issued by TikTok LIVE."
    );
  }

  if (
    cleanPlatform === "instagram" &&
    cleanConnectionMethod !== "manual"
  ) {
    throw new Error(
      "Instagram destinations must use manual RTMP connection."
    );
  }

  /* STATUS */

  const rawStatus = normalizeStatus(
    data.status,
    "pending"
  );

  const facebookTargetType =
    cleanPlatform === "facebook"
      ? normalizeString(data.metadata?.facebookTargetType || data.facebookTargetType || "page").toLowerCase()
      : null;

  if (cleanPlatform === "facebook" && !["page", "profile"].includes(facebookTargetType)) {
    throw new Error("Facebook destination type must be page or profile.");
  }

  const hasStreamConfiguration =
    Boolean(cleanStreamUrl && cleanStreamKey);

  const finalStatus =
    rawStatus === "connected" && !hasStreamConfiguration
      ? "pending"
      : rawStatus;

  /* ID GENERATION */

  const nextId =
    destinations.length > 0
      ? Math.max(
          ...destinations.map((destination) =>
            Number(destination.id) || 0
          )
        ) + 1
      : 1;

  /* CREATE */

  const newDestination = {
    id: nextId,
    userId,
    name: cleanName,
    platform: cleanPlatform,
    connectionMethod: cleanConnectionMethod,
    status: finalStatus,
    streamKey: cleanStreamKey,
    streamUrl: cleanStreamUrl,
    ...(data.metadata && typeof data.metadata === "object"
      ? {
          facebookTargetType: facebookTargetType || data.metadata.facebookTargetType || null,
          facebookPageId: data.metadata.facebookPageId || null,
          facebookTargetName: data.metadata.facebookTargetName || null,
          facebookLiveVideoId: data.metadata.facebookLiveVideoId || null,
        }
      : {}),
    createdAt: new Date().toISOString(),
  };

  destinations.push(newDestination);

  saveDestinations(destinations);

  return newDestination;
};

/* =========================================================
   UPDATE DESTINATION
   ========================================================= */

const updateDestination = (id, data, user) => {
  const destinations = readDestinations();

  const destinationIndex = destinations.findIndex(
    (destination) =>
      String(destination.id) === String(id)
  );

  if (destinationIndex === -1) {
    return null;
  }

  const existingDestination =
    destinations[destinationIndex];

  /* OWNERSHIP VALIDATION */

  if (!isAdmin(user)) {
    const userId = getUserId(user);

    if (
      !userId ||
      String(existingDestination.userId) !== String(userId)
    ) {
      return null;
    }
  }

  const sanitizedData = {};

  /* NAME */

  if (
    Object.prototype.hasOwnProperty.call(data, "name")
  ) {
    const cleanName = normalizeString(data.name);

    if (!cleanName) {
      throw new Error("Destination name is required.");
    }

    sanitizedData.name = cleanName;
  }

  /* PLATFORM */

  if (
    Object.prototype.hasOwnProperty.call(data, "platform")
  ) {
    const cleanPlatform = normalizePlatform(data.platform);

    if (!isSupportedPlatform(cleanPlatform)) {
      throw new Error(
        `Unsupported platform: ${cleanPlatform}`
      );
    }

    sanitizedData.platform = cleanPlatform;
  }

  /* CONNECTION METHOD */

  if (
    Object.prototype.hasOwnProperty.call(data, "connectionMethod")
  ) {
    const cleanConnectionMethod = normalizeString(
      data.connectionMethod
    ).toLowerCase();

    if (!ALLOWED_CONNECTION_METHODS.includes(cleanConnectionMethod)) {
      throw new Error(
        "Connection method must be manual or automatic."
      );
    }

    sanitizedData.connectionMethod = cleanConnectionMethod;
  }

  /* FACEBOOK TARGET METADATA */

  if (normalizePlatform(sanitizedData.platform || existingDestination.platform) === "facebook") {
    const suppliedTargetType = data.metadata?.facebookTargetType || data.facebookTargetType;
    if (suppliedTargetType !== undefined) {
      const targetType = normalizeString(suppliedTargetType).toLowerCase();
      if (!["page", "profile"].includes(targetType)) {
        throw new Error("Facebook destination type must be page or profile.");
      }
      sanitizedData.facebookTargetType = targetType;
    }
  }

  /* STATUS */

  if (
    Object.prototype.hasOwnProperty.call(data, "status")
  ) {
    sanitizedData.status = normalizeStatus(
      data.status,
      existingDestination.status || "pending"
    );
  }

  /* STREAM KEY */

  if (data.clearStreamKey === true) {
    sanitizedData.streamKey = "";
  } else if (
    Object.prototype.hasOwnProperty.call(data, "streamKey")
  ) {
    const submittedStreamKey = normalizeString(data.streamKey);

    // Empty input means "keep the currently stored key".
    // This allows the API to avoid returning secrets to the frontend.
    if (submittedStreamKey) {
      sanitizedData.streamKey = submittedStreamKey;
    }
  }

  /* STREAM URL */

  if (
    Object.prototype.hasOwnProperty.call(data, "streamUrl")
  ) {
    const cleanStreamUrl = normalizeString(
      data.streamUrl
    ).replace(/\/+$/, "");

    if (
      cleanStreamUrl &&
      !isValidRtmpUrl(cleanStreamUrl)
    ) {
      throw new Error(
        "Invalid RTMP or RTMPS server URL."
      );
    }

    sanitizedData.streamUrl = cleanStreamUrl;
  }

  /* FINAL CONFIGURATION CHECK */

  const finalStreamKey =
    sanitizedData.streamKey ??
    existingDestination.streamKey ??
    "";

  const finalStreamUrl =
    sanitizedData.streamUrl ??
    existingDestination.streamUrl ??
    "";

  const finalStatus =
    sanitizedData.status ??
    existingDestination.status ??
    "pending";

  const finalPlatform =
    sanitizedData.platform ??
    existingDestination.platform;

  const finalConnectionMethod =
    sanitizedData.connectionMethod ??
    existingDestination.connectionMethod ??
    "manual";

  const normalizedFinalPlatform = normalizePlatform(finalPlatform);

  if (
    normalizedFinalPlatform === "tiktok" &&
    finalConnectionMethod === "automatic"
  ) {
    throw new Error(
      "TikTok automatic publishing is not integrated. Use manual RTMP with the Server URL and Stream Key issued by TikTok LIVE."
    );
  }

  if (
    normalizedFinalPlatform === "instagram" &&
    finalConnectionMethod !== "manual"
  ) {
    throw new Error(
      "Instagram destinations must use manual RTMP connection."
    );
  }

  if (
    finalStatus === "connected" &&
    (!finalStreamKey || !finalStreamUrl)
  ) {
    sanitizedData.status = "pending";
  }

  /* UPDATE */

  destinations[destinationIndex] = {
    ...existingDestination,
    connectionMethod:
      existingDestination.connectionMethod || "manual",
    ...sanitizedData,
    id: existingDestination.id,
    userId: existingDestination.userId,
    updatedAt: new Date().toISOString(),
  };

  saveDestinations(destinations);

  return destinations[destinationIndex];
};

/* =========================================================
   DISABLE PREVIOUS CONNECTED DESTINATIONS FOR USER
   ========================================================= */

const disablePreviousDestinations = (
  userId,
  excludeId = null
) => {
  if (!userId) {
    return 0;
  }

  const destinations = readDestinations();

  let updatedCount = 0;

  const updatedDestinations = destinations.map(
    (destination) => {
      const isSameOwner =
        String(destination.userId) === String(userId);

      const isExcluded =
        excludeId !== null &&
        String(destination.id) === String(excludeId);

      const isCurrentlyConnected =
        String(destination.status || "").toLowerCase() ===
        "connected";

      if (
        isSameOwner &&
        !isExcluded &&
        isCurrentlyConnected
      ) {
        updatedCount += 1;

        return {
          ...destination,
          status: "disabled",
          updatedAt: new Date().toISOString(),
        };
      }

      return destination;
    }
  );

  if (updatedCount > 0) {
    saveDestinations(updatedDestinations);
  }

  return updatedCount;
};

/* =========================================================
   GET ACTIVE AUTOMATIC FACEBOOK LIVE DESTINATIONS
   ========================================================= */

const getAutomaticFacebookDestinations = (
  userId,
  excludeId = null
) => {
  if (!userId) {
    return [];
  }

  return readDestinations().filter((destination) => {
    const isSameOwner =
      String(destination.userId) === String(userId);
    const isFacebook =
      String(destination.platform || "").toLowerCase() === "facebook";
    const isAutomatic =
      String(destination.connectionMethod || "").toLowerCase() === "automatic";
    const isExcluded =
      excludeId !== null &&
      String(destination.id) === String(excludeId);
    const isNotDisabled =
      String(destination.status || "").toLowerCase() !== "disabled";

    return (
      isSameOwner &&
      isFacebook &&
      isAutomatic &&
      !isExcluded &&
      isNotDisabled
    );
  });
};

/* =========================================================
   DISABLE PREVIOUS AUTOMATIC FACEBOOK LIVE DESTINATIONS
   ========================================================= */

const disablePreviousFacebookDestinations = (
  userId,
  excludeId = null
) => {
  if (!userId) {
    return 0;
  }

  const destinations = readDestinations();
  let updatedCount = 0;

  const updatedDestinations = destinations.map((destination) => {
    const isSameOwner =
      String(destination.userId) === String(userId);
    const isFacebook =
      String(destination.platform || "").toLowerCase() === "facebook";
    const isAutomatic =
      String(destination.connectionMethod || "").toLowerCase() === "automatic";
    const isExcluded =
      excludeId !== null &&
      String(destination.id) === String(excludeId);
    const isNotDisabled =
      String(destination.status || "").toLowerCase() !== "disabled";

    if (
      isSameOwner &&
      isFacebook &&
      isAutomatic &&
      !isExcluded &&
      isNotDisabled
    ) {
      updatedCount += 1;
      return {
        ...destination,
        status: "disabled",
        updatedAt: new Date().toISOString(),
      };
    }

    return destination;
  });

  if (updatedCount > 0) {
    saveDestinations(updatedDestinations);
  }

  return updatedCount;
};

/* =========================================================
   DELETE DESTINATION
   ========================================================= */

const deleteDestination = (id, user) => {
  const destinations = readDestinations();

  const destinationIndex = destinations.findIndex(
    (destination) =>
      String(destination.id) === String(id)
  );

  if (destinationIndex === -1) {
    return null;
  }

  const destination = destinations[destinationIndex];

  /* OWNERSHIP VALIDATION */

  if (!isAdmin(user)) {
    const userId = getUserId(user);

    if (
      !userId ||
      String(destination.userId) !== String(userId)
    ) {
      return null;
    }
  }

  const deletedDestination = destination;

  destinations.splice(destinationIndex, 1);

  saveDestinations(destinations);

  return deletedDestination;
};
/* =========================================================
   GET CHANNEL LIMIT USAGE
   ========================================================= */

const getChannelLimitUsage = (user) => {
  const userId = getUserId(user);

  if (!userId) {
    throw new Error("Authentication required.");
  }

  const destinations = readDestinations();

  const channelsInUse = destinations.filter(
    (destination) =>
      String(destination.userId) === String(userId)
  ).length;

  const limitDetails =
    channelLimitGrantService.getUserChannelLimitDetails(
      userId
    );

  const unlimited = limitDetails.unlimited === true;

  const effectiveLimit =
    limitDetails.effectiveLimit;

  const remainingChannels = unlimited
    ? null
    : Math.max(
        0,
        effectiveLimit - channelsInUse
      );

  return {
    userId: String(userId),
    channelsInUse,
    baseLimit: limitDetails.baseLimit,
    additionalChannels:
      limitDetails.additionalChannels,
    effectiveLimit,
    unlimited,
    remainingChannels,
    canCreate: unlimited
      ? true
      : channelsInUse < effectiveLimit,
  };
};
/* =========================================================
   EXPORT SERVICE
   ========================================================= */

module.exports = {
  getAllDestinations,
  getDestinationById,
  getChannelLimitUsage,
  createDestination,
  updateDestination,
  disablePreviousDestinations,
  disablePreviousFacebookDestinations,
  getAutomaticFacebookDestinations,
  deleteDestination,
  
};