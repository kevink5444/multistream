/* =========================================================
   MULTISTREAMS DUITKU PAYMENT SERVICE
   ========================================================= */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const authService = require("./authService");
const channelLimitGrantService = require("./channelLimitGrantService");
const { appDataPath } = require("../utils/dataPaths");
const transactionalEmailService = require("./transactionalEmailService");

const DATA_FILE = appDataPath("payments_json");
const PLAN = Object.freeze({
  id: "premium_3_channels",
  name: "MultiStreams Premium - 3 Additional Channels",
  amount: 200000,
  currency: "IDR",
  additionalChannels: 3,
  durationDays: 30,
});
const DEFAULT_EXPIRY_MINUTES = 60;
const CREATING_TIMEOUT_MS = 2 * 60 * 1000;

const enqueueTransactionEmail = (payload) => {
  try { return transactionalEmailService.enqueue(payload); }
  catch (error) { console.error("[Transactional Email] Failed to enqueue event:", error.message); return false; }
};

const ensureFile = () => {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, "[]", { encoding: "utf8", mode: 0o600 });
  }
};

const readPayments = () => {
  ensureFile();
  const rows = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  if (!Array.isArray(rows)) throw new Error("Invalid payment data.");
  return rows;
};

const savePayments = (rows) => {
  ensureFile();
  const temp = `${DATA_FILE}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  try {
    fs.writeFileSync(temp, JSON.stringify(rows, null, 2), {
      encoding: "utf8",
      mode: 0o600,
    });
    fs.renameSync(temp, DATA_FILE);
  } catch (error) {
    if (fs.existsSync(temp)) fs.unlinkSync(temp);
    throw error;
  }
};

const normalizeBaseUrl = (value, label) => {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${label} belum dikonfigurasi.`);
  }
  const normalized = value.trim().replace(/\/+$/, "");
  let parsed;
  try {
    parsed = new URL(normalized);
  } catch {
    throw new Error(`${label} bukan URL yang valid.`);
  }
  if (parsed.protocol !== "https:") {
    throw new Error(`${label} wajib menggunakan HTTPS publik.`);
  }
  return normalized;
};

const getDuitkuCredentials = () => {
  const merchantCode = process.env.DUITKU_MERCHANT_CODE?.trim();
  const apiKey = process.env.DUITKU_API_KEY?.trim();
  const environment = (process.env.DUITKU_ENV || "sandbox").trim().toLowerCase();
  if (!merchantCode) throw new Error("DUITKU_MERCHANT_CODE belum dikonfigurasi.");
  if (!apiKey) throw new Error("DUITKU_API_KEY belum dikonfigurasi.");
  if (!["sandbox", "production"].includes(environment)) {
    throw new Error("DUITKU_ENV harus bernilai sandbox atau production.");
  }

  const defaultApiBaseUrl = environment === "production"
    ? "https://api-prod.duitku.com"
    : "https://api-sandbox.duitku.com";
  const apiBaseUrl = (process.env.DUITKU_API_BASE_URL || defaultApiBaseUrl)
    .trim()
    .replace(/\/+$/, "");
  if (!apiBaseUrl.startsWith("https://")) {
    throw new Error("DUITKU_API_BASE_URL wajib menggunakan HTTPS.");
  }
  const signatureVersion = (process.env.DUITKU_SIGNATURE_VERSION || "2").trim();
  if (signatureVersion !== "2") {
    throw new Error("Integrasi saat ini dikunci ke signature Duitku V2. Atur DUITKU_SIGNATURE_VERSION=2.");
  }
  return { merchantCode, apiKey, environment, apiBaseUrl, signatureVersion };
};

