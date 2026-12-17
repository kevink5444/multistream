
/* =========================================================
   MULTISTREAMS EXPRESS APPLICATION
   ========================================================= */

const express = require("express");
const cors = require("cors");
const session = require("express-session");
const FileStoreFactory = require("session-file-store")(session);
const fs = require("fs");
const path = require("path");
const { serverDataDirectory } = require("./utils/dataPaths");

// ROUTES
const sourceRoutes = require("./routes/sourceRoutes");
const channelLimitRequestRoutes = require("./routes/channelLimitRequestRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const authRoutes = require("./routes/authRoutes");
const destinationRoutes = require("./routes/destinationRoutes");
const youtubeOAuthRoutes = require("./routes/youtubeOAuthRoutes");
const youtubeLiveRoutes = require("./routes/youtubeLiveRoutes");
const forwarderRoutes = require("./routes/forwarderRoutes");
const activityLogRoutes = require("./routes/activityLogRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const systemRoutes = require("./routes/systemRoutes");
const facebookOAuthRoutes = require("./routes/facebookOAuthRoutes");
const facebookLiveRoutes = require("./routes/facebookLiveRoutes");
const tiktokLiveMonitorRoutes = require("./routes/tiktokLiveMonitorRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const paymentWebhookRoutes = require("./routes/paymentWebHookRoutes");
const adminUserRoutes = require("./routes/adminUserRoutes");

/* =========================================================
   ENVIRONMENT
   ========================================================= */

const app = express();

const isProduction = process.env.NODE_ENV === "production";

if (isProduction && !process.env.SESSION_SECRET) {
  throw new Error(
    "SESSION_SECRET wajib dikonfigurasi pada production."
  );
}

const frontendUrl = (
  process.env.FRONTEND_URL ||
  process.env.APP_URL ||
  "https://multistreams.id"
).replace(/\/$/, "");

const duitkuPublicOrigin = (process.env.DUITKU_PUBLIC_URL || "").replace(/\/+$/, "");

const allowedOrigins = [
  frontendUrl,
  duitkuPublicOrigin,
  "https://multistreams.id",
  "https://www.multistreams.id",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
].filter(Boolean);

/* =========================================================
   TRUST PROXY
   ========================================================= */

// HTTPS terminates at the VPS reverse proxy.
if (isProduction) {
  app.set("trust proxy", 1);
}

/* =========================================================
   MIDDLEWARE
   ========================================================= */

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without Origin, such as server-to-server.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error(`CORS blocked origin: ${origin}`)
      );
    },
    credentials: true,
  })
);

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

/* =========================================================
   SESSION CONFIGURATION
   ========================================================= */

const sessionDirectory = path.join(serverDataDirectory, "sessions");

// Persist sessions across backend restarts. Keep this directory private
// and writable by the Node.js process on the VPS.
fs.mkdirSync(sessionDirectory, { recursive: true, mode: 0o700 });

const sessionStore = new FileStoreFactory({
  path: sessionDirectory,
  ttl: 24 * 60 * 60,
  reapInterval: 60 * 60,
  retries: 1,
  logFn: () => {},
});

// Expose the configured store for administrator-initiated session revocation.
app.locals.sessionStore = sessionStore;

app.use(
  session({
    name: "multistream.sid",
    store: sessionStore,
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    proxy: isProduction,
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

/* =========================================================
   ROOT ROUTE
   GET /
   ========================================================= */

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "MultiStreams Backend API is running",
    version: "1.0.0",
  });
});

/* =========================================================
   SYSTEM STATUS
   GET /api/status
   ========================================================= */

app.get("/api/status", (req, res) => {
  res.json({
    success: true,
    application: "MultiStreams",
    status: "online",
    backend: "Node.js + Express",
    startedAt: global.multistreamServerStartedAt,
    timestamp: new Date().toISOString(),
  });
});

/* =========================================================
   PAYMENT WEBHOOK ROUTES
   Public provider callback; signature is verified in controller.
   ========================================================= */

app.use("/api/webhooks", paymentWebhookRoutes);

/* =========================================================
   PAYMENT ROUTES
   ========================================================= */

app.use("/api/payments", paymentRoutes);

/* =========================================================
   AUTH ROUTES
   ========================================================= */

app.use("/api/auth", authRoutes);

// Administrator-only user monitoring.
app.use("/api/admin/users", adminUserRoutes);

/* =========================================================
   DESTINATION ROUTES
   ========================================================= */

app.use("/api/destinations", destinationRoutes);

/* =========================================================
   SOURCE ROUTES
   ========================================================= */

app.use("/api/sources", sourceRoutes);

/* =========================================================
   SETTINGS ROUTES
   ========================================================= */

app.use("/api/settings", settingsRoutes);

/* =========================================================
   YOUTUBE OAUTH ROUTES
   ========================================================= */

app.use("/api/oauth", youtubeOAuthRoutes);

/* =========================================================
   YOUTUBE LIVE ROUTES
   ========================================================= */

app.use("/api/youtube/live", youtubeLiveRoutes);

/* =========================================================
   FORWARDER ROUTES
   ========================================================= */

app.use("/api/forwarders", forwarderRoutes);

/* =========================================================
   ACTIVITY LOG ROUTES
   ========================================================= */

app.use("/api/activity-logs", activityLogRoutes);

/* =========================================================
   NOTIFICATION ROUTES
   ========================================================= */

app.use("/api/notifications", notificationRoutes);

/* =========================================================
   SYSTEM ROUTES
   ========================================================= */

app.use("/api/system", systemRoutes);

/* =========================================================
   CHANNEL LIMIT REQUEST ROUTES
   ========================================================= */

app.use(
  "/api/channel-limit-requests",
  channelLimitRequestRoutes
);

/* =========================================================
   FACEBOOK OAUTH ROUTES
   ========================================================= */

app.use(
  "/api/oauth/facebook",
  facebookOAuthRoutes
);

/* =========================================================
   FACEBOOK LIVE ROUTES
   ========================================================= */

app.use(
  "/api/facebook/live",
  facebookLiveRoutes
);

/* =========================================================
   TIKTOK LIVE MONITOR ROUTES
   ========================================================= */

app.use("/api/tiktok/monitor", tiktokLiveMonitorRoutes);

/* =========================================================
   EXPORT APPLICATION
   ========================================================= */

module.exports = app;
