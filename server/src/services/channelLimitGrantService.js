/* =========================================================
   CHANNEL LIMIT GRANT SERVICE
   ========================================================= */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const authService = require("./authService");

/* =========================================================
   DATA FILE
   ========================================================= */

const DATA_FILE = path.join(
  __dirname,
  "../data/channel_limit_grants.json"
);

/* =========================================================
   HELPERS
   ========================================================= */

const ensureDataFile = () => {
  const directory = path.dirname(DATA_FILE);

  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true });
  }

  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, "[]", "utf8");
  }
};

const readGrants = () => {
  ensureDataFile();

  try {
    const data = fs.readFileSync(DATA_FILE, "utf8");
    const grants = JSON.parse(data);

    if (!Array.isArray(grants)) {
      throw new Error("Invalid grant data.");
    }

    return grants;
  } catch (error) {
    console.error(
      "[Channel Limit Grant Service] Read error:",
      error.message
    );

    throw new Error(
      "Failed to read channel limit grants."
    );
  }
};

const saveGrants = (grants) => {
  ensureDataFile();

  const temporaryFile =
    `${DATA_FILE}.${process.pid}.${Date.now()}.tmp`;

  try {
    fs.writeFileSync(
      temporaryFile,
      JSON.stringify(grants, null, 2),
      "utf8"
    );

    fs.renameSync(temporaryFile, DATA_FILE);
  } catch (error) {
    try {
      if (fs.existsSync(temporaryFile)) {
        fs.unlinkSync(temporaryFile);
      }
    } catch (cleanupError) {
      console.error(
        "[Channel Limit Grant Service] Cleanup error:",
        cleanupError.message
      );
    }

    throw new Error(
      "Failed to save channel limit grants."
    );
  }
};

const generateGrantId = () => {
  return `grant_${crypto.randomBytes(8).toString("hex")}`;
};

/* =========================================================
   DURATION CONFIGURATION
   ========================================================= */

const DURATION_OPTIONS = {
  "7_days": 7,
  "30_days": 30,
  "90_days": 90,
  "180_days": 180,
  "365_days": 365,
};

const calculateExpiration = (
  duration,
  durationDays
) => {
  // Grant tidak memiliki tanggal kedaluwarsa.
  // Unlimited di sini berarti unlimited waktu,
  // bukan unlimited jumlah channel.
  if (duration === "unlimited") {
    return {
      days: null,
      expiresAt: null,
    };
  }

  let days;

  if (duration === "custom") {
    days = Number(durationDays);

    if (
      !Number.isInteger(days) ||
      days < 1 ||
      days > 3650
    ) {
      throw new Error(
        "Custom duration must be between 1 and 3650 days."
      );
    }
  } else {
    days = DURATION_OPTIONS[duration];

    if (!days) {
      throw new Error(
        "Invalid grant duration."
      );
    }
  }

  const expiresAt = new Date();

  expiresAt.setDate(
    expiresAt.getDate() + days
  );

  return {
    days,
    expiresAt: expiresAt.toISOString(),
  };
};

/* =========================================================
   GRANT STATUS
   ========================================================= */

const isGrantActive = (grant) => {
  if (
    !grant ||
    grant.status === "revoked" ||
    grant.status === "expired"
  ) {
    return false;
  }

  // Grant tanpa tanggal kedaluwarsa.
  if (!grant.expiresAt) {
    return grant.status === "active";
  }

  return (
    grant.status === "active" &&
    new Date(grant.expiresAt).getTime() > Date.now()
  );
};

/* =========================================================
   GET GRANTS
   ========================================================= */

const getAllGrants = () => {
  return readGrants();
};

const getUserGrants = (userId) => {
  return readGrants().filter(
    (grant) =>
      String(grant.userId) === String(userId)
  );
};

const getActiveUserGrants = (userId) => {
  return getUserGrants(userId).filter(
    isGrantActive
  );
};

/* =========================================================
   USER BASE LIMIT
   ========================================================= */

const getUserBaseLimit = (userId) => {
  const user = authService.findUserById(userId);

  if (!user) {
    throw new Error("User not found.");
  }

  // Admin tidak memiliki batas channel.
  if (user.role === "admin") {
    return null;
  }

  const baseLimit = Number(user.channelLimit);

  if (
    !Number.isInteger(baseLimit) ||
    baseLimit < 1 ||
    baseLimit > 100
  ) {
    throw new Error(
      "Invalid user base channel limit."
    );
  }

  return baseLimit;
};

/* =========================================================
   ADDITIONAL CHANNELS
   ========================================================= */

const getUserAdditionalChannels = (userId) => {
  const activeGrants = getActiveUserGrants(userId);

  return activeGrants.reduce(
    (total, grant) => {
      return (
        total +
        Number(grant.additionalChannels || 0)
      );
    },
    0
  );
};

/* =========================================================
   EFFECTIVE CHANNEL LIMIT
   ========================================================= */

