"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const { appDataPath } = require("../utils/dataPaths");

const OUTBOX_FILE = appDataPath("transactional_email_outbox.json");
const ADMIN_EMAIL = String(process.env.PAYMENT_ADMIN_EMAIL || "admin@multistream.id").trim();
const MAX_ATTEMPTS = 12;
const RETRY_BASE_MS = 60 * 1000;
let processing = false;

const ensureFile = () => {
  fs.mkdirSync(path.dirname(OUTBOX_FILE), { recursive: true, mode: 0o700 });
  if (!fs.existsSync(OUTBOX_FILE)) fs.writeFileSync(OUTBOX_FILE, "[]", { mode: 0o600 });
};
const read = () => { ensureFile(); const data = JSON.parse(fs.readFileSync(OUTBOX_FILE, "utf8")); if (!Array.isArray(data)) throw new Error("Invalid transactional email outbox."); return data; };
const write = (rows) => {
  ensureFile(); const temp = `${OUTBOX_FILE}.${process.pid}.${crypto.randomBytes(5).toString("hex")}.tmp`;
  try { fs.writeFileSync(temp, JSON.stringify(rows, null, 2), { mode: 0o600 }); fs.renameSync(temp, OUTBOX_FILE); }
  catch (e) { if (fs.existsSync(temp)) fs.unlinkSync(temp); throw e; }
};
const enqueue = ({ eventId, event, payment, user }) => {
  if (!eventId || !event || !payment || !user) return false;
  // Successful-payment customer email is sent by invoiceService with the PDF.
  // Keep the durable outbox event for Admin only to avoid duplicate customer mail.
  const recipients = [
    ...(event === "payment_paid" ? [] : [{ role: "customer", email: String(user.email).trim(), name: user.name || "Pelanggan" }]),
    { role: "admin", email: ADMIN_EMAIL, name: "Administrator MultiStream" },
  ].filter(x => x.email);
  const rows = read(); let changed = false;
  for (const recipient of recipients) {
    const id = `${eventId}:${recipient.role}`;
    if (rows.some(row => row.id === id)) continue;
    rows.push({ id, eventId, event, recipient, payment: {
      orderId: payment.merchantOrderId, planName: payment.planName, amount: payment.amount,
      currency: payment.currency || "IDR", status: payment.status,
      createdAt: payment.createdAt, paidAt: payment.paidAt || null,
      expiresAt: payment.expiresAt || null, paymentMethod: payment.paymentMethod || "-",
      providerReference: payment.providerReference || "-",
    }, status: "pending", attempts: 0, nextAttemptAt: new Date().toISOString(), createdAt: new Date().toISOString() });
    changed = true;
  }
  if (changed) write(rows);
  return changed;
};
const escape = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money = (v, c) => new Intl.NumberFormat("id-ID", { style:"currency", currency:c || "IDR", maximumFractionDigits:0 }).format(Number(v || 0));
const messageFor = (row) => {
  const p = row.payment; const e = row.event;
  const subjects = { order_created: `Pesanan MultiStream diterima ${p.orderId}`, payment_paid: `Pembayaran MultiStream berhasil ${p.orderId}`, payment_failed: `Pembayaran MultiStream gagal ${p.orderId}`, payment_expired: `Pesanan MultiStream kedaluwarsa ${p.orderId}` };
  const labels = { order_created:"Pesanan berhasil dibuat dan menunggu pembayaran.", payment_paid:"Pembayaran telah berhasil diverifikasi.", payment_failed:"Pembayaran dinyatakan gagal. Layanan berbayar belum diaktifkan.", payment_expired:"Batas waktu pembayaran telah berakhir. Layanan berbayar belum diaktifkan." };
  const text = `MultiStream\n${labels[e] || "Pembaruan transaksi."}\nNomor pesanan: ${p.orderId}\nPaket: ${p.planName}\nNominal: ${money(p.amount,p.currency)}\nStatus: ${p.status}\nTanggal: ${p.createdAt}\n\nEmail otomatis MultiStream.`;
  const html = `<div style="font-family:Arial,sans-serif;color:#18181b;max-width:600px;margin:auto;padding:24px"><h1>MultiStream</h1><h2>${escape(labels[e] || "Pembaruan transaksi")}</h2><p>Halo ${escape(row.recipient.name)},</p><table cellpadding="8" cellspacing="0" style="border-collapse:collapse"><tr><td>Nomor pesanan</td><td>${escape(p.orderId)}</td></tr><tr><td>Paket</td><td>${escape(p.planName)}</td></tr><tr><td>Nominal</td><td>${escape(money(p.amount,p.currency))}</td></tr><tr><td>Status</td><td>${escape(p.status)}</td></tr></table><p>Email ini dikirim otomatis oleh MultiStream.</p></div>`;
  return { subject: subjects[e] || `Pembaruan transaksi MultiStream ${p.orderId}`, text, html };
};
const createTransporter = () => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) throw new Error("SMTP configuration is incomplete.");
  return nodemailer.createTransport({ host:process.env.SMTP_HOST, port:Number(process.env.SMTP_PORT || 587), secure:process.env.SMTP_SECURE === "true", auth:{ user:process.env.SMTP_USER, pass:process.env.SMTP_PASS } });
};
const processOutbox = async () => {
  if (processing) return;
  processing = true;
  try {
    const rows = read(); const now = Date.now();
    const due = rows.filter(r => r.status === "pending" && new Date(r.nextAttemptAt).getTime() <= now).slice(0, 25);
    if (!due.length) return;
    const transporter = createTransporter();
    for (const item of due) {
      try {
        const content = messageFor(item);
        await transporter.sendMail({ from:process.env.SMTP_FROM || process.env.SMTP_USER, to:item.recipient.email, ...content });
        const latest = read(); const index = latest.findIndex(r => r.id === item.id);
        if (index >= 0) { latest[index].status = "sent"; latest[index].sentAt = new Date().toISOString(); latest[index].lastError = null; write(latest); }
      } catch (error) {
        const latest = read(); const index = latest.findIndex(r => r.id === item.id);
        if (index >= 0) {
          latest[index].attempts = Number(latest[index].attempts || 0) + 1;
          latest[index].lastError = String(error.message || "Email delivery failed").slice(0, 500);
          if (latest[index].attempts >= MAX_ATTEMPTS) latest[index].status = "dead";
          else latest[index].nextAttemptAt = new Date(Date.now() + Math.min(24*60*60*1000, RETRY_BASE_MS * (2 ** Math.min(latest[index].attempts - 1, 10)))).toISOString();
          write(latest);
        }
        console.error("[Transactional Email] Delivery failed:", item.id, error.message);
      }
    }
  } finally { processing = false; }
};
module.exports = { enqueue, processOutbox };
