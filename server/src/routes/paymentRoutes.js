const express = require("express");
const rateLimit = require("express-rate-limit");
const paymentController = require("../controllers/paymentController");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();
const checkoutLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak permintaan checkout. Silakan coba lagi nanti.",
  },
});

router.get("/me", requireAuth, paymentController.getMyBilling);
router.get("/invoice/:referenceId", requireAuth, paymentController.downloadInvoice);
router.get("/admin/transactions", requireAuth, paymentController.getAdminPayments);
router.get("/admin/gateway-status", requireAuth, paymentController.getAdminGatewayStatus);
router.post("/checkout", requireAuth, checkoutLimiter, paymentController.createCheckout);
module.exports = router;