const getEffectiveChannelLimit = (userId) => {
  const baseLimit = getUserBaseLimit(userId);

  // Admin bypass limit.
  if (baseLimit === null) {
    return null;
  }

  const additionalChannels =
    getUserAdditionalChannels(userId);

  return baseLimit + additionalChannels;
};

/* =========================================================
   CHANNEL LIMIT DETAILS
   ========================================================= */

const getUserChannelLimitDetails = (userId) => {
  const baseLimit = getUserBaseLimit(userId);

  // Admin tidak memiliki batas channel.
  if (baseLimit === null) {
    return {
      baseLimit: null,
      additionalChannels: null,
      effectiveLimit: null,
      grants: [],
      activeGrants: [],
      unlimited: true,
    };
  }

  const grants = getUserGrants(userId);

  const activeGrants = grants.filter(
    isGrantActive
  );

  const additionalChannels =
    activeGrants.reduce(
      (total, grant) => {
        return (
          total +
          Number(grant.additionalChannels || 0)
        );
      },
      0
    );

  return {
    baseLimit,
    additionalChannels,
    effectiveLimit:
      baseLimit + additionalChannels,
    grants,
    activeGrants,
    unlimited: false,
  };
};

/* =========================================================
   CREATE GRANT
   ========================================================= */

const createGrant = ({
  requestId,
  userId,
  additionalChannels,
  approvedBy,
  duration,
  durationDays,
}) => {
  if (!userId) {
    throw new Error("User ID is required.");
  }

  if (
    !Number.isInteger(additionalChannels) ||
    additionalChannels < 1
  ) {
    throw new Error(
      "Additional channels must be a positive integer."
    );
  }

  const user = authService.findUserById(userId);

  if (!user) {
    throw new Error("User not found.");
  }

  // Grant tidak boleh diberikan kepada admin.
  if (user.role === "admin") {
    throw new Error(
      "Channel grants cannot be assigned to administrators."
    );
  }

  const currentLimit =
    getEffectiveChannelLimit(userId);

  // Maksimal effective channel limit adalah 100.
  if (
    currentLimit + additionalChannels > 100
  ) {
    throw new Error(
      "The effective channel limit cannot exceed 100."
    );
  }

  const allowedDurations = [
    "7_days",
    "30_days",
    "90_days",
    "180_days",
    "365_days",
    "custom",
    "unlimited",
  ];

  if (
    !allowedDurations.includes(duration)
  ) {
    throw new Error(
      "Invalid grant duration."
    );
  }

  const expiration = calculateExpiration(
    duration,
    durationDays
  );

  const now = new Date().toISOString();

  const grant = {
    id: generateGrantId(),

    requestId: requestId || null,

    userId: String(userId),

    additionalChannels,

    duration,

    durationDays: expiration.days,

    approvedBy: approvedBy || null,

    approvedAt: now,

    expiresAt: expiration.expiresAt,

    status: "active",

    createdAt: now,

    updatedAt: now,
  };

  const grants = readGrants();

  grants.push(grant);

  saveGrants(grants);

  console.log(
    "[Channel Limit Grant Service] Grant created:",
    grant.id
  );

  return grant;
};

/* =========================================================
   UPDATE EXPIRED GRANTS
   ========================================================= */

const updateExpiredGrants = () => {
  const grants = readGrants();

  const now = Date.now();

  let changed = false;

  const updatedGrants = grants.map(
    (grant) => {
      if (
        grant.status === "active" &&
        grant.expiresAt &&
        new Date(grant.expiresAt).getTime() <= now
      ) {
        changed = true;

        return {
          ...grant,

          status: "expired",

          updatedAt: new Date().toISOString(),
        };
      }

      return grant;
    }
  );

  if (changed) {
    saveGrants(updatedGrants);
  }

  return updatedGrants;
};

/* =========================================================
   REVOKE GRANT
   ========================================================= */

const revokeGrant = ({
  grantId,
  revokedBy,
}) => {
  const grants = readGrants();

  const index = grants.findIndex(
    (grant) => grant.id === grantId
  );

  if (index === -1) {
    return null;
  }

  const grant = grants[index];

  // Grant yang sudah revoked atau expired
  // tidak dapat di-revoke ulang.
  if (
    grant.status === "revoked" ||
    grant.status === "expired"
  ) {
    return grant;
  }

  grants[index] = {
    ...grant,

    status: "revoked",

    revokedBy: revokedBy || null,

    revokedAt: new Date().toISOString(),

    updatedAt: new Date().toISOString(),
  };

  saveGrants(grants);

  return grants[index];
};

/* =========================================================
   EXPORT
   ========================================================= */

module.exports = {
  getAllGrants,

  getUserGrants,

  getActiveUserGrants,

  getUserBaseLimit,

  getUserAdditionalChannels,

  getEffectiveChannelLimit,

  getUserChannelLimitDetails,

  createGrant,

  updateExpiredGrants,

  revokeGrant,

  isGrantActive,

  DURATION_OPTIONS,
};