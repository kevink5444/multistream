/* =========================================================
   FACEBOOK TOKEN STORAGE SERVICE
   AES-256-GCM ENCRYPTION
   ========================================================= */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

/* =========================================================
   CONFIGURATION
   ========================================================= */

const DATA_DIRECTORY = path.join(__dirname, "../data");
const LEGACY_DATA_DIRECTORY = path.join(__dirname, "../../data");

const TOKEN_FILE = path.join(
  DATA_DIRECTORY,
  "facebook-oauth-tokens.enc"
);

const LEGACY_TOKEN_FILE = path.join(
  LEGACY_DATA_DIRECTORY,
  "facebook-oauth-tokens.enc"
);

const ENCRYPTION_KEY = process.env.TOKEN_ENCRYPTION_KEY;

/* =========================================================
   VALIDATE ENCRYPTION KEY
   ========================================================= */

const getEncryptionKey = () => {
  if (!ENCRYPTION_KEY) {
    throw new Error("TOKEN_ENCRYPTION_KEY is missing.");
  }

  if (!/^[a-fA-F0-9]{64}$/.test(ENCRYPTION_KEY)) {
    throw new Error(
      "TOKEN_ENCRYPTION_KEY must be a 64-character hexadecimal string."
    );
  }

  return Buffer.from(ENCRYPTION_KEY, "hex");
};

/* =========================================================
   ENSURE DATA DIRECTORY
   ========================================================= */

const ensureDataDirectory = () => {
  if (!fs.existsSync(DATA_DIRECTORY)) {
    fs.mkdirSync(DATA_DIRECTORY, {
      recursive: true,
    });
  }
};

/* =========================================================
   ENCRYPT DATA
   ========================================================= */

const encryptData = (data) => {
  const key = getEncryptionKey();

  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv(
    "aes-256-gcm",
    key,
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(data), "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return {
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
    encryptedData: encrypted.toString("hex"),
  };
};

/* =========================================================
   DECRYPT DATA
   ========================================================= */

const decryptData = (encryptedObject) => {
  const key = getEncryptionKey();

  const iv = Buffer.from(
    encryptedObject.iv,
    "hex"
  );

  const authTag = Buffer.from(
    encryptedObject.authTag,
    "hex"
  );

  const encryptedData = Buffer.from(
    encryptedObject.encryptedData,
    "hex"
  );

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    key,
    iv
  );

  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(encryptedData),
    decipher.final(),
  ]);

  return JSON.parse(
    decrypted.toString("utf8")
  );
};

const readTokenStore = () => {
  const sourceFile = fs.existsSync(TOKEN_FILE)
    ? TOKEN_FILE
    : fs.existsSync(LEGACY_TOKEN_FILE)
      ? LEGACY_TOKEN_FILE
      : null;

  if (!sourceFile) {
    return null;
  }

  const fileContent = fs.readFileSync(sourceFile, "utf8");
  const encryptedObject = JSON.parse(fileContent);
  const parsed = decryptData(encryptedObject);

  if (!parsed || typeof parsed !== "object") {
    return null;
  }

  if (parsed.version === 2 && parsed.users && typeof parsed.users === "object") {
    return parsed;
  }

  return {
    version: 2,
    legacy: parsed,
    users: {},
  };
};

const writeTokenStore = (store) => {
  ensureDataDirectory();

  const encryptedObject = encryptData(store);

  fs.writeFileSync(
    TOKEN_FILE,
    JSON.stringify(encryptedObject, null, 2),
    "utf8"
  );
};

/* =========================================================
   SAVE FACEBOOK TOKENS
   ========================================================= */

const saveTokens = (tokens, userId = null) => {
  if (!userId) {
    ensureDataDirectory();

    const encryptedObject = encryptData(tokens);

    fs.writeFileSync(
      TOKEN_FILE,
      JSON.stringify(encryptedObject, null, 2),
      "utf8"
    );
    return;
  }

  const existingStore = readTokenStore() || {
    version: 2,
    users: {},
  };

  const nextStore = {
    version: 2,
    users: {
      ...(existingStore.users || {}),
      [String(userId)]: tokens,
    },
  };

  writeTokenStore(nextStore);
};

/* =========================================================
   LOAD FACEBOOK TOKENS
   ========================================================= */

const loadTokens = (userId = null) => {
  const store = readTokenStore();

  if (!store) {
    return null;
  }

  if (userId) {
    // Never expose an ownerless legacy token to a different authenticated user.
    return store.users?.[String(userId)] || null;
  }

  return store.legacy || null;
};

/* =========================================================
   DELETE FACEBOOK TOKENS
   ========================================================= */

const deleteTokens = (userId = null) => {
  if (!userId) {
    if (fs.existsSync(TOKEN_FILE)) {
      fs.unlinkSync(TOKEN_FILE);
    }
    if (fs.existsSync(LEGACY_TOKEN_FILE)) {
      fs.unlinkSync(LEGACY_TOKEN_FILE);
    }
    return;
  }

  const store = readTokenStore();

  if (!store) {
    return;
  }

  const nextUsers = { ...(store.users || {}) };
  delete nextUsers[String(userId)];

  if (Object.keys(nextUsers).length === 0) {
    if (fs.existsSync(TOKEN_FILE)) {
      fs.unlinkSync(TOKEN_FILE);
    }
    if (fs.existsSync(LEGACY_TOKEN_FILE)) {
      fs.unlinkSync(LEGACY_TOKEN_FILE);
    }
    return;
  }

  writeTokenStore({
    version: 2,
    users: nextUsers,
  });
};

/* =========================================================
   EXPORT SERVICE
   ========================================================= */

module.exports = {
  saveTokens,
  loadTokens,
  deleteTokens,
};