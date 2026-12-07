
require("dotenv").config();
console.log("[Session Diagnostic]", {
  nodeEnv: process.env.NODE_ENV,
  sessionSecretLoaded: Boolean(process.env.SESSION_SECRET),
  port: process.env.PORT,
});

const app = require("./src/app");

const authService = require("./src/services/authService");
const { startRTMPServer } = require("./src/services/rtmpServer");

const systemMonitorService = require(
  "./src/services/systemMonitorService"
);

const channelLimitGrantService = require(
  "./src/services/channelLimitGrantService"
);

const PORT = Number(process.env.PORT) || 5000;

// Alamat publik aplikasi, bukan alamat bind server internal.
const PUBLIC_APP_URL = (
  process.env.APP_URL ||
  process.env.FRONTEND_URL ||
  "https://multistreams.id"
).replace(/\/+$/, "");

/* =========================================================
   START BACKEND
   ========================================================= */

const startBackend = async () => {
  try {
    // Sinkronisasi administrator sebelum API menerima login.
    await authService.syncAdminFromEnv();

    const server = app.listen(PORT, () => {
      console.log("------------------------------------");
      console.log("MultiStream Backend Started");
      console.log(`Public Website: ${PUBLIC_APP_URL}`);
      console.log(`Public API: ${PUBLIC_APP_URL}/api`);
      console.log(`Internal API Port: ${PORT}`);
      console.log("------------------------------------");

      /* =====================================================
         SYSTEM MONITOR
         ===================================================== */

      systemMonitorService.initializeSystemMonitor();

      /* =====================================================
         CHANNEL LIMIT GRANT MAINTENANCE
         ===================================================== */

      channelLimitGrantService.runGrantMaintenance();

      setInterval(() => {
        channelLimitGrantService.runGrantMaintenance();
      }, 6 * 60 * 60 * 1000);

      console.log(
        "[Channel Limit Grant] Automatic expiration monitoring started."
      );

      /* =====================================================
         START RTMP SERVER
         ===================================================== */

      startRTMPServer();
    });

    server.on("error", (error) => {
      console.error("[Backend] Server Error:", error);
      process.exit(1);
    });
  } catch (error) {
    console.error(
      "[Auth] Administrator synchronization failed:",
      error.message
    );

    process.exit(1);
  }
};

startBackend();
