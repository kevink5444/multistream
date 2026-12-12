
"use strict";

const path = require("path");

// MULTISTREAM_DATA_DIR is the root of persistent runtime data.
// Production layout: <root>/app and <root>/server.
// Without the variable, preserve the historical in-repository locations.
const configuredRoot = String(
  process.env.MULTISTREAM_DATA_DIR || ""
).trim();

// Reject relative paths to prevent runtime data from being stored
// in an unintended working directory.
if (configuredRoot && !path.isAbsolute(configuredRoot)) {
  throw new Error(
    `MULTISTREAM_DATA_DIR harus berupa absolute path: ${configuredRoot}`
  );
}

const dataRoot = configuredRoot
  ? path.resolve(configuredRoot)
  : null;

const appDataDirectory = dataRoot
  ? path.join(dataRoot, "app")
  : path.resolve(__dirname, "../data");

const serverDataDirectory = dataRoot
  ? path.join(dataRoot, "server")
  : path.resolve(__dirname, "../../data");

const appDataPath = (filename) => path.join(appDataDirectory, filename);
const serverDataPath = (filename) => path.join(serverDataDirectory, filename);

const ensureDirectory = (directory, mode = 0o700) => {
  require("fs").mkdirSync(directory, { recursive: true, mode });
  return directory;
};

module.exports = {
  dataRoot,
  appDataDirectory,
  serverDataDirectory,
  appDataPath,
  serverDataPath,
  ensureAppDataDirectory: () => ensureDirectory(appDataDirectory),
  ensureServerDataDirectory: () => ensureDirectory(serverDataDirectory),
};
