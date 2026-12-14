/* =========================================================
   PAYMENT CONTROLLER - DUITKU
   ========================================================= */

const paymentService = require("../services/paymentService");
const invoiceService = require("../services/invoiceService");

const createCheckout = async (req, res) => {
  try {
    const userId = req.session?.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Authentication required." });
    }
    const payment = await paymentService.createCheckout({ userId });
    return res.status(201).json({
      success: true,
      message: "Checkout Duitku berhasil disiapkan.",
      data: payment,
    });
  } catch (error) {
    console.error("[Duitku Payment] Checkout creation failed:", error.message);
    const statusCode = error.statusCode && error.statusCode < 500 ? 502 : 400;
    return res.status(statusCode).json({
      success: false,
      message: error.message || "Gagal membuat checkout pembayaran.",
    });
  }
};

const getMyBilling = (req, res) => {
  try {
    const userId = req.session?.user?.id;
    if (!userId) return res.status(401).json({ success: false, message: "Authentication required." });
    return res.json({
      success: true,
      data: {
        billing: paymentService.getUserBillingStatus(userId),
        payments: paymentService.getUserPayments(userId),
        gateway: paymentService.getGatewayStatus(),
      },
    });
  } catch (error) {
    console.error("[Duitku Payment] Billing status failed:", error.message);
    return res.status(500).json({ success: false, message: "Gagal mengambil status pembayaran." });
  }
};

const getAdminPayments = (req, res) => {
  try {
    if (req.session?.user?.role !== "admin") {
      return res.status(403).json({ success: false, message: "Administrator access required." });
    }
    const payments = paymentService.getAdminPayments();
    const summary = payments.reduce((acc, payment) => {
      acc.total += 1;
      if (payment.status === "paid") acc.paid += 1;
      else if (payment.status === "pending" || payment.status === "creating") acc.pending += 1;
      else if (payment.status === "failed") acc.failed += 1;
      else if (payment.status === "expired") acc.expired += 1;
      if (payment.status === "paid") acc.revenue += Number(payment.amount || 0);
      return acc;
    }, { total: 0, paid: 0, pending: 0, failed: 0, expired: 0, revenue: 0 });
    return res.json({ success: true, data: { summary, payments } });
  } catch (error) {
    console.error("[Duitku Admin] Failed to load transactions:", error.message);
    return res.status(500).json({ success: false, message: "Gagal mengambil transaksi pembayaran." });
  }
};

const getAdminGatewayStatus = (req, res) => {
  if (req.session?.user?.role !== "admin") {
    return res.status(403).json({ success: false, message: "Administrator access required." });
  }
  return res.json({ success: true, data: paymentService.getGatewayStatus() });
};

const handleDuitkuCallback = async (req, res) => {
  try {
    const result = paymentService.handleCallback(req.body || {});
    if (result?.status === "paid" && result.merchantOrderId) {
      try {
        await invoiceService.sendPaidInvoiceEmail(result.merchantOrderId);
      } catch (emailError) {
        // Callback must still be acknowledged: payment is already verified.
        // Background retry will send the invoice later.
        console.error("[Invoice Email] Initial delivery failed:", emailError.message);
      }
    }
    return res.status(200).type("text/plain").send("SUCCESS");
  } catch (error) {
    console.error("[Duitku Callback] Processing failed:", error.message);
    return res.status(error.statusCode || 500).type("text/plain").send("FAILED");
  }
};

const downloadInvoice = async (req, res) => {
  try {
    const userId = req.session?.user?.id;
    if (!userId) return res.status(401).json({ success: false, message: "Authentication required." });

    const data = invoiceService.getInvoiceData(req.params.referenceId);
    if (req.session.user.role !== "admin" && String(data.payment.userId) !== String(userId)) {
      return res.status(403).json({ success: false, message: "Akses nota ditolak." });
    }

    const generated = await invoiceService.generateInvoicePdf(req.params.referenceId);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${generated.invoiceNumber}.pdf"`);
    res.setHeader("Cache-Control", "private, no-store");
    return res.status(200).send(generated.buffer);
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      success: false,
      message: error.message || "Gagal membuat nota PDF.",
    });
  }
};

module.exports = {
  createCheckout,
  getMyBilling,
  getAdminPayments,
  getAdminGatewayStatus,
  handleDuitkuCallback,
  downloadInvoice,
};
