require("dotenv").config({
  path: require("path").resolve(__dirname, ".env"),
});

/* =========================================================
   REQUIRED ENVIRONMENT VALIDATION
========================================================= */

if (!process.env.SESSION_SECRET || !process.env.SESSION_SECRET.trim()) {
  console.error("[Config] SESSION_SECRET is required in every environment.");
  process.exit(1);
}

console.log("[Session Diagnostic]", {
  nodeEnv: process.env.NODE_ENV || "development",
  sessionSecretLoaded: true,
  port: process.env.PORT || 5000,
});

// dotenv must be loaded and required variables validated before app.js
// or any service reads process.env during module initialization.
const app = require("./src/app");
const authService = require("./src/services/authService");
const {
  startRTMPServer,
  stopRTMPServer,
} = require("./src/services/rtmpServer");
const systemMonitorService = require("./src/services/systemMonitorService");
const channelLimitGrantService = require("./src/services/channelLimitGrantService");
const invoiceService = require("./src/services/invoiceService");
const transactionalEmailService = require("./src/services/transactionalEmailService");

const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || "0.0.0.0";

// Public URL is informational; HOST controls the internal listener binding.
const PUBLIC_APP_URL = (
  process.env.APP_URL ||
  process.env.FRONTEND_URL ||
  "https://multistreams.id"
).replace(/\/+$/, "");

const GRANT_MAINTENANCE_INTERVAL = 60 * 60 * 1000;

let httpServer = null;
let grantMaintenanceTimer = null;
let invoiceEmailRetryTimer = null;
let transactionalEmailRetryTimer = null;
let shutdownPromise = null;
let shuttingDown = false;

/* =========================================================
   SAFE BACKGROUND MAINTENANCE
========================================================= */

let grantMaintenanceInFlight = false;
let invoiceRetryInFlight = false;
const runGrantMaintenanceSafely = async () => {
  if (grantMaintenanceInFlight) return;
  grantMaintenanceInFlight = true;
  try {
    await channelLimitGrantService.runGrantMaintenance();
  } catch (error) {
    // Keep the HTTP/RTMP services alive if an auxiliary maintenance pass fails.
    console.error("[Channel Limit Grant] Maintenance invocation failed:", error.message);
  } finally {
    grantMaintenanceInFlight = false;
  }
};

const runInvoiceEmailRetrySafely = async () => {
  if (invoiceRetryInFlight) return;
  invoiceRetryInFlight = true;
  try {
    await invoiceService.processPendingInvoiceEmails();
    await transactionalEmailService.processOutbox();
  } catch (error) {
    console.error("[Invoice Email] Retry worker failed:", error.message);
  } finally {
    invoiceRetryInFlight = false;
  }
};

/* =========================================================
   GRACEFUL SHUTDOWN
========================================================= */

const closeHttpServer = () => {
  if (!httpServer || !httpServer.listening) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    httpServer.close((error) => {
      if (error) return reject(error);
      resolve();
    });

    // Stop accepting new connections while allowing active requests to finish.
    if (typeof httpServer.closeIdleConnections === "function") {
      httpServer.closeIdleConnections();
    }
  });
};

const shutdown = (signal = "shutdown", exitCode = 0) => {
  if (shutdownPromise) return shutdownPromise;

  shuttingDown = true;
  console.log(`[Backend] ${signal} received. Starting graceful shutdown...`);

  shutdownPromise = (async () => {
    if (grantMaintenanceTimer) {
      clearInterval(grantMaintenanceTimer);
      grantMaintenanceTimer = null;
    }
    if (invoiceEmailRetryTimer) {
      clearInterval(invoiceEmailRetryTimer);
      invoiceEmailRetryTimer = null;
    }
    if (transactionalEmailRetryTimer) {
      clearInterval(transactionalEmailRetryTimer);
      transactionalEmailRetryTimer = null;
    }

    const shutdownErrors = [];

    try {
      await stopRTMPServer();
    } catch (error) {
      shutdownErrors.push(`RTMP: ${error.message}`);
      console.error("[Backend] RTMP shutdown failed:", error);
    }

    try {
      await closeHttpServer();
    } catch (error) {
      shutdownErrors.push(`HTTP: ${error.message}`);
      console.error("[Backend] HTTP shutdown failed:", error);
    }

    if (shutdownErrors.length > 0) {
      process.exitCode = 1;
      console.error("[Backend] Shutdown completed with errors:", shutdownErrors.join(" | "));
    } else {
      process.exitCode = exitCode;
      console.log("[Backend] Graceful shutdown completed.");
    }
  })();

  return shutdownPromise;
};

/* =========================================================
   START BACKEND
========================================================= */

const startBackend = async () => {
  try {
    // Synchronize administrator before the API starts accepting login requests.
    await authService.syncAdminFromEnv();

    httpServer = app.listen(PORT, HOST);

    await new Promise((resolve, reject) => {
      const onListening = () => {
        httpServer.removeListener("error", onError);
        resolve();
      };

      const onError = (error) => {
        httpServer.removeListener("listening", onListening);
        reject(error);
      };

      httpServer.once("listening", onListening);
      httpServer.once("error", onError);
    });

    console.log("------------------------------------");
    console.log("MultiStreams Backend Started");
    console.log(`Public Website: ${PUBLIC_APP_URL}`);
    console.log(`Public API: ${PUBLIC_APP_URL}/api`);
    console.log(`Internal API: ${HOST}:${PORT}`);
    console.log("------------------------------------");

    try {
      systemMonitorService.initializeSystemMonitor();
    } catch (error) {
      console.error("[System Monitor] Initialization failed:", error.message);
    }

    await runGrantMaintenanceSafely();
    grantMaintenanceTimer = setInterval(
      () => { void runGrantMaintenanceSafely(); },
      GRANT_MAINTENANCE_INTERVAL
    );

    // Retry invoice emails that could not be delivered during the payment callback.
    await runInvoiceEmailRetrySafely();
    invoiceEmailRetryTimer = setInterval(
      () => { void runInvoiceEmailRetrySafely(); },
      60 * 60 * 1000
    );
    transactionalEmailRetryTimer = setInterval(
      () => { void transactionalEmailService.processOutbox().catch(error => console.error("[Transactional Email] Worker failed:", error.message)); },
      60 * 1000
    );

    console.log("[Channel Limit Grant] Automatic expiration monitoring started.");
    console.log("[Invoice Email] Automatic delivery retry worker started.");
    console.log("[Transactional Email] Outbox retry worker started.");

    // RTMP startup is awaited so startup failures are not silently swallowed.
    await startRTMPServer();

    httpServer.on("error", (error) => {
      console.error("[Backend] HTTP server error:", error);
      void shutdown("HTTP server error", 1);
    });
  } catch (error) {
    console.error("[Backend] Startup failed:", error);

    if (httpServer?.listening) {
      await shutdown("startup failure", 1);
    } else {
      process.exitCode = 1;
    }
  }
};

process.once("SIGINT", () => {
  void shutdown("SIGINT", 0);
});

process.once("SIGTERM", () => {
  void shutdown("SIGTERM", 0);
});

process.on("unhandledRejection", (reason) => {
  console.error("[Backend] Unhandled promise rejection:", reason);
  void shutdown("unhandled promise rejection", 1);
});

startBackend();
