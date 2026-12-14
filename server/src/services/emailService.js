
/* =========================================================
   EMAIL SERVICE
   ========================================================= */

const nodemailer = require("nodemailer");

/* =========================================================
   SMTP CONFIGURATION
   ========================================================= */

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),

  secure: process.env.SMTP_SECURE === "true",

  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/* =========================================================
   HTML ESCAPE
   ========================================================= */

const escapeHtml = (value = "") => {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

/* =========================================================
   SEND PASSWORD RESET EMAIL
   ========================================================= */

const sendPasswordResetEmail = async ({
  email,
  name,
  resetUrl,
}) => {
  try {
    /* =========================================
       VALIDATION
       ========================================= */

    if (!email || !resetUrl) {
      throw new Error(
        "Email and reset URL are required."
      );
    }

    if (
      !process.env.SMTP_HOST ||
      !process.env.SMTP_USER ||
      !process.env.SMTP_PASS
    ) {
      throw new Error(
        "SMTP configuration is incomplete."
      );
    }

    /* =========================================
       SANITIZE DATA
       ========================================= */

    const safeName = escapeHtml(name || "User");

    /* =========================================
       SEND EMAIL
       ========================================= */

    const mailOptions = {
      from:
        process.env.SMTP_FROM ||
        process.env.SMTP_USER,

      to: email,

      subject: "Reset Your MultiStreams Password",

      text: `
Hello ${name || "User"},

We received a request to reset your MultiStreams password.

Please use the following link to reset your password:

${resetUrl}

This link expires in 30 minutes.

If you did not request a password reset, you can safely ignore this email.

Regards,
MultiStreams Team
      `,

      html: `
        <div style="
          font-family: Arial, sans-serif;
          background: #09090f;
          color: #ffffff;
          padding: 32px;
        ">
          <div style="
            max-width: 480px;
            margin: auto;
            background: #11111b;
            border: 1px solid #272733;
            border-radius: 16px;
            padding: 32px;
          ">

            <h1 style="
              text-align: center;
              color: #ffffff;
              margin-bottom: 24px;
            ">
              MultiStreams
            </h1>

            <h2 style="
              color: #ffffff;
            ">
              Reset Your Password
            </h2>

            <p style="
              color: #a1a1aa;
              line-height: 1.7;
            ">
              Hello ${safeName},
            </p>

            <p style="
              color: #a1a1aa;
              line-height: 1.7;
            ">
              We received a request to reset your
              MultiStreams account password.
            </p>

            <div style="
              text-align: center;
              margin: 32px 0;
            ">
              <a
                href="${resetUrl}"
                style="
                  display: inline-block;
                  background: #4f46e5;
                  color: #ffffff;
                  text-decoration: none;
                  padding: 14px 28px;
                  border-radius: 8px;
                  font-weight: bold;
                "
              >
                Reset Password
              </a>
            </div>

            <p style="
              color: #a1a1aa;
              line-height: 1.7;
            ">
              This link will expire in 30 minutes.
            </p>

            <p style="
              color: #a1a1aa;
              line-height: 1.7;
            ">
              If you did not request this reset,
              you can safely ignore this email.
            </p>

            <hr style="
              border: none;
              border-top: 1px solid #272733;
              margin: 24px 0;
            " />

            <p style="
              color: #71717a;
              font-size: 12px;
              text-align: center;
            ">
              MultiStreams Password Security
            </p>

          </div>
        </div>
      `,
    };

    const info = await transporter.sendMail(
      mailOptions
    );

    console.log(
      "Password reset email sent:",
      info.messageId
    );

    return info;
  } catch (error) {
    console.error(
      "Email Service Error:",
      error.message
    );

    throw error;
  }
};



/* =========================================================
   SUBSCRIPTION REMINDER EMAIL (H-14)
   ========================================================= */
const sendSubscriptionReminderEmail = async ({
  email,
  name,
  planName,
  expiresAt,
  remainingDays = 14,
}) => {
  if (!email || !expiresAt) {
    throw new Error("Email and subscription expiry date are required.");
  }
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error("SMTP configuration is incomplete.");
  }

  const safeName = escapeHtml(name || "Pelanggan");
  const safePlan = escapeHtml(planName || "MultiStreams Premium");
  const expiryText = new Date(expiresAt).toLocaleDateString("id-ID", {
    day: "2-digit", month: "long", year: "numeric", timeZone: "Asia/Jakarta",
  });
  const billingUrl = `${(process.env.FRONTEND_URL || process.env.APP_URL || "https://multistreams.id").replace(/\/+$/, "")}/billing`;

  return transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: email,
    subject: `Pengingat: Langganan MultiStreams berakhir ${remainingDays} hari lagi`,
    text: `Halo ${name || "Pelanggan"},\n\nMasa aktif ${planName || "MultiStreams Premium"} akan berakhir pada ${expiryText} (sekitar ${remainingDays} hari lagi).\nSilakan buka ${billingUrl} untuk memperpanjang langganan.\n\nTerima kasih,\nMultiStreams Team`,
    html: `
      <div style="font-family:Arial,sans-serif;background:#f4f4f5;padding:28px;color:#18181b">
        <div style="max-width:560px;margin:auto;background:#fff;border:1px solid #e4e4e7;border-radius:14px;padding:28px">
          <h1 style="margin:0 0 22px;color:#18181b">MultiStreams</h1>
          <h2 style="margin:0 0 16px">Pengingat Masa Aktif Langganan</h2>
          <p>Halo ${safeName},</p>
          <p>Masa aktif langganan <strong>${safePlan}</strong> akan berakhir dalam <strong>${remainingDays} hari</strong>.</p>
          <p>Tanggal berakhir: <strong>${escapeHtml(expiryText)}</strong></p>
          <p>Agar layanan tetap dapat digunakan tanpa gangguan, silakan lakukan perpanjangan sebelum tanggal berakhir.</p>
          <p style="margin:26px 0">
            <a href="${escapeHtml(billingUrl)}" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold">Kelola Langganan</a>
          </p>
          <p style="color:#71717a;font-size:12px">Email ini dikirim otomatis oleh sistem MultiStreams.</p>
        </div>
      </div>`,
  });
};

