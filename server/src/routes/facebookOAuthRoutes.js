/* =========================================================
   FACEBOOK OAUTH ROUTES
   ========================================================= */

const express = require("express");

const router = express.Router();

const facebookOAuthController = require(
  "../controllers/facebookOAuthController"
);

const {
  requireAuth,
} = require("../middleware/authMiddleware");

/* =========================================================
   CONNECT FACEBOOK
   ========================================================= */

router.get(
  "/connect",
  requireAuth,
  facebookOAuthController.connectFacebook
);

/* =========================================================
   FACEBOOK OAUTH CALLBACK
   ========================================================= */

router.get(
  "/callback",
  facebookOAuthController.facebookCallback
);

/* =========================================================
   CONNECTION STATUS
   ========================================================= */

router.get(
  "/status",
  requireAuth,
  facebookOAuthController.getFacebookConnectionStatus
);

/* =========================================================
   FACEBOOK PAGES
   ========================================================= */

router.get(
  "/pages",
  requireAuth,
  facebookOAuthController.getFacebookPages
);

/* =========================================================
   DISCONNECT FACEBOOK
   ========================================================= */

router.delete(
  "/disconnect",
  requireAuth,
  facebookOAuthController.disconnectFacebook
);

/* =========================================================
   EXPORT ROUTER
   ========================================================= */

module.exports = router;