
/* =========================================================
   AUTH SERVICE
   ========================================================= */

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const { appDataPath } = require("../utils/dataPaths");

/* =========================================================
   USERS DATA FILE
   ========================================================= */

const USERS_FILE = appDataPath("users.json");
const ENV_FILE = path.resolve(__dirname, "../../.env");
/* =========================================================
   ENSURE USERS FILE EXISTS
   ========================================================= */

const ensureUsersFile = () => {
  const directory = path.dirname(USERS_FILE);

  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, {
      recursive: true,
    });
  }

  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(
      USERS_FILE,
      JSON.stringify([], null, 2),
      "utf8"
    );
  }
};

/* =========================================================
   READ USERS
   ========================================================= */

const getAllUsers = () => {
  ensureUsersFile();

  try {
    const data = fs.readFileSync(
      USERS_FILE,
      "utf8"
    );

    const users = JSON.parse(data);

    if (!Array.isArray(users)) {
      throw new Error("Invalid users data.");
    }

    return users;
  } catch (error) {
    console.error("Read Users Error:", error);

    throw new Error(
      "Failed to read user data."
    );
  }
};

/* =========================================================
   SAVE USERS
   ========================================================= */

const saveUsers = (users) => {
  ensureUsersFile();

  const temporaryFile = `${USERS_FILE}.tmp`;

  try {
    fs.writeFileSync(
      temporaryFile,
      JSON.stringify(users, null, 2),
      "utf8"
    );

    fs.renameSync(
      temporaryFile,
      USERS_FILE
    );
  } catch (error) {
    if (fs.existsSync(temporaryFile)) {
      fs.unlinkSync(temporaryFile);
    }

    console.error("Save Users Error:", error);

    throw new Error(
      "Failed to save user data."
    );
  }
};

/* =========================================================
   FIND USER BY EMAIL
   ========================================================= */

const findUserByEmail = (email) => {
  if (!email || typeof email !== "string") {
    return undefined;
  }

  const normalizedEmail =
    email.trim().toLowerCase();

  const users = getAllUsers();

  return users.find(
    (user) =>
      user.email.toLowerCase() ===
      normalizedEmail
  );
};

/* =========================================================
   FIND USER BY ID
   ========================================================= */

const findUserById = (id) => {
  const users = getAllUsers();

  return users.find(
    (user) => user.id === id
  );
};

/* =========================================================
   UPDATE USER PROFILE
   ========================================================= */

const updateUserProfile = ({
  id,
  name,
}) => {
  if (!id) {
    throw new Error("User ID is required.");
  }

  if (
    typeof name !== "string" ||
    !name.trim()
  ) {
    throw new Error("Name is required.");
  }

  const trimmedName = name.trim();

  if (trimmedName.length < 2) {
    throw new Error(
      "Name must be at least 2 characters."
    );
  }

  if (trimmedName.length > 50) {
    throw new Error(
      "Name cannot exceed 50 characters."
    );
  }

  const users = getAllUsers();

  const userIndex = users.findIndex(
    (user) => user.id === id
  );

  if (userIndex === -1) {
    throw new Error("User not found.");
  }

  users[userIndex] = {
    ...users[userIndex],
    name: trimmedName,
    updatedAt: new Date().toISOString(),
  };

  saveUsers(users);

  const updatedUser = users[userIndex];

  return {
    id: updatedUser.id,
    name: updatedUser.name,
    email: updatedUser.email,
    role: updatedUser.role,
    channelLimit: updatedUser.channelLimit,
    status: updatedUser.status,
    createdAt: updatedUser.createdAt,
    updatedAt: updatedUser.updatedAt,
  };
};

/* =========================================================
   UPDATE USER CHANNEL LIMIT
   ========================================================= */

