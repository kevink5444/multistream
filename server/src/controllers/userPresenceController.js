const presenceService = require('../services/userPresenceService');

const heartbeat = (req, res) => {
  presenceService.markOnline({
    user: req.session.user,
    sessionId: req.sessionID,
  });

  return res.status(200).json({
    success: true,
    data: { presence: 'online', timestamp: new Date().toISOString() },
  });
};

module.exports = { heartbeat };
