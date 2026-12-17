const authService = require('../services/authService');
const presenceService = require('../services/userPresenceService');
const adminUserDeletionService = require('../services/adminUserDeletionService');

const getUsers = (_req, res) => {
  try {
    const users = authService.getAllUsers();
    const presenceByUser = presenceService.getPresenceByUser();

    const safeUsers = users.map((user) => {
      const presence = presenceByUser.get(String(user.id)) || {
        status: 'offline',
        lastSeenAt: null,
      };

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        channelLimit: user.channelLimit ?? null,
        createdAt: user.createdAt || null,
        lastSeenAt: presence.lastSeenAt,
        presence: presence.status,
      };
    });

    const onlineCount = safeUsers.filter((user) => user.presence === 'online').length;

    return res.status(200).json({
      success: true,
      data: {
        users: safeUsers,
        summary: {
          total: safeUsers.length,
          online: onlineCount,
          offline: safeUsers.length - onlineCount,
        },
        checkedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('[Admin Users] Failed to load users:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to load user monitoring data.',
    });
  }
};


const revokeUserSessions = (store, userId) => new Promise((resolve, reject) => {
  if (!store || typeof store.list !== "function" || typeof store.get !== "function" || typeof store.destroy !== "function") {
    return reject(new Error("Session store does not support safe per-user session revocation."));
  }

  store.list((listError, files) => {
    if (listError) return reject(listError);
    const sessionIds = (files || []).map((file) => String(file).replace(/\.json$/, ""));
    let index = 0;
    let revoked = 0;

    const next = () => {
      if (index >= sessionIds.length) return resolve(revoked);
      const sessionId = sessionIds[index++];

      store.get(sessionId, (getError, sessionData) => {
        if (getError) return reject(getError);
        if (String(sessionData?.user?.id) !== String(userId)) return next();

        store.destroy(sessionId, (destroyError) => {
          if (destroyError) return reject(destroyError);
          revoked += 1;
          next();
        });
      });
    };

    next();
  });
});

const deleteUser = async (req, res) => {
  try {
    const targetId = String(req.params.id || "").trim();
    if (!targetId || targetId.length > 128) {
      return res.status(400).json({ success: false, message: "Invalid user ID." });
    }

    const currentAdmin = req.session?.user;
    if (!currentAdmin?.id || currentAdmin.role !== "admin") {
      return res.status(403).json({ success: false, message: "Administrator access required." });
    }
    if (String(currentAdmin.id) === targetId) {
      return res.status(403).json({ success: false, message: "You cannot delete your own account." });
    }

    const result = await adminUserDeletionService.permanentlyDeleteUser({
      userId: targetId,
      actor: currentAdmin,
    });

    // The user row is gone, so auth middleware will also reject any remaining
    // stale cookie. Explicitly remove persisted sessions and in-memory presence.
    const sessionStore = req.app.locals.sessionStore;
    let revokedSessions = 0;
    let sessionRevocationWarning = null;
    try {
      revokedSessions = await revokeUserSessions(sessionStore, targetId);
    } catch (sessionError) {
      sessionRevocationWarning = "Account access is blocked because the user record was deleted, but one or more persisted session files could not be removed immediately.";
      console.error("[Admin Users] Session cleanup warning:", sessionError.message);
    }
    presenceService.clearUser(targetId);

    return res.status(200).json({
      success: true,
      message: "User account permanently deleted. Financial transactions and audit history were retained.",
      data: {
        ...result,
        revokedSessions,
        sessionRevocationWarning,
      },
    });
  } catch (error) {
    console.error("[Admin Users] Permanent deletion failed:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete user account.",
    });
  }
};

module.exports = { getUsers, deleteUser };
