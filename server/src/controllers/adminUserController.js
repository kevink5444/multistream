const authService = require('../services/authService');
const presenceService = require('../services/userPresenceService');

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

module.exports = { getUsers };
