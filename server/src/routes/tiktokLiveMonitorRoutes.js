const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middleware/authMiddleware");
const controller = require("../controllers/tiktokLiveMonitorController");

router.use(requireAuth);
router.get("/status", controller.status);
router.post("/connect", controller.connect);
router.delete("/disconnect", controller.disconnect);

module.exports = router;