const getDuitkuConfig = () => {
  const credentials = getDuitkuCredentials();
  const publicBaseUrl = normalizeBaseUrl(
    process.env.DUITKU_PUBLIC_URL || process.env.APP_URL || process.env.FRONTEND_URL,
    "DUITKU_PUBLIC_URL"
  );
  const callbackUrl = normalizeBaseUrl(
    process.env.DUITKU_CALLBACK_URL || `${publicBaseUrl}/api/webhooks/duitku/callback`,
    "DUITKU_CALLBACK_URL"
  );
  const returnUrl = normalizeBaseUrl(
    process.env.DUITKU_RETURN_URL || `${publicBaseUrl}/billing`,
    "DUITKU_RETURN_URL"
  );
  const expiryMinutes = Number(process.env.DUITKU_EXPIRY_MINUTES || DEFAULT_EXPIRY_MINUTES);
  if (![5, 10, 60].includes(expiryMinutes)) {
    throw new Error("DUITKU_EXPIRY_MINUTES hanya boleh 5, 10, atau 60 menit.");
  }
  return { ...credentials, callbackUrl, returnUrl, expiryMinutes };
};

const hmacSha256 = (value, secret) => crypto
  .createHmac("sha256", secret)
  .update(value, "utf8")
  .digest("hex");

const safeEqualHex = (provided, expected) => {
  if (typeof provided !== "string" || typeof expected !== "string") return false;
  if (!/^[a-f0-9]{64}$/i.test(provided) || !/^[a-f0-9]{64}$/i.test(expected)) return false;
  const actualBuffer = Buffer.from(provided.toLowerCase(), "hex");
  const expectedBuffer = Buffer.from(expected.toLowerCase(), "hex");
  return actualBuffer.length === expectedBuffer.length && crypto.timingSafeEqual(actualBuffer, expectedBuffer);
};

const safePayment = (payment) => ({
  id: payment.id,
  referenceId: payment.merchantOrderId,
  providerReference: payment.providerReference || null,
  planId: payment.planId,
  planName: payment.planName,
  amount: payment.amount,
  currency: payment.currency,
  status: payment.status,
  checkoutUrl: payment.checkoutUrl || null,
  paymentMethod: payment.paymentMethod || null,
  providerPaymentId: payment.providerPaymentId || null,
  expiresAt: payment.expiresAt || null,
  paidAt: payment.paidAt || null,
  createdAt: payment.createdAt,
  updatedAt: payment.updatedAt,
});

const markExpiredPayments = (payments, nowMs = Date.now()) => {
  let changed = false;
  const updated = payments.map((payment) => {
    if (
      payment.status === "pending" &&
      payment.expiresAt &&
      new Date(payment.expiresAt).getTime() <= nowMs
    ) {
      changed = true;
      const expired = { ...payment, status: "expired", updatedAt: new Date(nowMs).toISOString() };
      const user = authService.findUserById(payment.userId);
      if (user?.email) enqueueTransactionEmail({ eventId: `${payment.merchantOrderId}:expired`, event: "payment_expired", payment: expired, user });
      return expired;
    }
    if (
      payment.status === "creating" &&
      nowMs - new Date(payment.createdAt).getTime() > CREATING_TIMEOUT_MS
    ) {
      changed = true;
      return {
        ...payment,
        status: "failed",
        failureReason: "Checkout creation timed out. Reconcile with Duitku before retrying if the provider may have accepted the request.",
        updatedAt: new Date(nowMs).toISOString(),
      };
    }
    return payment;
  });
  return { payments: updated, changed };
};

