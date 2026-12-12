const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { appDataDirectory: DATA_DIRECTORY, appDataPath } = require("../utils/dataPaths");

const TOKEN_FILE = appDataPath("oauth-tokens.enc");
const LEGACY_BACKUP_FILE = appDataPath("oauth-tokens.legacy.enc");
const STORE_VERSION = 2;

const getEncryptionKey = () => {
    const value = process.env.TOKEN_ENCRYPTION_KEY;

    if (!value) {
        throw new Error("TOKEN_ENCRYPTION_KEY is missing.");
    }

    if (!/^[a-fA-F0-9]{64}$/.test(value)) {
        throw new Error("TOKEN_ENCRYPTION_KEY must be a 64-character hexadecimal string.");
    }

    return Buffer.from(value, "hex");
};

const normalizeUserId = (userId) => {
    if (userId === undefined || userId === null || String(userId).trim() === "") {
        throw new Error("A valid userId is required for YouTube token storage.");
    }

    return String(userId).trim();
};

const ensureDataDirectory = () => {
    fs.mkdirSync(DATA_DIRECTORY, { recursive: true, mode: 0o700 });
};

const encryptData = (data) => {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
    const encrypted = Buffer.concat([
        cipher.update(JSON.stringify(data), "utf8"),
        cipher.final(),
    ]);

    return {
        version: STORE_VERSION,
        iv: iv.toString("hex"),
        authTag: cipher.getAuthTag().toString("hex"),
        encryptedData: encrypted.toString("hex"),
    };
};

const decryptData = (payload) => {
    if (!payload || typeof payload !== "object" || !payload.iv || !payload.authTag || !payload.encryptedData) {
        throw new Error("YouTube token storage file has an invalid format.");
    }

    const decipher = crypto.createDecipheriv(
        "aes-256-gcm",
        getEncryptionKey(),
        Buffer.from(payload.iv, "hex")
    );
    decipher.setAuthTag(Buffer.from(payload.authTag, "hex"));

    const decrypted = Buffer.concat([
        decipher.update(Buffer.from(payload.encryptedData, "hex")),
        decipher.final(),
    ]);

    return JSON.parse(decrypted.toString("utf8"));
};

const readEncryptedPayload = () => {
    if (!fs.existsSync(TOKEN_FILE)) return null;

    let payload;
    try {
        payload = JSON.parse(fs.readFileSync(TOKEN_FILE, "utf8"));
    } catch {
        throw new Error("YouTube token storage file is not valid JSON; original file was left untouched.");
    }

    return decryptData(payload);
};

const readStore = () => {
    const data = readEncryptedPayload();
    if (!data) return { version: STORE_VERSION, users: {} };

    if (data.version === STORE_VERSION && data.users && typeof data.users === "object" && !Array.isArray(data.users)) {
        return data;
    }

    // Legacy file contains one global token object. It is deliberately not
    // assigned to any user because its owner cannot be proven safely.
    return { version: STORE_VERSION, users: {}, hasUnassignedLegacyTokens: true };
};

const writeStore = (store) => {
    ensureDataDirectory();
    const temporaryFile = `${TOKEN_FILE}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`;
    const payload = JSON.stringify(encryptData(store), null, 2);

    try {
        fs.writeFileSync(temporaryFile, payload, { encoding: "utf8", mode: 0o600, flag: "wx" });
        fs.renameSync(temporaryFile, TOKEN_FILE);
    } catch (error) {
        try { if (fs.existsSync(temporaryFile)) fs.unlinkSync(temporaryFile); } catch { /* best effort cleanup */ }
        throw error;
    }
};

const preserveLegacyFile = () => {
    if (!fs.existsSync(TOKEN_FILE) || fs.existsSync(LEGACY_BACKUP_FILE)) return;
    fs.copyFileSync(TOKEN_FILE, LEGACY_BACKUP_FILE, fs.constants.COPYFILE_EXCL);
    try { fs.chmodSync(LEGACY_BACKUP_FILE, 0o600); } catch { /* Windows may not support POSIX modes */ }
};

const saveTokens = (userId, tokens) => {
    const ownerId = normalizeUserId(userId);
    if (!tokens || typeof tokens !== "object" || Array.isArray(tokens)) {
        throw new Error("Valid YouTube OAuth tokens are required.");
    }

    ensureDataDirectory();
    const currentData = readEncryptedPayload();
    let store;

    if (currentData && currentData.version === STORE_VERSION && currentData.users && typeof currentData.users === "object") {
        store = currentData;
    } else {
        if (currentData) preserveLegacyFile();
        store = { version: STORE_VERSION, users: {} };
    }

    store.users[ownerId] = {
        ...(store.users[ownerId] || {}),
        ...tokens,
        updatedAt: new Date().toISOString(),
    };
    writeStore(store);
};

const loadTokens = (userId) => {
    const ownerId = normalizeUserId(userId);
    const store = readStore();
    const tokens = store.users[ownerId];
    if (!tokens) return null;

    const { updatedAt, ...oauthTokens } = tokens;
    return oauthTokens;
};

const deleteTokens = (userId) => {
    const ownerId = normalizeUserId(userId);
    if (!fs.existsSync(TOKEN_FILE)) return false;

    const store = readStore();
    if (!Object.prototype.hasOwnProperty.call(store.users, ownerId)) return false;

    delete store.users[ownerId];
    writeStore({ version: STORE_VERSION, users: store.users });
    return true;
};

module.exports = {
    saveTokens,
    loadTokens,
    deleteTokens,
};
