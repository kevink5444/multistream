/* =========================================================
   FACEBOOK LIVE ROUTES
   ========================================================= */

const express = require("express");
const router = express.Router();

const facebookLiveController = require("../controllers/facebookLiveController");
const { requireAuth } = require("../middleware/authMiddleware");

router.use(requireAuth);

/* =========================================================
   CREATE FACEBOOK LIVE CONFIGURATION
   POST /api/facebook/live/configuration
   ========================================================= */

router.post(
  "/configuration",
  facebookLiveController.createLiveConfiguration
);

module.exports = router;
