const tiktokLiveMonitorService = require("../services/tiktokLiveMonitorService");

function getUserId(req) {
  return req.session?.user?.id ? String(req.session.user.id) : null;
}

async function connect(req, res) {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ success: false, message: "Authentication required." });
    const data = await tiktokLiveMonitorService.startMonitoring(userId, req.body?.username);
    return res.json({ success: true, message: "TikTok LIVE monitoring connected.", data });
  } catch (error) {
    const message = String(error.message || "Unable to connect to TikTok LIVE.");
    const status = /username|valid/i.test(message) ? 400 : 502;
    return res.status(status).json({ success: false, message });
  }
}

function status(req, res) {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ success: false, message: "Authentication required." });
  return res.json({ success: true, data: tiktokLiveMonitorService.getMonitoringStatus(userId) });
}

async function disconnect(req, res) {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ success: false, message: "Authentication required." });
  try {
    const data = await tiktokLiveMonitorService.stopMonitoring(userId);
    return res.json({ success: true, message: "TikTok LIVE monitoring disconnected.", data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || "Failed to disconnect TikTok monitoring." });
  }
}

module.exports = { connect, status, disconnect };
