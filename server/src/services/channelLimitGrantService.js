/* =========================================================
   CHANNEL LIMIT GRANT SERVICE
   ========================================================= */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const authService = require("./authService");
const notificationService = require("./notificationService");
const emailService = require("./emailService");
const { appDataPath } = require("../utils/dataPaths");
/* =========================================================
   DATA FILE
   ========================================================= */

const DATA_FILE = appDataPath("channel_limit_grants.json");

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
   PAID SUBSCRIPTION GRANT (DUITKU)
   One entitlement per user. Successful renewals extend the
   same grant and each merchant order can only be applied once.
   ========================================================= */

const applyPaidSubscriptionGrant = ({ userId, paymentId }) => {
  if (!userId || !paymentId) {
    throw new Error("User ID and payment ID are required.");
  }

  const user = authService.findUserById(userId);
  if (!user) throw new Error("User not found.");
  if (user.role === "admin") {
    throw new Error("Administrators do not need paid channel grants.");
  }

  const grants = readGrants();
  const paymentReference = String(paymentId);
  const subscriptionKey = "premium_3_channels";
  const isPaidGrant = (grant) =>
    grant.subscriptionKey === subscriptionKey &&
    ["duitku", "xendit"].includes(grant.billingProvider);

  // Idempotency also recognizes a legacy Xendit payment ID if an
  // earlier deployment had already created a paid entitlement.
  const alreadyApplied = grants.find(
    (grant) =>
      isPaidGrant(grant) &&
      Array.isArray(grant.paymentIds) &&
      grant.paymentIds.includes(paymentReference)
  );
  if (alreadyApplied) {
    const period = (alreadyApplied.paymentPeriods || []).find((item) => item.paymentId === paymentReference);
    return period ? { ...alreadyApplied, appliedPaymentPeriod: period } : alreadyApplied;
  }

  const paidGrantIndex = grants.findIndex(
    (grant) =>
      String(grant.userId) === String(userId) &&
      isPaidGrant(grant) &&
      grant.status !== "revoked"
  );
  const existingPaidGrant = paidGrantIndex >= 0 ? grants[paidGrantIndex] : null;
  const currentLimit = getEffectiveChannelLimit(userId);
  const existingPaidChannels = existingPaidGrant && isGrantActive(existingPaidGrant)
    ? Number(existingPaidGrant.additionalChannels || 0)
    : 0;
  if (currentLimit - existingPaidChannels + 3 > 100) {
    throw new Error("Premium would exceed the maximum channel limit of 100.");
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const existing = existingPaidGrant;
  const existingExpiry = existing?.expiresAt
    ? new Date(existing.expiresAt).getTime()
    : 0;
  const extensionBase = Number.isFinite(existingExpiry) && existingExpiry > now.getTime()
    ? existingExpiry
    : now.getTime();
  const periodStart = new Date(extensionBase).toISOString();
  const nextExpiry = new Date(
    extensionBase + 30 * 24 * 60 * 60 * 1000
  ).toISOString();
  const paymentPeriod = {
    paymentId: paymentReference,
    periodStart,
    periodEnd: nextExpiry,
    recordedAt: nowIso,
  };

  if (existing) {
    const updated = {
      ...existing,
      additionalChannels: 3,
      duration: "30_days",
      durationDays: 30,
      expiresAt: nextExpiry,
      status: "active",
      billingProvider: "duitku",
      subscriptionKey,
      paymentIds: [
        ...(Array.isArray(existing.paymentIds) ? existing.paymentIds : []),
        paymentReference,
      ],
      paymentPeriods: [
        ...(Array.isArray(existing.paymentPeriods) ? existing.paymentPeriods : []),
        paymentPeriod,
      ],
      lastPaymentId: paymentReference,
      lastPaidAt: nowIso,
      expirationRemindersSent: [],
      expirationReminderSentFor: null,
      expirationReminderPeriodEndsAt: nextExpiry,
      updatedAt: nowIso,
    };
    grants[paidGrantIndex] = updated;
    saveGrants(grants);
    return { ...updated, appliedPaymentPeriod: paymentPeriod };
  }

  const grant = {
    id: generateGrantId(),
    requestId: null,
    userId: String(userId),
    additionalChannels: 3,
    duration: "30_days",
    durationDays: 30,
    approvedBy: "duitku",
    approvedAt: nowIso,
    expiresAt: nextExpiry,
    status: "active",
    billingProvider: "duitku",
    subscriptionKey,
    paymentIds: [paymentReference],
    paymentPeriods: [paymentPeriod],
    lastPaymentId: paymentReference,
    lastPaidAt: nowIso,
    expirationRemindersSent: [],
    expirationReminderSentFor: null,
    expirationReminderPeriodEndsAt: nextExpiry,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  grants.push(grant);
  saveGrants(grants);
  return { ...grant, appliedPaymentPeriod: paymentPeriod };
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
   GRANT EXPIRATION REMINDERS
   ========================================================= */


let grantReminderProcessing = false;
const processGrantExpirationReminders = async () => {
  if (grantReminderProcessing) return readGrants();
  grantReminderProcessing = true;
  try {
  const grants = readGrants();
  const now = Date.now();

  const DAY_IN_MS = 24 * 60 * 60 * 1000;
  const REMINDER_DAYS = [14, 7, 3, 1];

  let changed = false;

  const updatedGrants = await Promise.all(grants.map(async (grant) => {
    if (
      grant.status !== "active" ||
      !grant.expiresAt
    ) {
      return grant;
    }

    const expiresAt = new Date(
      grant.expiresAt
    ).getTime();

    if (
      !Number.isFinite(expiresAt) ||
      expiresAt <= now
    ) {
      return grant;
    }

    const remainingMs = expiresAt - now;

    const remainingDays = Math.ceil(
      remainingMs / DAY_IN_MS
    );

    const remindersSent = Array.isArray(
      grant.expirationRemindersSent
    )
      ? [...grant.expirationRemindersSent]
      : [];

    // Ambil semua pengingat yang sudah waktunya dikirim,
    // termasuk pengingat yang terlewat ketika backend mati.
    const dueReminders = REMINDER_DAYS.filter(
      (days) =>
        remainingMs <= days * DAY_IN_MS &&
        !remindersSent.includes(days)
    );

    if (dueReminders.length === 0) {
      return grant;
    }

    const dateText = new Date(
    grant.expiresAt
    ).toLocaleDateString("en-US", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

    let updatedReminders = false;
    let emailReminderSentFor = grant.expirationReminderSentFor || null;

    for (const reminderDay of dueReminders) {
      try {
        // Kirim email terlebih dahulu agar kegagalan SMTP tidak membuat
        // notifikasi internal H-14 berulang kali.
        if (
          reminderDay === 14 &&
          grant.subscriptionKey === "premium_3_channels" &&
          ["duitku", "xendit"].includes(grant.billingProvider) &&
          emailReminderSentFor !== grant.expiresAt
        ) {
          const customer = authService.findUserById(grant.userId);
          if (!customer?.email) {
            throw new Error("Email pelanggan tidak tersedia.");
          }
          await emailService.sendSubscriptionReminderEmail({
            email: customer.email,
            name: customer.name,
            planName: "MultiStreams Premium",
            expiresAt: grant.expiresAt,
            remainingDays: 14,
          });
          emailReminderSentFor = grant.expiresAt;
        }

        notificationService.createNotification({
        type: "warning",
        category: "channel_limit",

        title:
        reminderDay === 1
        ? "Additional Channels Expire Tomorrow"
        : `Additional Channels Expire in ${reminderDay} Days`,

        description:
        `Your ${grant.additionalChannels} additional ` +
        `channel(s) will expire on ${dateText}. ` +
        `Please request an extension if you still need ` +
        `additional channels.`,

        userId: grant.userId,

        metadata: {
        grantId: grant.id,
        requestId: grant.requestId,
        expiresAt: grant.expiresAt,
        remainingDays,
        reminderDay,
        },
});

        // Tandai hanya setelah notifikasi dan (untuk paid H-14) email berhasil.
        remindersSent.push(reminderDay);
        updatedReminders = true;

        console.log(
          `[Channel Limit Grant] H-${reminderDay} reminder processed:`,
          grant.id
        );
      } catch (error) {
        console.error(
          `[Channel Limit Grant] H-${reminderDay} reminder error:`,
          error.message
        );
      }
    }

    if (
      !updatedReminders &&
      emailReminderSentFor === (grant.expirationReminderSentFor || null)
    ) {
      return grant;
    }

    changed = true;

    return {
      ...grant,
      expirationRemindersSent: remindersSent,
      expirationReminderSentFor: emailReminderSentFor,
      updatedAt: new Date().toISOString(),
    };
  }));

  if (changed) {
    // Merge reminder metadata into the latest persisted grants. A payment may
    // have extended the subscription while SMTP was awaiting a response.
    const latestGrants = readGrants();
    const mergedGrants = latestGrants.map((latest) => {
      const reminderVersion = updatedGrants.find((item) => item.id === latest.id);
      if (!reminderVersion || reminderVersion === grants.find((item) => item.id === latest.id)) return latest;
      const sameExpiry = latest.expiresAt === reminderVersion.expiresAt;
      return {
        ...latest,
        expirationRemindersSent: sameExpiry
          ? reminderVersion.expirationRemindersSent
          : (latest.expirationRemindersSent || []),
        expirationReminderSentFor: sameExpiry
          ? reminderVersion.expirationReminderSentFor
          : latest.expirationReminderSentFor,
        updatedAt: new Date().toISOString(),
      };
    });
    saveGrants(mergedGrants);
  }

  return readGrants();
  } finally {
    grantReminderProcessing = false;
  }
};


/* =========================================================
   GRANT MAINTENANCE
   ========================================================= */

const runGrantMaintenance = async () => {
  try {
    await processGrantExpirationReminders();
    updateExpiredGrants();

    console.log(
      "[Channel Limit Grant] Maintenance completed."
    );
  } catch (error) {
    console.error(
      "[Channel Limit Grant] Maintenance failed:",
      error.message
    );
  }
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
  applyPaidSubscriptionGrant,
  updateExpiredGrants,
  revokeGrant,
  isGrantActive,
  DURATION_OPTIONS,

  processGrantExpirationReminders,
  runGrantMaintenance,

};