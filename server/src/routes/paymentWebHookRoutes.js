const express = require("express");
const paymentController = require("../controllers/paymentController");

const router = express.Router();
// Duitku sends application/x-www-form-urlencoded; express.urlencoded is
// registered globally before this router in app.js.
router.post("/duitku/callback", paymentController.handleDuitkuCallback);
module.exports = router;
