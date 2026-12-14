/* =========================================================
   MULTISTREAMS PDF INVOICE SERVICE
   ========================================================= */
const authService = require("./authService");
const paymentService = require("./paymentService");
const channelLimitGrantService = require("./channelLimitGrantService");
const emailService = require("./emailService");

const formatCurrency = (amount, currency = "IDR") =>
  new Intl.NumberFormat("id-ID", {
    style: "currency", currency, maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatDate = (value) => value
  ? new Date(value).toLocaleString("id-ID", {
      dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta",
    })
  : "-";

const makeInvoiceNumber = (payment) => {
  const date = new Date(payment.paidAt || payment.createdAt || Date.now());
  const ymd = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("");
  const suffix = String(payment.referenceId || payment.merchantOrderId || payment.id)
    .replace(/[^a-zA-Z0-9]/g, "").slice(-10).toUpperCase();
  return `MS-${ymd}-${suffix}`;
};

const getInvoiceData = (merchantOrderId) => {
  const payment = paymentService.getPaymentByOrderId(merchantOrderId);
  if (!payment) {
    const error = new Error("Transaksi tidak ditemukan.");
    error.statusCode = 404;
    throw error;
  }
  if (payment.status !== "paid") {
    const error = new Error("Nota hanya tersedia setelah pembayaran terverifikasi.");
    error.statusCode = 409;
    throw error;
  }

  const user = authService.findUserById(payment.userId);
  const grants = channelLimitGrantService.getUserGrants(payment.userId);
  const paymentId = String(payment.referenceId || payment.merchantOrderId);
  const grant = grants.find((item) =>
    item.subscriptionKey === payment.planId &&
    ((Array.isArray(item.paymentIds) && item.paymentIds.includes(paymentId)) ||
      item.lastPaymentId === paymentId)
  );
  const grantPeriod = grant?.paymentPeriods?.find((item) => item.paymentId === paymentId) || null;
  const periodStart = payment.subscriptionPeriodStart || grantPeriod?.periodStart || null;
  const periodEnd = payment.subscriptionPeriodEnd || grantPeriod?.periodEnd || null;

  return {
    payment,
    user: user ? { id: user.id, name: user.name, email: user.email } : {
      id: payment.userId, name: "Pelanggan", email: "",
    },
    grant,
    periodStart,
    periodEnd,
    invoiceNumber: makeInvoiceNumber(payment),
  };
};

const pdfText = (value) => {
  const normalized = String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, "?");
  return normalized.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
};

const buildPdf = (lines) => {
  const commands = [];
  const text = (value, x, y, size = 10, bold = false) => {
    commands.push(`BT /${bold ? "F2" : "F1"} ${size} Tf ${x} ${y} Td (${pdfText(value)}) Tj ET`);
  };
  const line = (x1, y1, x2, y2) => commands.push(`${x1} ${y1} m ${x2} ${y2} l S`);
  const rect = (x, y, width, height, gray = 0.95) => {
    commands.push(`${gray} g ${x} ${y} ${width} ${height} re f 0 g`);
  };

  text("MULTISTREAMS", 52, 785, 22, true);
  text("BUKTI PEMBAYARAN / INVOICE", 52, 763, 10, true);
  text("LUNAS", 475, 780, 15, true);
  line(52, 748, 543, 748);

  text("NOMOR NOTA", 52, 720, 9, true);
  text(lines.invoiceNumber, 52, 703, 11);
  text("TANGGAL PEMBAYARAN", 310, 720, 9, true);
  text(lines.paidAt, 310, 703, 10);

  text("DITERBITKAN KEPADA", 52, 660, 9, true);
  text(lines.customerName, 52, 642, 12, true);
  text(lines.customerEmail, 52, 625, 10);

  rect(52, 570, 491, 28);
  text("DESKRIPSI", 64, 580, 9, true);
  text("JUMLAH", 425, 580, 9, true);
  text(lines.planName, 64, 545, 11, true);
  text(`${lines.durationDays} hari layanan berlangganan`, 64, 527, 9);
  text(lines.amount, 410, 545, 10, true);
  line(52, 505, 543, 505);

  text("TOTAL DIBAYARKAN", 310, 475, 10, true);
  text(lines.amount, 360, 448, 16, true);

  text("DETAIL TRANSAKSI", 52, 395, 9, true);
  text(`Nomor pesanan: ${lines.orderId}`, 52, 376, 9);
  text(`Metode pembayaran: ${lines.paymentMethod}`, 52, 360, 9);
  text(`Referensi penyedia: ${lines.providerReference}`, 52, 344, 9);

  if (lines.periodStart || lines.expiresAt) {
    text("PERIODE LANGGANAN", 52, 310, 9, true);
    text(`Mulai: ${lines.periodStart || "Belum tercatat"}`, 52, 293, 10);
    text(`Berakhir: ${lines.expiresAt || "Belum tercatat"}`, 52, 276, 10);
  }

  line(52, 70, 543, 70);
  text("Terima kasih telah berlangganan MultiStreams.", 170, 52, 8);
  text("Dokumen ini diterbitkan secara elektronik.", 180, 39, 8);

  const stream = commands.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    `<< /Length ${Buffer.byteLength(stream, "ascii")} >>\nstream\n${stream}\nendstream`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf, "ascii"));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(pdf, "ascii");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, "ascii");
};