const updateUserChannelLimit = (
  userId,
  channelLimit
) => {
  if (!userId) {
    throw new Error(
      "User ID is required."
    );
  }

  const normalizedChannelLimit = Number(
    channelLimit
  );

  if (
    !Number.isInteger(
      normalizedChannelLimit
    )
  ) {
    throw new Error(
      "Channel limit must be a whole number."
    );
  }

  if (
    normalizedChannelLimit < 1 ||
    normalizedChannelLimit > 100
  ) {
    throw new Error(
      "Channel limit must be between 1 and 100."
    );
  }

  const users = getAllUsers();

  const userIndex = users.findIndex(
    (user) => user.id === userId
  );

  if (userIndex === -1) {
    throw new Error("User not found.");
  }

  const user = users[userIndex];

  if (user.role === "admin") {
    throw new Error(
      "Administrator channel limit cannot be modified."
    );
  }

  users[userIndex] = {
    ...user,

    channelLimit:
      normalizedChannelLimit,

    updatedAt: new Date().toISOString(),
  };

  saveUsers(users);

  const updatedUser = users[userIndex];

  /*
   * Return safe user data.
   * Never expose passwordHash or reset tokens.
   */
  return {
    id: updatedUser.id,
    name: updatedUser.name,
    email: updatedUser.email,
    role: updatedUser.role,
    channelLimit: updatedUser.channelLimit,
    status: updatedUser.status,
    createdAt: updatedUser.createdAt,
    updatedAt: updatedUser.updatedAt,
  };
};

/* =========================================================
   REGISTER USER
   ========================================================= */

const registerUser = async ({
  name,
  email,
  password,
}) => {
  const users = getAllUsers();

  const normalizedEmail =
    email.trim().toLowerCase();

  const existingUser = users.find(
    (user) =>
      user.email.toLowerCase() ===
      normalizedEmail
  );

  if (existingUser) {
    throw new Error(
      "Email is already registered."
    );
  }

  const passwordHash = await bcrypt.hash(
    password,
    12
  );

  const newUser = {
    id: `user_${Date.now()}`,
    name,
    email: normalizedEmail,
    passwordHash,
    role: "user",
    channelLimit: 2,
    status: "active",
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);

  saveUsers(users);

  return {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    channelLimit: newUser.channelLimit,
    status: newUser.status,
    createdAt: newUser.createdAt,
  };
};

/* =========================================================
   VERIFY PASSWORD
   ========================================================= */

const verifyPassword = async (
  password,
  passwordHash
) => {
  return bcrypt.compare(
    password,
    passwordHash
  );
};

/* =========================================================
   UPDATE ADMIN PASSWORD IN ENV
   ========================================================= */

const writeFileAtomically = (filePath, content) => {
  const temporaryFile = `${filePath}.${process.pid}.tmp`;
  const existingMode = fs.existsSync(filePath)
    ? fs.statSync(filePath).mode
    : 0o600;

  try {
    fs.writeFileSync(temporaryFile, content, {
      encoding: "utf8",
      mode: existingMode,
    });

    fs.chmodSync(temporaryFile, existingMode);
    fs.renameSync(temporaryFile, filePath);
  } catch (error) {
    if (fs.existsSync(temporaryFile)) {
      fs.unlinkSync(temporaryFile);
    }

    throw error;
  }
};

const updateAdminPasswordInEnv = (password) => {
  if (!fs.existsSync(ENV_FILE)) {
    throw new Error("Backend .env file was not found.");
  }

  const previousContent = fs.readFileSync(
    ENV_FILE,
    "utf8"
  );

  const encodedPassword = JSON.stringify(password);
  const pattern = /^([ \t]*ADMIN_PASSWORD[ \t]*=[ \t]*).*$/gm;

  let nextContent;

  if (pattern.test(previousContent)) {
    pattern.lastIndex = 0;

    nextContent = previousContent.replace(
      pattern,
      (_match, prefix) => `${prefix}${encodedPassword}`
    );
  } else {
    const separator =
      previousContent.length > 0 &&
      !previousContent.endsWith("\n")
        ? "\n"
        : "";

    nextContent =
      `${previousContent}${separator}ADMIN_PASSWORD=${encodedPassword}\n`;
  }

  writeFileAtomically(ENV_FILE, nextContent);

  return previousContent;
};

