/**
 * User presence is tracked per authenticated session.
 * A user is online while at least one session sends a heartbeat
 * within the configured timeout. No sensitive session identifiers
 * are returned to administrators.
 */
const PRESENCE_TIMEOUT_MS = 75 * 1000;
const sessions = new Map();

const markOnline = ({ user, sessionId }) => {
  if (!user?.id || !sessionId) return;
  sessions.set(String(sessionId), {
    userId: String(user.id),
    lastSeenAt: Date.now(),
  });
};

const markOffline = (sessionId) => {
  if (sessionId) sessions.delete(String(sessionId));
};

const clearUser = (userId) => {
  const targetId = String(userId);
  for (const [sessionId, presence] of sessions.entries()) {
    if (String(presence.userId) === targetId) sessions.delete(sessionId);
  }
};

const getPresenceByUser = () => {
  const now = Date.now();
  const result = new Map();

  for (const [sessionId, presence] of sessions.entries()) {
    if (now - presence.lastSeenAt > PRESENCE_TIMEOUT_MS) {
      sessions.delete(sessionId);
      continue;
    }

    const current = result.get(presence.userId);
    if (!current || presence.lastSeenAt > current.lastSeenAt) {
      result.set(presence.userId, {
        status: 'online',
        lastSeenAt: new Date(presence.lastSeenAt).toISOString(),
      });
    }
  }

  return result;
};

const getUserPresence = (userId) => {
  return getPresenceByUser().get(String(userId)) || {
    status: 'offline',
    lastSeenAt: null,
  };
};

module.exports = {
  markOnline,
  markOffline,
  clearUser,
  getPresenceByUser,
  getUserPresence,
  PRESENCE_TIMEOUT_MS,
};
