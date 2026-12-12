"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const projectRoot = path.resolve(__dirname, "../..");
const configuredDataRoot = String(process.env.MULTISTREAM_DATA_DIR || "").trim();
const apply = process.argv.includes("--apply");
const quiesced = process.argv.includes("--quiesced");

if (!configuredDataRoot) {
  throw new Error("MULTISTREAM_DATA_DIR belum dikonfigurasi di server/.env.");
}
if (!path.isAbsolute(configuredDataRoot)) {
  throw new Error(`MULTISTREAM_DATA_DIR harus berupa absolute path: ${configuredDataRoot}`);
}

const dataRoot = path.resolve(configuredDataRoot);
const relativeToProject = path.relative(projectRoot, dataRoot);
const isInsideProject = relativeToProject === "" ||
  (relativeToProject !== ".." &&
    !relativeToProject.startsWith(`..${path.sep}`) &&
    !path.isAbsolute(relativeToProject));

if (isInsideProject) {
  throw new Error(`MULTISTREAM_DATA_DIR harus berada di luar direktori proyek: ${dataRoot}`);
}
if (dataRoot === path.parse(dataRoot).root) {
  throw new Error("MULTISTREAM_DATA_DIR tidak boleh menunjuk ke root filesystem.");
}
if (apply && !quiesced) {
  throw new Error(
    "Mode --apply membutuhkan --quiesced. Pastikan backend dan seluruh proses penulis data benar-benar berhenti terlebih dahulu."
  );
}
if (apply && typeof process.getuid === "function" && process.getuid() === 0) {
  throw new Error("Jalankan mode --apply sebagai user pemilik backend (umumnya www), bukan root.");
}

const mappings = [
  { from: path.join(projectRoot, "server", "src", "data"), to: path.join(dataRoot, "app") },
  { from: path.join(projectRoot, "server", "data"), to: path.join(dataRoot, "server") },
];

const assertNoSymlinkInExistingPath = (targetPath) => {
  const resolved = path.resolve(targetPath);
  let current = path.parse(resolved).root;
  const segments = resolved.slice(current.length).split(path.sep).filter(Boolean);

  for (const segment of segments) {
    current = path.join(current, segment);
    let stats;
    try {
      stats = fs.lstatSync(current);
    } catch (error) {
      if (error.code === "ENOENT") break;
      throw error;
    }
    if (stats.isSymbolicLink()) throw new Error(`Symbolic link tidak diizinkan pada path: ${current}`);
    if (!stats.isDirectory()) throw new Error(`Komponen path bukan direktori: ${current}`);
  }
};

const assertRegularDirectory = (directory) => {
  const stats = fs.lstatSync(directory);
  if (stats.isSymbolicLink() || !stats.isDirectory()) {
    throw new Error(`Sumber bukan direktori reguler atau merupakan symbolic link: ${directory}`);
  }
};