const restoreAdminPasswordEnv = (previousContent) => {
  writeFileAtomically(ENV_FILE, previousContent);
};

/* =========================================================
   SAVE PASSWORD FOR USER
   ========================================================= */

const savePasswordForUser = async (
  users,
  userIndex,
  newPassword
) => {
  const user = users[userIndex];

  const passwordHash = await bcrypt.hash(
    newPassword,
    12
  );

  let previousEnvContent = null;

  if (user.role === "admin") {
    previousEnvContent =
      updateAdminPasswordInEnv(newPassword);
  }

  users[userIndex] = {
    ...user,
    passwordHash,
    updatedAt: new Date().toISOString(),
  };

  try {
    saveUsers(users);
  } catch (error) {
    if (
      user.role === "admin" &&
      previousEnvContent !== null
    ) {
      try {
        restoreAdminPasswordEnv(previousEnvContent);
      } catch (restoreError) {
        console.error(
          "[Auth] Failed to restore .env:",
          restoreError
        );
      }
    }

    throw error;
  }

  if (user.role === "admin") {
    process.env.ADMIN_PASSWORD = newPassword;
  }

  const updatedUser = users[userIndex];

  return {
    id: updatedUser.id,
    name: updatedUser.name,
    email: updatedUser.email,
    role: updatedUser.role,
    channelLimit: updatedUser.channelLimit,
    status: updatedUser.status,
    createdAt: updatedUser.createdAt,
    updatedAt: updatedUser.updatedAt,
  };
};

/* =========================================================
   CHANGE ACCOUNT PASSWORD
   ========================================================= */

const updatePassword = async ({
  id,
  currentPassword,
  newPassword,
}) => {
  if (!id) {
    throw new Error("User ID is required.");
  }

  if (
    typeof currentPassword !== "string" ||
    !currentPassword ||
    typeof newPassword !== "string" ||
    newPassword.length < 8
  ) {
    throw new Error(
      "A valid current password and a new password of at least 8 characters are required."
    );
  }

  const users = getAllUsers();

  const userIndex = users.findIndex(
    (user) => user.id === id
  );

  if (userIndex === -1) {
    throw new Error("User not found.");
  }

  const user = users[userIndex];

  const passwordValid = await bcrypt.compare(
    currentPassword,
    user.passwordHash
  );

  if (!passwordValid) {
    throw new Error("Current password is incorrect.");
  }

  if (currentPassword === newPassword) {
    throw new Error(
      "New password must be different from the current password."
    );
  }

  return savePasswordForUser(
    users,
    userIndex,
    newPassword
  );
};

/* =========================================================
   SYNC ADMIN ACCOUNT FROM ENV
   ========================================================= */

