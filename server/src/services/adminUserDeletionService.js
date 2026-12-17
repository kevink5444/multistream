const authService = require("./authService");
const destinationService = require("./destinationService");
const sourceService = require("./sourceService");
const tokenStorageService = require("./tokenStorageService");
const facebookTokenStorageService = require("./facebookTokenStorageService");
const accountStreamKeyService = require("./accountStreamKeyService");
const activityLogService = require("./activityLogService");
const streamForwarder = require("./streamForwarder");
const paymentService = require("./paymentService");

/**
 * Delete account-owned credentials and runtime configuration while retaining
 * financial transactions, channel-limit grant history, and audit logs.
 *
 * The account record is removed last, after active destination forwarders
 * have been confirmed stopped and account-owned OAuth/configuration data is
 * removed. This reduces the chance of leaving reusable streaming credentials.
 */
const permanentlyDeleteUser = async ({ userId, actor }) => {
  const target = authService.findUserById(userId);

  if (!target) throw new Error("User not found.");
  if (String(target.role || "").toLowerCase() === "admin") {
    throw new Error("Administrator accounts cannot be deleted.");
  }
  if (String(actor?.id) === String(target.id)) {
    throw new Error("You cannot delete your own account.");
  }

  const targetId = String(target.id);
  const targetSnapshot = {
    id: targetId,
    name: String(target.name || ""),
    email: String(target.email || ""),
    role: String(target.role || "user"),
    createdAt: target.createdAt || null,
  };

  const admin = { id: actor?.id, role: "admin" };
  const destinations = destinationService.getAllDestinations(admin)
    .filter((item) => String(item.userId) === targetId);
  const sources = sourceService.getAllSources(admin)
    .filter((item) => String(item.userId) === targetId);

  // Stop all active/retrying forwarders before deleting their destination
  // credentials. If any stop cannot be confirmed, abort the deletion.
  for (const destination of destinations) {
    const result = await streamForwarder.stopForwardersByDestinationAndWait(destination.id);
    if (result && result.complete === false) {
      throw new Error(
        `A stream connected to destination ${destination.id} could not be confirmed stopped. Account deletion was cancelled.`
      );
    }
  }

  // Record the deletion request before destructive changes. This log is
  // intentionally retained after the user record is removed.
  activityLogService.createLog({
    userId: targetId,
    type: "warning",
    category: "account",
    title: "Permanent account deletion requested",
    description: `Administrator requested permanent deletion for ${targetSnapshot.name} (${targetSnapshot.email}). Financial transactions and audit history will be retained.`,
    destination: "Admin User Monitoring",
    metadata: {
      action: "user_account_delete_requested",
      targetUserId: targetId,
      targetEmail: targetSnapshot.email,
      actorId: String(actor?.id || ""),
      actorEmail: String(actor?.email || ""),
      requestedAt: new Date().toISOString(),
    },
  });

  // Preserve customer identity on every historical payment before the account
  // row is removed. Financial transaction records themselves are never deleted.
  paymentService.snapshotDeletedAccount({
    userId: targetId,
    name: targetSnapshot.name,
    email: targetSnapshot.email,
    role: targetSnapshot.role,
    deletedAt: new Date().toISOString(),
  });

  // Remove encrypted YouTube OAuth credentials if present. This may throw if
  // the encrypted store cannot be read; in that case do not remove the user.
  tokenStorageService.deleteTokens(targetId);
  facebookTokenStorageService.deleteTokens(targetId);

  // Remove the persistent OBS ingest key owned by this account.
  accountStreamKeyService.deleteKeyForUser(targetId);

  // Remove the user's destination RTMP credentials and incoming source key.
  for (const destination of destinations) {
    destinationService.deleteDestination(destination.id, admin);
  }
  for (const source of sources) {
    sourceService.deleteSource(source.id, admin);
  }

  // Keep payment rows, grant records, channel-limit requests, and all activity
  // logs as durable business/audit history. Remove only the account row.
  const deletedUser = authService.deleteUserById(targetId);

  activityLogService.createLog({
    userId: targetId,
    type: "warning",
    category: "account",
    title: "Permanent account deletion completed",
    description: `Account ${targetSnapshot.name} (${targetSnapshot.email}) was permanently deleted by an administrator. Payment transactions and audit history were preserved.`,
    destination: "Admin User Monitoring",
    metadata: {
      action: "user_account_deleted",
      targetUserId: targetId,
      targetEmail: targetSnapshot.email,
      actorId: String(actor?.id || ""),
      actorEmail: String(actor?.email || ""),
      deletedAt: new Date().toISOString(),
      removedDestinations: destinations.length,
      removedSources: sources.length,
      retained: [
        "payment_transactions",
        "activity_audit_logs",
        "channel_limit_grants",
        "channel_limit_requests",
      ],
    },
  });

  return {
    user: deletedUser,
    removedDestinations: destinations.length,
    removedSources: sources.length,
    retained: {
      paymentTransactions: true,
      auditLogs: true,
      channelLimitGrants: true,
      channelLimitRequests: true,
    },
  };
};

module.exports = { permanentlyDeleteUser };
