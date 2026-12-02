require("dotenv").config();

const app = require("./src/app");

const { startRTMPServer } = require("./src/services/rtmpServer");

const systemMonitorService = require("./src/services/systemMonitorService");

const channelLimitGrantService = require(
  "./src/services/channelLimitGrantService"
);

const PORT = process.env.PORT || 5000;

/* =========================================================
   START BACKEND
   ========================================================= */

app.listen(PORT, () => {
  console.log("------------------------------------");
  console.log("MultiStream Backend Started");
  console.log(`API Server: http://localhost:${PORT}`);
  console.log("------------------------------------");

  /* =======================================================
     SYSTEM MONITOR
     ======================================================= */

  systemMonitorService.initializeSystemMonitor();

  /* =======================================================
     CHANNEL LIMIT GRANT MAINTENANCE
     ======================================================= */

  // Pemeriksaan pertama saat backend dinyalakan.
  channelLimitGrantService.runGrantMaintenance();

  // Pemeriksaan berikutnya setiap 6 jam.
  setInterval(() => {
    channelLimitGrantService.runGrantMaintenance();
  }, 6 * 60 * 60 * 1000);

  console.log(
    "[Channel Limit Grant] Automatic expiration monitoring started."
  );

  /* =======================================================
     START RTMP SERVER
     ======================================================= */

  startRTMPServer();
});