const syncAdminFromEnv = async () => {
  const adminName = process.env.ADMIN_NAME?.trim();
  const adminEmail = process.env.ADMIN_EMAIL
    ?.trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminName || !adminEmail || !adminPassword) {
    throw new Error(
      "ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be configured."
    );
  }

  if (adminPassword.length < 8) {
    throw new Error(
      "ADMIN_PASSWORD must contain at least 8 characters."
    );
  }

  const users = getAllUsers();

  // Cari akun berdasarkan email terlebih dahulu.
  let adminIndex = users.findIndex(
    (user) =>
      user.email?.trim().toLowerCase() === adminEmail
  );

  // Jika email belum ditemukan, cari akun admin yang sudah ada.
  if (adminIndex === -1) {
    adminIndex = users.findIndex(
      (user) => user.role === "admin"
    );
  }

  // Jangan mengubah akun pengguna biasa menjadi admin.
  if (
    adminIndex !== -1 &&
    users[adminIndex].role !== "admin"
  ) {
    throw new Error(
      "ADMIN_EMAIL is already assigned to a non-admin account."
    );
  }

  const now = new Date().toISOString();

  if (adminIndex === -1) {
    const passwordHash = await bcrypt.hash(
      adminPassword,
      12
    );

    users.push({
      id: `admin_${Date.now()}`,
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: "admin",
      channelLimit: null,
      status: "active",
      createdAt: now,
      updatedAt: now,
    });

    saveUsers(users);

    console.log("[Auth] Administrator account created.");
    return;
  }

  const existingAdmin = users[adminIndex];

  const passwordMatches =
    typeof existingAdmin.passwordHash === "string" &&
    await bcrypt.compare(
      adminPassword,
      existingAdmin.passwordHash
    );

  const updatedAdmin = {
    ...existingAdmin,
    name: adminName,
    email: adminEmail,
    passwordHash: passwordMatches
      ? existingAdmin.passwordHash
      : await bcrypt.hash(adminPassword, 12),
    role: "admin",
    channelLimit: null,
    status: "active",
    updatedAt:
      !passwordMatches ||
      existingAdmin.name !== adminName ||
      existingAdmin.email !== adminEmail
        ? now
        : existingAdmin.updatedAt,
  };

  users[adminIndex] = updatedAdmin;

  if (
    !passwordMatches ||
    existingAdmin.name !== adminName ||
    existingAdmin.email !== adminEmail
  ) {
    saveUsers(users);

    console.log(
      "[Auth] Administrator account synchronized."
    );
  } else {
    console.log(
      "[Auth] Administrator account is already synchronized."
    );
  }
};


/* =========================================================
   CREATE PASSWORD RESET TOKEN
   ========================================================= */

const createPasswordResetToken = (email) => {
  const normalizedEmail =
    email.trim().toLowerCase();

  const users = getAllUsers();

  const userIndex = users.findIndex(
    (user) =>
      user.email.toLowerCase() ===
      normalizedEmail
  );

  if (userIndex === -1) {
    return null;
  }

  const user = users[userIndex];

  const resetToken = crypto
    .randomBytes(32)
    .toString("hex");

  const resetTokenHash = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  const expiresAt =
    Date.now() + 30 * 60 * 1000;

  users[userIndex] = {
    ...user,
    resetPasswordToken: resetTokenHash,
    resetPasswordExpires: expiresAt,
  };

  saveUsers(users);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
    resetToken,
  };
};

/* =========================================================
   RESET PASSWORD
   ========================================================= */

const resetPassword = async ({
  token,
  password,
}) => {
  if (
    typeof token !== "string" ||
    !token.trim()
  ) {
    throw new Error(
      "Invalid or expired reset link."
    );
  }

  const users = getAllUsers();

  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const userIndex = users.findIndex(
    (user) =>
      user.resetPasswordToken === tokenHash
  );

  if (userIndex === -1) {
    throw new Error(
      "Invalid or expired reset link."
    );
  }

  const user = users[userIndex];

  if (
    !user.resetPasswordExpires ||
    user.resetPasswordExpires <= Date.now()
  ) {
    throw new Error(
      "Invalid or expired reset link."
    );
  }

  const passwordHash = await bcrypt.hash(
    password,
    12
  );

  const {
    resetPasswordToken,
    resetPasswordExpires,
    ...userWithoutResetToken
  } = user;

  users[userIndex] = {
    ...userWithoutResetToken,
    passwordHash,
  };

  saveUsers(users);

  return true;
};


/* =========================================================
   EMAIL CHANGE VERIFICATION
   ========================================================= */
const createEmailChangeRequest = async ({ id, newEmail, currentPassword, tokenHash, expiresAt }) => {
  if (!id || !newEmail || !currentPassword || !tokenHash || !expiresAt) throw new Error('All email change fields are required.');
  const normalizedEmail = String(newEmail).trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(normalizedEmail)) throw new Error('Invalid email address.');
  const users = getAllUsers();
  const index = users.findIndex(user => user.id === id);
  if (index < 0) throw new Error('User not found.');
  const user = users[index];
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) throw new Error('Current password is incorrect.');
  if (normalizedEmail === String(user.email).toLowerCase()) throw new Error('The new email is the same as your current email.');
  if (users.some((item, i) => i !== index && String(item.email).toLowerCase() === normalizedEmail)) throw new Error('Email is already registered.');
  users[index] = { ...user, pendingEmailChange: { email: normalizedEmail, tokenHash, expiresAt, requestedAt: new Date().toISOString() } };
  saveUsers(users);
  return { id: user.id, name: user.name, email: user.email, pendingEmail: normalizedEmail };
};