/* =========================================================
   PAID INVOICE EMAIL
   ========================================================= */
const sendPaymentInvoiceEmail = async ({
  email,
  name,
  invoiceNumber,
  amount,
  currency = "IDR",
  pdfBuffer,
}) => {
  if (!email || !invoiceNumber || !Buffer.isBuffer(pdfBuffer)) {
    throw new Error("Email, invoice number, and PDF attachment are required.");
  }
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error("SMTP configuration is incomplete.");
  }

  const amountText = new Intl.NumberFormat("id-ID", {
    style: "currency", currency, maximumFractionDigits: 0,
  }).format(Number(amount || 0));

  return transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: email,
    subject: `Nota pembayaran MultiStreams ${invoiceNumber}`,
    text: `Halo ${name || "Pelanggan"},\n\nPembayaran langganan MultiStreams telah berhasil diterima.\nNomor nota: ${invoiceNumber}\nTotal: ${amountText}\n\nNota PDF terlampir pada email ini.\n\nTerima kasih telah menggunakan MultiStreams.`,
    html: `
      <div style="font-family:Arial,sans-serif;background:#f4f4f5;padding:28px;color:#18181b">
        <div style="max-width:560px;margin:auto;background:#fff;border:1px solid #e4e4e7;border-radius:14px;padding:28px">
          <h1>MultiStreams</h1>
          <h2>Pembayaran berhasil</h2>
          <p>Halo ${escapeHtml(name || "Pelanggan")}, pembayaran langganan kamu telah kami terima.</p>
          <p>Nomor nota: <strong>${escapeHtml(invoiceNumber)}</strong><br/>Total: <strong>${escapeHtml(amountText)}</strong></p>
          <p>Nota pembayaran dalam format PDF terlampir pada email ini.</p>
          <p>Terima kasih telah menggunakan MultiStreams.</p>
        </div>
      </div>`,
    attachments: [{
      filename: `${invoiceNumber}.pdf`,
      content: pdfBuffer,
      contentType: "application/pdf",
    }],
  });
};


/* =========================================================
   EMAIL CHANGE VERIFICATION
   ========================================================= */
const sendEmailChangeVerification = async ({ email, name, verificationUrl }) => {
  if (!email || !verificationUrl) throw new Error('Email and verification URL are required.');
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) throw new Error('SMTP configuration is incomplete.');
  const safeName = escapeHtml(name || 'User');
  const safeUrl = escapeHtml(verificationUrl);
  return transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: email,
    subject: 'Verify your new MultiStream email address',
    text: `Hello ${name || 'User'},\n\nConfirm your new MultiStream email address using this link:\n${verificationUrl}\n\nThis link expires in 30 minutes. If you did not request this change, you can ignore this email.`,
    html: `<div style="font-family:Arial,sans-serif;background:#09090f;color:#fff;padding:32px"><div style="max-width:520px;margin:auto;background:#11111b;border:1px solid #272733;border-radius:16px;padding:32px"><h1>MultiStream</h1><h2>Verify your new email</h2><p>Hello ${safeName},</p><p>Click below to confirm this email address for your MultiStream account.</p><p><a href="${safeUrl}" style="display:inline-block;background:#635bff;color:#fff;text-decoration:none;padding:13px 20px;border-radius:9px">Verify Email Address</a></p><p style="color:#a1a1aa">This link expires in 30 minutes. Your current email remains unchanged until verification succeeds.</p><p style="color:#71717a;font-size:12px">If you did not request this change, you can ignore this message.</p></div></div>`,
  });
};

/* =========================================================
   EXPORT
   ========================================================= */

module.exports = {
  sendPasswordResetEmail,
  sendEmailChangeVerification,
  sendSubscriptionReminderEmail,
  sendPaymentInvoiceEmail,
};