const walk = (directory) => {
  if (!fs.existsSync(directory)) return [];
  assertRegularDirectory(directory);
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Symbolic link tidak diizinkan dalam sumber: ${fullPath}`);
    if (entry.isDirectory()) return walk(fullPath);
    if (entry.isFile()) return [fullPath];
    throw new Error(`Tipe file tidak didukung: ${fullPath}`);
  });
};

const sha256 = (buffer) => crypto.createHash("sha256").update(buffer).digest("hex");
const sameSnapshot = (a, b) =>
  a.dev === b.dev && a.ino === b.ino && a.size === b.size &&
  a.mtimeNs === b.mtimeNs && a.ctimeNs === b.ctimeNs;

const readStableFile = (sourceFile) => {
  const before = fs.statSync(sourceFile, { bigint: true });
  if (!before.isFile()) throw new Error(`Sumber bukan file reguler: ${sourceFile}`);
  const content = fs.readFileSync(sourceFile);
  const after = fs.statSync(sourceFile, { bigint: true });
  if (!sameSnapshot(before, after) || BigInt(content.length) !== after.size) {
    throw new Error(`File sumber berubah saat dibaca: ${sourceFile}`);
  }
  return { content, sourceStats: after, hash: sha256(content) };
};

const ensureDirectory = (directory) => {
  assertNoSymlinkInExistingPath(directory);
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  assertNoSymlinkInExistingPath(directory);
};

const syncDirectoryBestEffort = (directory) => {
  let fd;
  try {
    fd = fs.openSync(directory, "r");
    fs.fsyncSync(fd);
  } catch (error) {
    // Some filesystems do not support directory fsync. File data itself was fsynced.
    console.warn(`PERINGATAN: fsync direktori tidak didukung (${directory}): ${error.message}`);
  } finally {
    if (fd !== undefined) {
      try { fs.closeSync(fd); } catch (error) {
        console.warn(`PERINGATAN: gagal menutup descriptor direktori: ${error.message}`);
      }
    }
  }
};

const copyAtomicallyWithoutOverwrite = (item) => {
  const latest = readStableFile(item.sourceFile);
  if (latest.hash !== item.hash || !sameSnapshot(item.sourceStats, latest.sourceStats)) {
    throw new Error(`Sumber berubah sejak preflight; tidak disalin: ${item.sourceFile}`);
  }

  const parent = path.dirname(item.destinationFile);
  ensureDirectory(parent);

  const sourceMode = Number(latest.sourceStats.mode & 0o777n);
  const destinationMode = sourceMode & 0o077 ? 0o600 : (sourceMode || 0o600);
  const tempFile = path.join(
    parent,
    `.${path.basename(item.destinationFile)}.migrate-${process.pid}-${crypto.randomBytes(8).toString("hex")}.tmp`
  );

  let tempFd;
  let primaryError;
  try {
    tempFd = fs.openSync(tempFile, "wx", destinationMode);
    let offset = 0;
    while (offset < latest.content.length) {
      const written = fs.writeSync(tempFd, latest.content, offset, latest.content.length - offset);
      if (written <= 0) throw new Error(`Penulisan temporary file tidak membuat progres: ${tempFile}`);
      offset += written;
    }
    fs.fsyncSync(tempFd);
    fs.fchmodSync(tempFd, destinationMode);
    fs.closeSync(tempFd);
    tempFd = undefined;

    // link() is atomic and fails with EEXIST; it never overwrites a destination.
    fs.linkSync(tempFile, item.destinationFile);
    fs.unlinkSync(tempFile);
    syncDirectoryBestEffort(parent);

    const copiedHash = sha256(fs.readFileSync(item.destinationFile));
    if (copiedHash !== item.hash) {
      throw new Error(`Verifikasi checksum tujuan gagal: ${item.destinationFile}`);
    }
  } catch (error) {
    primaryError = error;
  } finally {
    if (tempFd !== undefined) {
      try { fs.closeSync(tempFd); } catch (error) {
        console.warn(`PERINGATAN: gagal menutup temporary file: ${error.message}`);
      }
    }
    try {
      fs.unlinkSync(tempFile);
    } catch (cleanupError) {
      if (cleanupError.code !== "ENOENT") {
        console.error(`CLEANUP GAGAL: ${tempFile}: ${cleanupError.message}`);
        if (!primaryError) primaryError = cleanupError;
      }
    }
  }

  if (primaryError) throw primaryError;
};

// Phase 1: complete preflight. No destination files are created or modified here.
const plan = [];
const conflicts = [];
const failures = [];
let unchanged = 0;

console.log("========================================");
console.log("MULTISTREAM RUNTIME DATA MIGRATION");
console.log("========================================");
console.log(`Mode          : ${apply ? "APPLY (QUIESCED)" : "DRY-RUN"}`);
console.log(`Project       : ${projectRoot}`);
console.log(`Data directory: ${dataRoot}`);
console.log("Tahap         : PREFLIGHT");
console.log("========================================\n");

try {
  assertNoSymlinkInExistingPath(dataRoot);
  for (const mapping of mappings) {
    console.log(`Sumber : ${mapping.from}`);
    console.log(`Tujuan : ${mapping.to}`);

    if (!fs.existsSync(mapping.from)) {
      console.log("Sumber tidak ditemukan; dilewati.\n");
      continue;
    }

    const files = walk(mapping.from);
    for (const sourceFile of files) {
      const relative = path.relative(mapping.from, sourceFile);
      const destinationFile = path.join(mapping.to, relative);
      try {
        const snapshot = readStableFile(sourceFile);
        assertNoSymlinkInExistingPath(path.dirname(destinationFile));

        let destinationStats = null;
        try { destinationStats = fs.lstatSync(destinationFile); }
        catch (error) { if (error.code !== "ENOENT") throw error; }

        if (destinationStats) {
          if (destinationStats.isSymbolicLink() || !destinationStats.isFile()) {
            conflicts.push({ file: relative, reason: "Tujuan bukan file reguler" });
            console.error(`KONFLIK: ${relative} — tujuan bukan file reguler`);
            continue;
          }
          const destinationHash = sha256(fs.readFileSync(destinationFile));
          if (snapshot.hash === destinationHash) {
            unchanged += 1;
            console.log(`SAMA     : ${relative}`);
          } else {
            conflicts.push({ file: relative, reason: "Isi tujuan berbeda; tidak ditimpa" });
            console.error(`KONFLIK  : ${relative} — isi tujuan berbeda; tidak ditimpa`);
          }
          continue;
        }

        plan.push({ sourceFile, destinationFile, relative, hash: snapshot.hash, sourceStats: snapshot.sourceStats });
        console.log(`RENCANA  : ${relative}`);
      } catch (error) {
        failures.push({ file: relative, reason: error.message });
        console.error(`GAGAL    : ${relative} — ${error.message}`);
      }
    }
    console.log("");
  }
} catch (error) {
  failures.push({ file: "<preflight>", reason: error.message });
  console.error(`PREFLIGHT GAGAL: ${error.message}`);
}

console.log("========================================");
console.log("HASIL PREFLIGHT");
console.log("========================================");
console.log(`Akan disalin : ${plan.length}`);
console.log(`Sudah sama   : ${unchanged}`);
console.log(`Konflik      : ${conflicts.length}`);
console.log(`Gagal        : ${failures.length}`);
console.log("========================================");

if (conflicts.length > 0 || failures.length > 0) {
  console.error("DIBATALKAN: tidak ada file yang disalin karena preflight menemukan konflik atau kegagalan.");
  process.exitCode = 2;
} else if (!apply) {
  console.log("DRY-RUN SELESAI: tidak ada file yang diubah. Periksa hasil ini sebelum menjalankan apply.");
} else {
  // Phase 2: apply only after the entire preflight passed.
  // Each source is revalidated immediately before copy. Existing targets are never overwritten.
  let copied = 0;
  let applyFailure = null;
  console.log("\nTAHAP APPLY DIMULAI");

  for (const item of plan) {
    try {
      copyAtomicallyWithoutOverwrite(item);
      copied += 1;
      console.log(`TERSALIN : ${item.relative}`);
    } catch (error) {
      applyFailure = { file: item.relative, reason: error.message };
      console.error(`APPLY BERHENTI: ${item.relative} — ${error.message}`);
      break;
    }
  }

  console.log("========================================");
  console.log("HASIL APPLY");
  console.log("========================================");
  console.log(`Disalin    : ${copied}`);
  console.log(`Sudah sama : ${unchanged}`);
  console.log(`Direncanakan: ${plan.length}`);
  console.log("========================================");

  if (applyFailure) {
    console.error("APPLY BERHENTI DENGAN KEGAGALAN. File yang sudah disalin tetap dipertahankan; jalankan ulang preflight untuk melanjutkan dengan aman.");
    process.exitCode = 2;
  } else {
    console.log("SALINAN SELESAI: file sumber tidak dihapus atau diubah. Verifikasi tujuan sebelum cutover aplikasi.");
  }
}