const cancelEmailChangeRequest = (id) => {
  const users = getAllUsers();
  const index = users.findIndex(user => user.id === id);
  if (index < 0) return false;
  delete users[index].pendingEmailChange;
  saveUsers(users);
  return true;
};

const confirmEmailChange = ({ tokenHash }) => {
  const users = getAllUsers();
  const index = users.findIndex(user => user.pendingEmailChange?.tokenHash === tokenHash);
  if (index < 0) throw new Error('Verification link is invalid or has already been used.');
  const user = users[index];
  const pending = user.pendingEmailChange;
  if (!pending.expiresAt || new Date(pending.expiresAt).getTime() <= Date.now()) {
    delete users[index].pendingEmailChange;
    saveUsers(users);
    throw new Error('Verification link has expired. Please request a new one.');
  }
  const conflict = users.some((item, i) => i !== index && String(item.email).toLowerCase() === String(pending.email).toLowerCase());
  if (conflict) throw new Error('This email address is no longer available.');
  users[index] = { ...user, email: pending.email, updatedAt: new Date().toISOString() };
  delete users[index].pendingEmailChange;
  saveUsers(users);
  const updated = users[index];
  return { id: updated.id, name: updated.name, email: updated.email, role: updated.role, channelLimit: updated.channelLimit, status: updated.status, createdAt: updated.createdAt, updatedAt: updated.updatedAt };
};


const getUserPreferences = (id) => {
  const user = getAllUsers().find((item) => item.id === id);
  if (!user) throw new Error("User not found.");
  return { theme: ["dark", "light"].includes(user.preferences?.theme) ? user.preferences.theme : "dark" };
};

const updateUserPreferences = ({ id, theme }) => {
  if (!["dark", "light"].includes(theme)) throw new Error("Invalid theme preference.");
  const users = getAllUsers();
  const index = users.findIndex((item) => item.id === id);
  if (index < 0) throw new Error("User not found.");
  users[index] = { ...users[index], preferences: { ...(users[index].preferences || {}), theme }, updatedAt: new Date().toISOString() };
  saveUsers(users);
  return { theme };
};

/* =========================================================
   EXPORT SERVICE
   ========================================================= */
/**
 * Permanently remove a non-administrator account from the users store.
 * Payment and audit history are intentionally stored elsewhere and are not
 * modified by this operation.
 */
const deleteUserById = (id) => {
  if (id === undefined || id === null || String(id).trim() === "") {
    throw new Error("User ID is required.");
  }

  const users = getAllUsers();
  const index = users.findIndex((user) => String(user.id) === String(id));

  if (index < 0) {
    throw new Error("User not found.");
  }

  const target = users[index];

  if (String(target.role || "").toLowerCase() === "admin") {
    throw new Error("Administrator accounts cannot be deleted from User Monitoring.");
  }

  const deletedUser = {
    id: String(target.id),
    name: String(target.name || ""),
    email: String(target.email || ""),
    role: String(target.role || "user"),
    createdAt: target.createdAt || null,
  };

  users.splice(index, 1);
  saveUsers(users);

  return deletedUser;
};

module.exports = {
  getAllUsers,
  deleteUserById,
  findUserByEmail,
  findUserById,
  registerUser,
  updateUserProfile,
  updateUserChannelLimit,
  verifyPassword,
  syncAdminFromEnv,
  updatePassword,
  createEmailChangeRequest,
  cancelEmailChangeRequest,
  confirmEmailChange,
  getUserPreferences,
  updateUserPreferences,
  createPasswordResetToken,
  resetPassword,
};