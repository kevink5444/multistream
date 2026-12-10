/* =========================================================
   TIKTOK LIVE MONITOR SERVICE
   Uses TikTok-Live-Connector for public LIVE event monitoring.
   This service does NOT create LIVE sessions or publish RTMP video.
========================================================= */

const MAX_EVENTS = 100;
const monitors = new Map();
let connectorModulePromise = null;

async function loadConnector() {
  if (!connectorModulePromise) {
    connectorModulePromise = import("tiktok-live-connector").catch((error) => {
      connectorModulePromise = null;
      throw new Error(
        `TikTok Live Connector could not be loaded. Run npm install tiktok-live-connector. Details: ${error.message}`
      );
    });
  }
  return connectorModulePromise;
}

function cleanUsername(value) {
  return String(value || "")
    .trim()
    .replace(/^https?:\/\/(www\.)?tiktok\.com\/@/i, "")
    .replace(/^@/, "")
    .replace(/\/live.*$/i, "");
}

function safeText(value, max = 500) {
  if (value === undefined || value === null) return "";
  return String(value).replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
}

function publicUser(data) {
  const user = data?.user || data?.author || {};
  return {
    username: safeText(user.uniqueId || user.nickname || user.displayId || "TikTok user", 80),
    nickname: safeText(user.nickname || user.uniqueId || "", 80),
    avatar: safeText(user.avatarThumb?.urlList?.[0] || user.profilePicture?.url || "", 500),
  };
}

function addEvent(monitor, type, data = {}) {
  const user = publicUser(data);
  const event = {
    id: `${Date.now()}-${++monitor.sequence}`,
    type,
    username: user.username,
    nickname: user.nickname,
    avatar: user.avatar,
    message: "",
    value: null,
    createdAt: new Date().toISOString(),
  };

  if (type === "chat") {
    event.message = safeText(data.comment || data.content, 500);
  } else if (type === "gift") {
    const gift = data.giftDetails || data.extendedGiftInfo || {};
    event.message = safeText(gift.giftName || data.giftName || `Gift ${data.giftId || ""}`, 120);
    event.value = Number(data.repeatCount || data.giftCount || 1) || 1;
  } else if (type === "like") {
    event.message = "sent likes";
    event.value = Number(data.likeCount || data.count || 1) || 1;
    monitor.totalLikes += event.value;
  } else if (type === "member") {
    event.message = "joined the LIVE";
  } else if (type === "follow") {
    event.message = "followed the creator";
  } else if (type === "share") {
    event.message = "shared the LIVE";
  } else if (type === "roomUser") {
    const count = Number(data.viewerCount || data.userCount || data.total || data.totalUser || 0);
    if (Number.isFinite(count) && count >= 0) monitor.viewerCount = count;
    event.message = "viewer count updated";
    event.value = monitor.viewerCount;
  } else {
    event.message = safeText(data.label || data.message || type, 300);
  }

  monitor.events.unshift(event);
  if (monitor.events.length > MAX_EVENTS) monitor.events.length = MAX_EVENTS;
  monitor.updatedAt = event.createdAt;
}

function getSnapshot(monitor) {
  if (!monitor) {
    return {
      configured: false,
      status: "idle",
      username: null,
      roomId: null,
      viewerCount: null,
      totalLikes: 0,
      connectedAt: null,
      updatedAt: null,
      error: null,
      events: [],
    };
  }

  return {
    configured: true,
    status: monitor.status,
    username: monitor.username,
    roomId: monitor.roomId || null,
    viewerCount: monitor.viewerCount,
    totalLikes: monitor.totalLikes,
    connectedAt: monitor.connectedAt,
    updatedAt: monitor.updatedAt,
    error: monitor.error,
    events: monitor.events.slice(0, 50),
  };
}