const generateInvoicePdf = async (merchantOrderId) => {
  const data = getInvoiceData(merchantOrderId);
  const { payment, user, periodStart, periodEnd, invoiceNumber } = data;
  const buffer = buildPdf({
    invoiceNumber,
    paidAt: formatDate(payment.paidAt),
    customerName: user.name || "Pelanggan",
    customerEmail: user.email || "-",
    planName: payment.planName || "Langganan MultiStreams",
    durationDays: payment.durationDays || 30,
    amount: formatCurrency(payment.amount, payment.currency),
    orderId: payment.referenceId || payment.merchantOrderId,
    paymentMethod: payment.paymentMethod || "Duitku",
    providerReference: payment.providerReference || "-",
    periodStart: periodStart ? formatDate(periodStart) : null,
    expiresAt: periodEnd ? formatDate(periodEnd) : null,
  });
  return { buffer, ...data };
};

const invoiceEmailInFlight = new Map();
const sendPaidInvoiceEmail = async (merchantOrderId) => {
  const key = String(merchantOrderId);
  if (invoiceEmailInFlight.has(key)) return invoiceEmailInFlight.get(key);
  const task = (async () => {
  const data = getInvoiceData(key);
  if (data.payment.invoiceEmailSentAt) return { alreadySent: true };

  const generated = await generateInvoicePdf(key);
  if (!generated.user.email) throw new Error("Email pelanggan tidak tersedia.");
  await emailService.sendPaymentInvoiceEmail({
    email: generated.user.email,
    name: generated.user.name,
    invoiceNumber: generated.invoiceNumber,
    amount: generated.payment.amount,
    currency: generated.payment.currency,
    pdfBuffer: generated.buffer,
  });
  paymentService.markInvoiceEmailSent(key);
  return { sent: true, invoiceNumber: generated.invoiceNumber };
  })();
  invoiceEmailInFlight.set(key, task);
  try { return await task; }
  finally { invoiceEmailInFlight.delete(key); }
};

const processPendingInvoiceEmails = async () => {
  const pending = paymentService.getPaidPaymentsWithoutInvoiceEmail();
  for (const payment of pending) {
    try {
      await sendPaidInvoiceEmail(payment.referenceId || payment.merchantOrderId);
    } catch (error) {
      console.error("[Invoice Email] Retry failed:", payment.referenceId, error.message);
    }
  }
};

module.exports = {
  generateInvoicePdf,
  sendPaidInvoiceEmail,
  processPendingInvoiceEmails,
  getInvoiceData,
};
