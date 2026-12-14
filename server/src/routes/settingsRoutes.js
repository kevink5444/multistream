/* =========================================================
   SETTINGS ROUTES
   ========================================================= */

const express = require("express");
const router = express.Router();

const settingsController = require("../controllers/settingsController");
const { requireAuth } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/adminMiddleware");

/* =========================================================
   AUTHENTICATION
   ========================================================= */

// Semua pengguna yang login boleh membaca konfigurasi.
router.use(requireAuth);

/* =========================================================
   GET SETTINGS
   GET /api/settings
   ========================================================= */

router.get("/", settingsController.getSettings);

/* =========================================================
   UPDATE SETTINGS
   PUT /api/settings
   ========================================================= */

router.put("/", requireAdmin, settingsController.updateSettings);

/* =========================================================
   RESET SETTINGS
   POST /api/settings/reset
   ========================================================= */

router.post("/reset", requireAdmin, settingsController.resetSettings);

/* =========================================================
   EXPORT ROUTER
   ========================================================= */

module.exports = router;