const createCheckout = async ({ userId }) => {
  const user = authService.findUserById(userId);
  if (!user || user.role === "admin") {
    throw new Error("A valid non-admin account is required.");
  }
  if (!user.email) throw new Error("Email akun diperlukan untuk membuat pembayaran Duitku.");

  const limitDetails = channelLimitGrantService.getUserChannelLimitDetails(userId);
  const currentPaidGrant = limitDetails.grants.find((grant) =>
    ["duitku", "xendit"].includes(grant.billingProvider) &&
    grant.subscriptionKey === PLAN.id &&
    grant.status !== "revoked"
  );
  const currentPaidChannels = currentPaidGrant && channelLimitGrantService.isGrantActive(currentPaidGrant)
    ? Number(currentPaidGrant.additionalChannels || 0)
    : 0;
  if (limitDetails.effectiveLimit - currentPaidChannels + PLAN.additionalChannels > 100) {
    throw new Error("Paket Premium tidak dapat dibeli karena batas maksimal 100 channel akan terlampaui.");
  }

  const config = getDuitkuConfig();
  const nowMs = Date.now();
  const expiryResult = markExpiredPayments(readPayments(), nowMs);
  if (expiryResult.changed) savePayments(expiryResult.payments);
  const existingPayments = expiryResult.payments;

  const reusable = existingPayments.find((item) =>
    String(item.userId) === String(userId) &&
    item.planId === PLAN.id &&
    item.status === "pending" &&
    item.checkoutUrl &&
    (!item.expiresAt || new Date(item.expiresAt).getTime() > nowMs)
  );
  if (reusable) return safePayment(reusable);

  const creating = existingPayments.find((item) =>
    String(item.userId) === String(userId) &&
    item.planId === PLAN.id &&
    item.status === "creating"
  );
  if (creating) {
    throw new Error("Checkout sedang disiapkan. Silakan tunggu sebentar lalu coba lagi.");
  }

  const merchantOrderId = `MS-${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
  const now = new Date();
  const payment = {
    id: `payment_${crypto.randomBytes(10).toString("hex")}`,
    userId: String(user.id),
    merchantOrderId,
    providerReference: null,
    planId: PLAN.id,
    planName: PLAN.name,
    amount: PLAN.amount,
    currency: PLAN.currency,
    additionalChannels: PLAN.additionalChannels,
    durationDays: PLAN.durationDays,
    provider: "duitku",
    status: "creating",
    checkoutUrl: null,
    paymentMethod: null,
    expiresAt: new Date(now.getTime() + config.expiryMinutes * 60 * 1000).toISOString(),
    paidAt: null,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };

  const payments = readPayments();
  payments.push(payment);
  savePayments(payments);

  try {
    const timestamp = String(Date.now());
    const fullName = String(user.name || "MultiStreams User").trim();
    const nameParts = fullName.split(/\s+/).filter(Boolean);
    const firstName = (nameParts.shift() || "MultiStreams").slice(0, 50);
    const lastName = nameParts.join(" ").slice(0, 50);
    const customerName = fullName.slice(0, 20) || "MultiStreams User";
    const requestBody = {
      paymentAmount: PLAN.amount,
      merchantOrderId,
      productDetails: `${PLAN.name} - 30 hari`,
      email: String(user.email).trim(),
      merchantUserInfo: String(user.id),
      customerVaName: customerName,
      customerDetail: {
        firstName,
        lastName,
        email: String(user.email).trim(),
        merchantCustomerId: String(user.id).slice(0, 100),
      },
      itemDetails: [{
        name: "MultiStreams Premium 30 Hari",
        price: PLAN.amount,
        quantity: 1,
      }],
      callbackUrl: config.callbackUrl,
      returnUrl: `${config.returnUrl}${config.returnUrl.includes("?") ? "&" : "?"}payment=return&order=${encodeURIComponent(merchantOrderId)}`,
      expiryPeriod: config.expiryMinutes,
      // paymentMethod intentionally omitted: Duitku shows the payment
      // methods enabled for this merchant project.
    };

    const requestBodyString = JSON.stringify(requestBody);
    const requestBodyHash = crypto.createHash("sha256")
      .update(requestBodyString, "utf8")
      .digest("hex");
    const requestSignature = hmacSha256(
      config.merchantCode + timestamp + requestBodyHash,
      config.apiKey
    );

    const response = await fetch(`${config.apiBaseUrl}/api/merchant/createInvoice`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "x-duitku-merchantcode": config.merchantCode,
        "x-duitku-timestamp": timestamp,
        "x-duitku-signature": requestSignature,
        "x-duitku-signature-version": config.signatureVersion,
      },
      body: requestBodyString,
      signal: AbortSignal.timeout(20000),
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(result.statusMessage || result.message || `Duitku Create Invoice gagal (HTTP ${response.status}).`);
      error.statusCode = response.status;
      throw error;
    }
    if (
      String(result.statusCode) !== "00" ||
      !result.reference ||
      typeof result.paymentUrl !== "string" ||
      !result.paymentUrl.startsWith("https://")
    ) {
      throw new Error("Respons Create Invoice Duitku tidak valid atau tidak menyediakan payment URL HTTPS.");
    }

    const latest = readPayments();
    const index = latest.findIndex((item) => item.merchantOrderId === merchantOrderId);
    if (index < 0) throw new Error("Payment record disappeared.");
    latest[index] = {
      ...latest[index],
      status: "pending",
      providerReference: String(result.reference),
      checkoutUrl: result.paymentUrl,
      providerStatusCode: String(result.statusCode),
      providerStatusMessage: String(result.statusMessage || ""),
      updatedAt: new Date().toISOString(),
    };
    savePayments(latest);
    enqueueTransactionEmail({ eventId: `${merchantOrderId}:created`, event: "order_created", payment: latest[index], user });
    return safePayment(latest[index]);
  } catch (error) {
    const latest = readPayments();
    const index = latest.findIndex((item) => item.merchantOrderId === merchantOrderId);
    if (index >= 0) {
      latest[index] = {
        ...latest[index],
        status: "failed",
        failureReason: error.message,
        updatedAt: new Date().toISOString(),
      };
      savePayments(latest);
      enqueueTransactionEmail({ eventId: `${merchantOrderId}:failed`, event: "payment_failed", payment: latest[index], user });
    }
    throw error;
  }
};


const getPaymentByOrderId = (merchantOrderId) => {
  if (!merchantOrderId) return null;
  const payment = readPayments().find(
    (item) => item.merchantOrderId === String(merchantOrderId)
  );
  return payment ? { ...payment } : null;
};

const markInvoiceEmailSent = (merchantOrderId) => {
  const payments = readPayments();
  const index = payments.findIndex(
    (item) => item.merchantOrderId === String(merchantOrderId)
  );
  if (index < 0) throw new Error("Payment record not found.");
  if (payments[index].status !== "paid") {
    throw new Error("Invoice email can only be marked for paid transactions.");
  }
  payments[index] = {
    ...payments[index],
    invoiceEmailSentAt: payments[index].invoiceEmailSentAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  savePayments(payments);
  return true;
};

const getPaidPaymentsWithoutInvoiceEmail = () =>
  readPayments().filter((item) =>
    item.status === "paid" && !item.invoiceEmailSentAt
  );

const getUserPayments = (userId) => {
  const result = markExpiredPayments(readPayments());
  if (result.changed) savePayments(result.payments);
  return result.payments
    .filter((payment) => String(payment.userId) === String(userId))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(safePayment);
};

const getUserBillingStatus = (userId) => {
  const details = channelLimitGrantService.getUserChannelLimitDetails(userId);
  const paidGrant = details.grants.find((grant) =>
    ["duitku", "xendit"].includes(grant.billingProvider) &&
    grant.subscriptionKey === PLAN.id
  ) || null;

  return {
    plan: PLAN,
    baseLimit: details.baseLimit,
    additionalChannels: details.additionalChannels,
    effectiveLimit: details.effectiveLimit,
    paidSubscription: paidGrant ? {
      status: channelLimitGrantService.isGrantActive(paidGrant) ? "active" : "expired",
      expiresAt: paidGrant.expiresAt,
      lastPaidAt: paidGrant.lastPaidAt || paidGrant.approvedAt,
    } : null,
  };
};

const getAdminPayments = () => {
  const result = markExpiredPayments(readPayments());
  if (result.changed) savePayments(result.payments);

  return result.payments
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((payment) => {
      const user = authService.findUserById(payment.userId);
      return {
        ...safePayment(payment),
        failureReason: payment.failureReason || null,
        user: user ? {
          id: user.id,
          name: user.name || "",
          email: user.email || "",
          role: user.role || "user",
        } : (payment.customerSnapshot ? {
          id: payment.userId,
          name: payment.customerSnapshot.name || "",
          email: payment.customerSnapshot.email || "",
          role: payment.customerSnapshot.role || "user",
          deleted: true,
        } : null),
      };
    });
};

const isHttpsUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) return false;
  try { return new URL(value.trim()).protocol === "https:"; }
  catch { return false; }
};

const getGatewayStatus = () => {
  const environment = (process.env.DUITKU_ENV || "sandbox").trim().toLowerCase();
  const merchantCode = Boolean(process.env.DUITKU_MERCHANT_CODE?.trim());
  const apiKey = Boolean(process.env.DUITKU_API_KEY?.trim());
  const publicUrlValue = process.env.DUITKU_PUBLIC_URL || process.env.APP_URL || process.env.FRONTEND_URL;
  const publicUrl = isHttpsUrl(publicUrlValue);
  const callbackUrlValue = process.env.DUITKU_CALLBACK_URL || (publicUrl ? `${String(publicUrlValue).replace(/\/+$/, "")}/api/webhooks/duitku/callback` : "");
  const returnUrlValue = process.env.DUITKU_RETURN_URL || (publicUrl ? `${String(publicUrlValue).replace(/\/+$/, "")}/billing` : "");
  const callbackUrl = isHttpsUrl(callbackUrlValue);
  const returnUrl = isHttpsUrl(returnUrlValue);
  const signatureVersion = (process.env.DUITKU_SIGNATURE_VERSION || "2").trim();
  const configured = merchantCode && apiKey && publicUrl && callbackUrl && returnUrl && ["sandbox", "production"].includes(environment) && signatureVersion === "2";

  return {
    provider: "Duitku",
    environment: ["sandbox", "production"].includes(environment) ? environment : "invalid",
    configured,
    credentials: {
      merchantCodeConfigured: merchantCode,
      apiKeyConfigured: apiKey,
      publicUrlConfigured: publicUrl,
      callbackUrlConfigured: callbackUrl,
      returnUrlConfigured: returnUrl,
      signatureVersion,
    },
    callbackPath: "/api/webhooks/duitku/callback",
    checkoutPath: "/api/payments/checkout",
    note: "Kredensial rahasia hanya dikelola melalui environment server dan tidak pernah dikirim ke browser.",
  };
};

const verifyCallbackSignature = (payload) => {
  const config = getDuitkuCredentials();
  const {
    merchantCode,
    amount,
    merchantOrderId,
    reference,
    paymentCode,
    resultCode,
    publisherOrderId,
    signature,
  } = payload || {};
  if (
    typeof merchantCode !== "string" ||
    typeof amount !== "string" ||
    typeof merchantOrderId !== "string" ||
    typeof reference !== "string" ||
    typeof paymentCode !== "string" ||
    typeof resultCode !== "string" ||
    typeof signature !== "string" ||
    (publisherOrderId !== undefined && typeof publisherOrderId !== "string")
  ) return false;
  if (merchantCode !== config.merchantCode) return false;

  // V2 binds the callback signature to the exact raw amount and the
  // provider transaction identifiers/status, preventing resultCode edits.
  const stringToSign =
    merchantCode + amount + merchantOrderId + reference + paymentCode + resultCode + (publisherOrderId || "");
  const expected = hmacSha256(stringToSign, config.apiKey);
  return safeEqualHex(signature, expected);
};

const handleCallback = (payload) => {
  if (!verifyCallbackSignature(payload)) {
    const error = new Error("Invalid Duitku callback signature or merchant code.");
    error.statusCode = 401;
    throw error;
  }

  const merchantOrderId = String(payload.merchantOrderId);
  const payments = readPayments();
  const index = payments.findIndex((item) => item.merchantOrderId === merchantOrderId);
  if (index < 0) {
    const error = new Error("Duitku payment reference was not found.");
    error.statusCode = 404;
    throw error;
  }

  const payment = payments[index];
  if (
    typeof payload.reference !== "string" || !payload.reference.trim() ||
    typeof payload.paymentCode !== "string" || !payload.paymentCode.trim() ||
    typeof payload.resultCode !== "string" || !payload.resultCode.trim()
  ) {
    const error = new Error("Duitku callback transaction details are incomplete.");
    error.statusCode = 400;
    throw error;
  }
  if (String(payload.amount) !== String(payment.amount)) {
    const error = new Error("Duitku callback amount does not match the stored invoice.");
    error.statusCode = 400;
    throw error;
  }
  if (payload.reference && payment.providerReference && String(payload.reference) !== String(payment.providerReference)) {
    const error = new Error("Duitku callback reference does not match the stored invoice.");
    error.statusCode = 400;
    throw error;
  }
  if (payment.provider !== "duitku") {
    const error = new Error("Payment provider mismatch.");
    error.statusCode = 400;
    throw error;
  }

  if (payment.status === "paid") {
    return { alreadyProcessed: true, status: "paid", merchantOrderId };
  }

  const resultCode = String(payload.resultCode || "");
  const now = new Date().toISOString();
  if (resultCode === "01") {
    payments[index] = {
      ...payment,
      status: "failed",
      paymentMethod: payload.paymentCode || payment.paymentMethod || null,
      providerReference: payload.reference || payment.providerReference,
      providerPaymentId: payload.publisherOrderId || payment.providerPaymentId || null,
      updatedAt: now,
    };
    savePayments(payments);
    const user = authService.findUserById(payment.userId);
    if (user?.email) enqueueTransactionEmail({ eventId: `${merchantOrderId}:failed`, event: "payment_failed", payment: payments[index], user });
    return { processed: true, status: "failed", merchantOrderId };
  }

  if (resultCode !== "00") {
    // Unknown/in-progress result codes never activate an entitlement.
    return { processed: false, status: payment.status, merchantOrderId };
  }

  // Apply the grant before marking payment paid. The grant service stores
  // merchantOrderId as an idempotency key, so callback retries are safe.
  const appliedGrant = channelLimitGrantService.applyPaidSubscriptionGrant({
    userId: payment.userId,
    paymentId: merchantOrderId,
  });
  const appliedPeriod = appliedGrant?.appliedPaymentPeriod ||
    (appliedGrant?.paymentPeriods || []).find((item) => item.paymentId === merchantOrderId) || null;

  const latest = readPayments();
  const latestIndex = latest.findIndex((item) => item.merchantOrderId === merchantOrderId);
  if (latestIndex < 0) throw new Error("Payment record disappeared during callback processing.");
  latest[latestIndex] = {
    ...latest[latestIndex],
    status: "paid",
    paymentMethod: payload.paymentCode || latest[latestIndex].paymentMethod || null,
    providerReference: payload.reference || latest[latestIndex].providerReference,
    providerPaymentId: payload.publisherOrderId || latest[latestIndex].providerPaymentId || null,
    paidAt: latest[latestIndex].paidAt || now,
    subscriptionPeriodStart: latest[latestIndex].subscriptionPeriodStart || appliedPeriod?.periodStart || null,
    subscriptionPeriodEnd: latest[latestIndex].subscriptionPeriodEnd || appliedPeriod?.periodEnd || null,
    updatedAt: now,
  };
  savePayments(latest);
  const user = authService.findUserById(payment.userId);
  if (user?.email) enqueueTransactionEmail({ eventId: `${merchantOrderId}:paid`, event: "payment_paid", payment: latest[latestIndex], user });
  return { processed: true, status: "paid", merchantOrderId };
};

/**
 * Preserve the account identity attached to existing financial records before
 * the account row is permanently removed. Amounts, provider references,
 * statuses, timestamps, and invoice identifiers remain unchanged.
 */
const snapshotDeletedAccount = ({ userId, name, email, role = "user", deletedAt }) => {
  const normalizedId = String(userId || "").trim();
  if (!normalizedId) throw new Error("User ID is required for payment snapshot.");

  const payments = readPayments();
  let changed = false;
  const updated = payments.map((payment) => {
    if (String(payment.userId) !== normalizedId) return payment;
    if (payment.customerSnapshot) return payment;
    changed = true;
    return {
      ...payment,
      customerSnapshot: {
        name: String(name || ""),
        email: String(email || ""),
        role: String(role || "user"),
        accountDeletedAt: deletedAt || new Date().toISOString(),
      },
    };
  });

  if (changed) savePayments(updated);
  return updated.filter((payment) => String(payment.userId) === normalizedId).length;
};

module.exports = {
  PLAN,
  snapshotDeletedAccount,
  createCheckout,
  getUserPayments,
  getPaymentByOrderId,
  markInvoiceEmailSent,
  getPaidPaymentsWithoutInvoiceEmail,
  getUserBillingStatus,
  getAdminPayments,
  getGatewayStatus,
  verifyCallbackSignature,
  handleCallback,
};
