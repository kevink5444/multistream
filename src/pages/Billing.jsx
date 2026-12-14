import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Clock3, CreditCard, ExternalLink, FileText, LoaderCircle, RefreshCw, ShieldCheck, Sparkles } from "lucide-react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";

const money = (value) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0,
}).format(Number(value || 0));

const dateTime = (value, language) => value
  ? new Intl.DateTimeFormat(language === "id" ? "id-ID" : "en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value))
  : "—";

const statusMeta = (status, language) => {
  const labels = {
    paid: language === "id" ? "Berhasil" : "Paid",
    pending: language === "id" ? "Menunggu pembayaran" : "Pending",
    creating: language === "id" ? "Menyiapkan pembayaran" : "Creating checkout",
    failed: language === "id" ? "Gagal" : "Failed",
    expired: language === "id" ? "Kedaluwarsa" : "Expired",
  };
  return labels[status] || status || "—";
};

export default function Billing() {
  const { language } = useLanguage();
  const id = language === "id";
  const [billing, setBilling] = useState(null);
  const [gateway, setGateway] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadBilling = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true); else setLoading(true);
    setError("");
    try {
      const response = await api.getMyBilling();
      if (!response?.success || !response?.data) throw new Error(response?.message || (id ? "Data tagihan tidak dapat dimuat." : "Unable to load billing information."));
      setBilling(response.data.billing || null);
      setGateway(response.data.gateway || null);
      setPayments(Array.isArray(response.data.payments) ? response.data.payments : []);
    } catch (err) {
      setError(err.message || (id ? "Terjadi kesalahan saat memuat tagihan." : "Failed to load billing."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => { loadBilling(); }, [loadBilling]);

  useEffect(() => {
    const hasPending = payments.some((payment) => payment.status === "pending" || payment.status === "creating");
    if (!hasPending) return undefined;
    const timer = window.setInterval(() => loadBilling(true), 15000);
    return () => window.clearInterval(timer);
  }, [payments, loadBilling]);

  const activePending = useMemo(() => payments.find((item) => item.status === "pending" && item.checkoutUrl), [payments]);
  const subscription = billing?.paidSubscription;
  const isActive = subscription?.status === "active";
  const gatewayConfigured = gateway?.configured === true;

  const startCheckout = async () => {
    if (!gatewayConfigured) {
      setError(id
        ? "Pembayaran Duitku belum dikonfigurasi. Silakan coba kembali setelah gateway pembayaran diaktifkan."
        : "Duitku payments are not configured yet. Please try again after the payment gateway is enabled.");
      return;
    }
    if (activePending?.checkoutUrl) {
      window.location.assign(activePending.checkoutUrl);
      return;
    }
    setCheckoutLoading(true);
    setError("");
    try {
      const response = await api.createPaymentCheckout();
      const checkoutUrl = response?.data?.checkoutUrl;
      if (!response?.success || !checkoutUrl || !/^https:\/\//i.test(checkoutUrl)) {
        throw new Error(response?.message || (id ? "Tautan pembayaran tidak tersedia." : "Payment link is unavailable."));
      }
      window.location.assign(checkoutUrl);
    } catch (err) {
      setError(err.message || (id ? "Gagal membuat pembayaran." : "Unable to create checkout."));
      await loadBilling(true);
    } finally {
      setCheckoutLoading(false);
    }
  };

  const copyOrder = async (value) => {
    try { await navigator.clipboard.writeText(value); } catch { /* Clipboard may be unavailable in insecure contexts. */ }
  };

  const downloadInvoice = async (referenceId) => {
    try {
      const blob = await api.downloadPaymentInvoice(referenceId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `MultiStreams-Invoice-${referenceId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || (id ? "Nota PDF gagal diunduh." : "Unable to download invoice PDF."));
    }
  };

  if (loading) return <div className="flex min-h-[360px] items-center justify-center text-slate-400"><LoaderCircle className="mr-2 h-5 w-5 animate-spin" />{id ? "Memuat informasi tagihan..." : "Loading billing information..."}</div>;

  return (
    <div className="space-y-6" data-ms-page="billing">
      <section className="overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-6 text-white shadow-xl sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-semibold text-cyan-200"><Sparkles className="h-3.5 w-3.5" /> MultiStreams Premium</div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{id ? "Tingkatkan kapasitas streaming Anda" : "Unlock more streaming capacity"}</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">{id ? "Tambahkan tiga channel untuk mengelola lebih banyak tujuan streaming dari satu sumber." : "Add three channels and manage more streaming destinations from one source."}</p>
            <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-200">
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-cyan-300" />{id ? "Tambahan 3 channel" : "+3 additional channels"}</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-cyan-300" />{id ? "Aktif selama 30 hari" : "Active for 30 days"}</span>
            </div>
          </div>
          <div className="min-w-[230px] rounded-xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur">
            <p className="text-sm text-slate-300">{id ? "Harga Premium" : "Premium price"}</p>
            <p className="mt-1 text-3xl font-bold">Rp200.000</p>
            <p className="mt-1 text-xs text-slate-400">/{id ? "30 hari" : "30 days"}</p>
            <button type="button" onClick={startCheckout} disabled={checkoutLoading || !gatewayConfigured} title={!gatewayConfigured ? (id ? "Gateway Duitku belum dikonfigurasi" : "Duitku gateway is not configured") : undefined} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-400 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50">
              {checkoutLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
              {activePending ? (id ? "Lanjutkan Pembayaran" : "Continue Payment") : isActive ? (id ? "Perpanjang Premium" : "Renew Premium") : (id ? "Upgrade Premium" : "Upgrade to Premium")}
            </button>
          </div>
        </div>
      </section>

      {!gatewayConfigured && <div role="status" className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm text-amber-200"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><span>{id ? "Gateway Duitku belum dikonfigurasi. Checkout dinonaktifkan sementara agar tidak membuat transaksi gagal. Riwayat pembayaran yang sudah ada tetap tersimpan." : "Duitku gateway is not configured. Checkout is temporarily disabled to prevent failed transactions. Existing payment history is preserved."}</span></div>}
      {error && <div role="alert" className="flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-300"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</div>}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5"><p className="text-sm text-slate-400">{id ? "Paket saat ini" : "Current plan"}</p><p className="mt-2 text-xl font-semibold text-white">{isActive ? "Premium" : "Free"}</p><p className="mt-1 text-xs text-slate-500">{isActive ? (id ? "Langganan aktif" : "Subscription active") : (id ? "Paket dasar" : "Base plan")}</p></div>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5"><p className="text-sm text-slate-400">{id ? "Batas channel" : "Channel limit"}</p><p className="mt-2 text-xl font-semibold text-white">{billing?.effectiveLimit ?? "—"}</p><p className="mt-1 text-xs text-slate-500">{id ? "Channel yang dapat digunakan" : "Available channels"}</p></div>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5"><p className="text-sm text-slate-400">{id ? "Channel tambahan" : "Additional channels"}</p><p className="mt-2 text-xl font-semibold text-white">{billing?.additionalChannels ?? 0}</p><p className="mt-1 text-xs text-slate-500">{id ? "Dari grant yang aktif" : "From active grants"}</p></div>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5"><p className="text-sm text-slate-400">{id ? "Berakhir pada" : "Expires on"}</p><p className="mt-2 text-base font-semibold text-white">{subscription?.expiresAt ? dateTime(subscription.expiresAt, language) : "—"}</p><p className="mt-1 text-xs text-slate-500">{isActive ? (id ? "Masa aktif Premium" : "Premium expiry") : (id ? "Tidak ada langganan aktif" : "No active subscription")}</p></div>
      </section>

      <section className="rounded-xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-lg font-semibold text-white">{id ? "Riwayat pembayaran" : "Payment history"}</h3><p className="mt-1 text-sm text-slate-400">{id ? "Status transaksi diperbarui berdasarkan konfirmasi resmi Duitku." : "Transaction status is updated from Duitku's verified callback."}</p></div><button type="button" onClick={() => loadBilling(true)} disabled={refreshing} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300 hover:bg-white/5 disabled:opacity-50"><RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />{id ? "Perbarui" : "Refresh"}</button></div>
        {payments.length === 0 ? <div className="mt-6 rounded-lg border border-dashed border-white/10 px-4 py-10 text-center"><ShieldCheck className="mx-auto h-8 w-8 text-slate-500" /><p className="mt-3 text-sm font-medium text-slate-300">{id ? "Belum ada transaksi pembayaran" : "No payment transactions yet"}</p><p className="mt-1 text-xs text-slate-500">{id ? "Transaksi Premium Anda akan muncul di sini." : "Your Premium transactions will appear here."}</p></div> : <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="text-xs uppercase tracking-wide text-slate-500"><tr><th className="pb-3 pr-4">{id ? "Pesanan" : "Order"}</th><th className="pb-3 pr-4">{id ? "Tanggal" : "Date"}</th><th className="pb-3 pr-4">{id ? "Metode" : "Method"}</th><th className="pb-3 pr-4">{id ? "Jumlah" : "Amount"}</th><th className="pb-3">{id ? "Status" : "Status"}</th></tr></thead><tbody className="divide-y divide-white/[0.07]">{payments.map((payment) => <tr key={payment.id} className="text-slate-300"><td className="py-4 pr-4"><button type="button" onClick={() => copyOrder(payment.referenceId)} className="font-mono text-xs text-cyan-300 hover:text-cyan-200" title={id ? "Salin nomor pesanan" : "Copy order ID"}>{payment.referenceId}</button></td><td className="py-4 pr-4 whitespace-nowrap">{dateTime(payment.createdAt, language)}</td><td className="py-4 pr-4">{payment.paymentMethod || "Duitku"}</td><td className="py-4 pr-4 whitespace-nowrap">{money(payment.amount)}</td><td className="py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${payment.status === "paid" ? "bg-emerald-400/10 text-emerald-300" : payment.status === "pending" || payment.status === "creating" ? "bg-amber-400/10 text-amber-300" : "bg-rose-400/10 text-rose-300"}`}>{statusMeta(payment.status, language)}</span>{payment.status === "pending" && payment.checkoutUrl && <a href={payment.checkoutUrl} className="ml-2 inline-flex items-center gap-1 text-xs text-cyan-300 hover:underline">{id ? "Bayar" : "Pay"}<ExternalLink className="h-3 w-3" /></a>}{payment.status === "paid" && <button type="button" onClick={() => downloadInvoice(payment.referenceId)} className="ml-2 inline-flex items-center gap-1 text-xs text-cyan-300 hover:text-cyan-200"><FileText className="h-3 w-3" />{id ? "Nota PDF" : "Invoice PDF"}</button>}</td></tr>)}</tbody></table></div>}
      </section>
      <p className="flex items-start gap-2 text-xs leading-5 text-slate-500"><Clock3 className="mt-0.5 h-4 w-4 shrink-0" />{id ? "Pembayaran diproses melalui Duitku. Paket Premium hanya diaktifkan setelah server menerima dan memverifikasi callback pembayaran." : "Payments are processed by Duitku. Premium is activated only after the server receives and verifies the payment callback."}</p>
    </div>
  );
}