async function stopMonitoring(userId) {
  const key = String(userId);
  const monitor = monitors.get(key);
  if (!monitor) return getSnapshot(null);

  monitors.delete(key);
  monitor.status = "stopping";

  try {
    if (monitor.connection) await monitor.connection.disconnect();
  } catch (error) {
    console.warn(`[TikTok Monitor] Disconnect failed for user ${key}: ${error.message}`);
  }

  monitor.status = "stopped";
  monitor.connection = null;
  return getSnapshot(monitor);
}

async function startMonitoring(userId, rawUsername) {
  const key = String(userId || "");
  if (!key) throw new Error("Authenticated user is required.");

  const username = cleanUsername(rawUsername);
  if (!/^[A-Za-z0-9._]{2,24}$/.test(username)) {
    throw new Error("Masukkan username TikTok yang valid, tanpa URL atau karakter khusus.");
  }

  await stopMonitoring(key);

  const monitor = {
    userId: key,
    username,
    status: "connecting",
    roomId: null,
    viewerCount: null,
    totalLikes: 0,
    connectedAt: null,
    updatedAt: new Date().toISOString(),
    error: null,
    events: [],
    sequence: 0,
    connection: null,
  };
  monitors.set(key, monitor);

  try {
    const { TikTokLiveConnection } = await loadConnector();
    const connection = new TikTokLiveConnection(username, {
      fetchRoomInfoOnConnect: true,
      processInitialData: false,
      enableExtendedGiftInfo: true,
    });
    monitor.connection = connection;

    const bind = (eventName, type) => {
      connection.on(eventName, (data = {}) => {
        if (monitors.get(key) !== monitor) return;
        addEvent(monitor, type, data);
      });
    };

    bind("chat", "chat");
    bind("gift", "gift");
    bind("like", "like");
    bind("member", "member");
    bind("follow", "follow");
    bind("share", "share");
    bind("roomUser", "roomUser");

    connection.on("connected", () => {
      if (monitors.get(key) !== monitor) return;
      monitor.status = "connected";
      monitor.connectedAt = monitor.connectedAt || new Date().toISOString();
      monitor.updatedAt = new Date().toISOString();
      monitor.roomId = connection.roomId || null;
      monitor.error = null;
    });

    connection.on("disconnected", () => {
      if (monitors.get(key) !== monitor) return;
      if (monitor.status !== "stopped" && monitor.status !== "stopping") {
        monitor.status = "disconnected";
        monitor.updatedAt = new Date().toISOString();
      }
    });

    connection.on("streamEnd", () => {
      if (monitors.get(key) !== monitor) return;
      monitor.status = "ended";
      monitor.updatedAt = new Date().toISOString();
      addEvent(monitor, "streamEnd", { message: "TikTok LIVE ended" });
    });

    connection.on("error", (error) => {
      if (monitors.get(key) !== monitor) return;
      monitor.error = safeText(error?.message || "TikTok connection error", 500);
      if (monitor.status !== "connected") monitor.status = "error";
      monitor.updatedAt = new Date().toISOString();
    });

    const state = await connection.connect();
    if (monitors.get(key) !== monitor) {
      await connection.disconnect();
      throw new Error("TikTok monitoring request was replaced.");
    }

    monitor.status = "connected";
    monitor.roomId = state?.roomId || connection.roomId || null;
    monitor.connectedAt = monitor.connectedAt || new Date().toISOString();
    monitor.updatedAt = new Date().toISOString();
    monitor.error = null;
    return getSnapshot(monitor);
  } catch (error) {
    if (monitors.get(key) === monitor) {
      monitor.status = "error";
      monitor.error = safeText(error?.message || "Failed to connect to TikTok LIVE.", 500);
      monitor.updatedAt = new Date().toISOString();
    }
    try {
      if (monitor.connection) await monitor.connection.disconnect();
    } catch {}
    throw new Error(monitor.error || "Failed to connect to TikTok LIVE.");
  }
}

function getMonitoringStatus(userId) {
  return getSnapshot(monitors.get(String(userId)));
}

module.exports = {
  startMonitoring,
  stopMonitoring,
  getMonitoringStatus,
};
