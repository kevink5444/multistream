import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, CircleHelp, LoaderCircle, RefreshCw, ShieldCheck, XCircle } from "lucide-react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";

export default function AdminPaymentGateway() {
  const { language } = useLanguage();
  const id = language === "id";
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await api.getAdminPaymentGatewayStatus();
      if (!response?.success) throw new Error(response?.message || "Unable to retrieve gateway configuration.");
      setStatus(response.data);
    } catch (err) { setError(err.message || "Failed to retrieve gateway status."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  const rows = status ? [
    [id ? "Kode Merchant" : "Merchant Code", status.credentials?.merchantCodeConfigured],
    [id ? "Kunci API" : "API Key", status.credentials?.apiKeyConfigured],
    [id ? "URL Publik" : "Public URL", status.credentials?.publicUrlConfigured],
    [id ? "URL Callback" : "Callback URL", status.credentials?.callbackUrlConfigured],
    [id ? "URL Pengembalian" : "Return URL", status.credentials?.returnUrlConfigured],
    [id ? "Tanda Tangan V2" : "Signature V2", status.credentials?.signatureVersion === "2"],
  ] : [];

  if (loading) return <div className="flex min-h-[280px] items-center justify-center text-slate-400"><LoaderCircle className="mr-2 h-5 w-5 animate-spin" />{id ? "Memeriksa konfigurasi Duitku..." : "Checking Duitku configuration..."}</div>;

  return <div className="space-y-6" data-ms-page="admin-payment-gateway">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-semibold text-white">{id ? "Pengaturan Gerbang Pembayaran" : "Payment Gateway Settings"}</h2><p className="mt-1 text-sm text-slate-400">{id ? "Status konfigurasi Duitku pada backend MultiStreams." : "Duitku configuration status on the MultiStreams backend."}</p></div><button onClick={load} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300 hover:bg-white/5"><RefreshCw className="h-4 w-4" />{id ? "Periksa ulang" : "Check again"}</button></div>
    {error && <div role="alert" className="flex gap-2 rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-rose-300"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}
    {status && <>
      <section className="rounded-xl border border-white/10 bg-white/[0.03] p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-4"><div><div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-cyan-300" /><h3 className="font-semibold text-white">Duitku</h3></div><p className="mt-2 text-sm text-slate-400">{id ? "Provider pembayaran untuk pembelian MultiStreams Premium." : "Payment provider for MultiStreams Premium subscriptions."}</p></div><div className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-sm"><span className={`h-2 w-2 rounded-full ${status.configured ? "bg-emerald-400" : "bg-amber-400"}`} /><span className={status.configured ? "text-emerald-300" : "text-amber-300"}>{status.configured ? (id ? "Konfigurasi terisi" : "Configuration present") : (id ? "Konfigurasi belum lengkap" : "Configuration incomplete")}</span></div></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-lg border border-white/10 bg-black/10 p-4"><p className="text-xs text-slate-500">{id ? "Lingkungan" : "Environment"}</p><p className="mt-1 font-semibold capitalize text-white">{status.environment}</p></div><div className="rounded-lg border border-white/10 bg-black/10 p-4"><p className="text-xs text-slate-500">{id ? "Versi Tanda Tangan" : "Signature version"}</p><p className="mt-1 font-semibold text-white">V{status.credentials?.signatureVersion || "—"}</p></div></div></section>
      <section className="rounded-xl border border-white/10 bg-white/[0.03] p-5"><h3 className="font-semibold text-white">{id ? "Pemeriksaan konfigurasi" : "Configuration checks"}</h3><div className="mt-4 divide-y divide-white/[0.07]">{rows.map(([label, ok]) => <div key={label} className="flex items-center justify-between gap-3 py-3 text-sm"><span className="text-slate-300">{label}</span><span className={`inline-flex items-center gap-2 ${ok ? "text-emerald-300" : "text-amber-300"}`}>{ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}{ok ? (id ? "Tersedia" : "Configured") : (id ? "Belum diatur" : "Missing")}</span></div>)}</div></section>
      <section className="rounded-xl border border-cyan-400/20 bg-cyan-400/[0.06] p-5"><div className="flex gap-3"><CircleHelp className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" /><div><h3 className="font-semibold text-white">{id ? "Pengelolaan kredensial" : "Credential management"}</h3><p className="mt-2 text-sm leading-6 text-slate-300">{id ? "Merchant Code dan API Key tidak dapat diedit atau ditampilkan melalui browser. Atur nilainya di file server/.env pada server backend, lalu restart backend. Halaman ini hanya menampilkan apakah variabel sudah terisi; halaman ini tidak menguji koneksi langsung ke Duitku." : "Merchant Code and API Key cannot be edited or revealed in the browser. Set them in server/.env on the backend server, then restart the backend. This page only reports whether variables are present; it does not perform a live Duitku connectivity test."}</p><pre className="mt-3 overflow-x-auto rounded-lg border border-white/10 bg-slate-950 p-3 text-xs leading-6 text-cyan-200">{`DUITKU_ENV=sandbox
DUITKU_MERCHANT_CODE=...
DUITKU_API_KEY=...
DUITKU_PUBLIC_URL=https://your-domain
DUITKU_CALLBACK_URL=https://your-domain/api/webhooks/duitku/callback
DUITKU_RETURN_URL=https://your-domain/billing
DUITKU_SIGNATURE_VERSION=2`}</pre><p className="mt-3 text-xs text-slate-400">{id ? `Endpoint callback: ${status.callbackPath}` : `Callback endpoint: ${status.callbackPath}`}</p></div></div></section>
    </>}
  </div>;
}
