const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { EventEmitter } = require("events");
const { appDataDirectory: dataDirectory, appDataPath } = require("../utils/dataPaths");

const accountStreamKeyEvents = new EventEmitter();

const keysPath = appDataPath("account_stream_keys.json");
const sourcesPath = appDataPath("sources.json");

const generateKey = () => `ms_live_${crypto.randomBytes(32).toString("hex")}`;

const readKeys = () => {
  fs.mkdirSync(dataDirectory, { recursive: true, mode: 0o700 });
  if (!fs.existsSync(keysPath)) fs.writeFileSync(keysPath, "{}", { encoding: "utf8", mode: 0o600 });
  try {
    const value = JSON.parse(fs.readFileSync(keysPath, "utf8"));
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch (error) {
    throw new Error(`Account Stream Key storage is unreadable: ${error.message}`);
  }
};

const writeKeys = (keys) => {
  const temp = `${keysPath}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(keys, null, 2), { encoding: "utf8", mode: 0o600 });
  fs.renameSync(temp, keysPath);
};

const writeSources = (sources) => {
  const temp = `${sourcesPath}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(sources, null, 2), { encoding: "utf8", mode: 0o600 });
  fs.renameSync(temp, sourcesPath);
};

// Migrate legacy per-Source keys to one persistent key per account.
const synchronizeSources = (sources, persist = true) => {
  const keys = readKeys();
  let keysChanged = false;
  let sourcesChanged = false;
  const owners = new Map();

  for (const source of sources) {
    if (String(source.type || "").toLowerCase() !== "rtmp" || !source.userId) continue;
    const ownerId = String(source.userId);
    if (!owners.has(ownerId)) owners.set(ownerId, source.settings?.inputStreamKey || null);
  }

  for (const [ownerId, legacyKey] of owners) {
    if (!keys[ownerId]?.key) {
      keys[ownerId] = { key: legacyKey || generateKey(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      keysChanged = true;
    }
    const accountKey = keys[ownerId].key;
    for (const source of sources) {
      if (String(source.type || "").toLowerCase() !== "rtmp" || String(source.userId) !== ownerId) continue;
      if (!source.settings || typeof source.settings !== "object") source.settings = {};
      if (source.settings.inputStreamKey !== accountKey) {
        source.settings.inputStreamKey = accountKey;
        source.updatedAt = new Date().toISOString();
        sourcesChanged = true;
      }
    }
  }

  if (persist && keysChanged) writeKeys(keys);
  if (persist && sourcesChanged) writeSources(sources);
  return { sources, changed: sourcesChanged };
};

const getKeyForUser = (userId, sources) => {
  if (userId === undefined || userId === null || String(userId).trim() === "") throw new Error("User ID is required");
  const normalizedId = String(userId);
  if (!fs.existsSync(sourcesPath)) {
    fs.mkdirSync(dataDirectory, { recursive: true, mode: 0o700 });
    fs.writeFileSync(sourcesPath, "[]", { encoding: "utf8", mode: 0o600 });
  }
  const currentSources = sources || JSON.parse(fs.readFileSync(sourcesPath, "utf8"));
  synchronizeSources(currentSources);
  const keys = readKeys();
  if (keys[normalizedId]?.key) return keys[normalizedId].key;
  // Provision a key even before the user creates an RTMP Source.
  keys[normalizedId] = { key: generateKey(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  writeKeys(keys);
  return keys[normalizedId].key;
};

const resetKeyForUser = (userId) => {
  const normalizedId = String(userId || "").trim();
  if (!normalizedId) throw new Error("User ID is required");
  const keys = readKeys();
  const now = new Date().toISOString();
  keys[normalizedId] = { key: generateKey(), createdAt: keys[normalizedId]?.createdAt || now, updatedAt: now };
  writeKeys(keys);
  if (fs.existsSync(sourcesPath)) {
    const sources = JSON.parse(fs.readFileSync(sourcesPath, "utf8"));
    let changed = false;
    for (const source of sources) {
      if (String(source.type || "").toLowerCase() === "rtmp" && String(source.userId) === normalizedId) {
        source.settings = { ...(source.settings || {}), inputStreamKey: keys[normalizedId].key };
        source.updatedAt = now;
        changed = true;
      }
    }
    if (changed) writeSources(sources);
  }
  accountStreamKeyEvents.emit("reset", { userId: normalizedId, resetAt: now });
  return keys[normalizedId].key;
};

const deleteKeyForUser = (userId) => {
  const normalizedId = String(userId || "").trim();
  if (!normalizedId) throw new Error("User ID is required");
  const keys = readKeys();
  if (!Object.prototype.hasOwnProperty.call(keys, normalizedId)) return false;
  delete keys[normalizedId];
  writeKeys(keys);
  return true;
};

module.exports = {
  synchronizeSources,
  getKeyForUser,
  deleteKeyForUser,
  resetKeyForUser,
  onKeyReset: (listener) => accountStreamKeyEvents.on("reset", listener),
};
