import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, CircleDollarSign, Clock3, LoaderCircle, RefreshCw, Search, CheckCircle2, XCircle } from "lucide-react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";

const money = (value) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value || 0));
const dateTime = (value, language) => value ? new Intl.DateTimeFormat(language === "id" ? "id-ID" : "en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "—";

export default function AdminPaymentTransactions() {
  const { language } = useLanguage();
  const id = language === "id";
  const [payload, setPayload] = useState({ summary: {}, payments: [] });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const load = useCallback(async (quiet = false) => {
    quiet ? setRefreshing(true) : setLoading(true);
    setError("");
    try {
      const response = await api.getAdminPaymentTransactions();
      if (!response?.success) throw new Error(response?.message || "Unable to load transactions.");
      setPayload(response.data || { summary: {}, payments: [] });
    } catch (err) { setError(err.message || "Failed to load payment transactions."); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  const rows = useMemo(() => (payload.payments || []).filter((item) => {
    const text = `${item.referenceId} ${item.user?.name || ""} ${item.user?.email || ""}`.toLowerCase();
    return (!query || text.includes(query.toLowerCase())) && (filter === "all" || item.status === filter);
  }), [payload.payments, query, filter]);

  if (loading) return <div className="flex min-h-[300px] items-center justify-center text-slate-400"><LoaderCircle className="mr-2 h-5 w-5 animate-spin" />{id ? "Memuat transaksi..." : "Loading transactions..."}</div>;

  const stats = payload.summary || {};
  const cards = [
    { label: id ? "Total transaksi" : "Total transactions", value: stats.total ?? 0, icon: CircleDollarSign },
    { label: id ? "Berhasil" : "Paid", value: stats.paid ?? 0, icon: CheckCircle2 },
    { label: id ? "Menunggu" : "Pending", value: stats.pending ?? 0, icon: Clock3 },
    { label: id ? "Gagal / kedaluwarsa" : "Failed / expired", value: (stats.failed ?? 0) + (stats.expired ?? 0), icon: XCircle },
  ];

  return <div className="space-y-6" data-ms-page="admin-payments">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-semibold text-white">{id ? "Transaksi Pembayaran" : "Payment Transactions"}</h2><p className="mt-1 text-sm text-slate-400">{id ? "Pantau invoice Duitku dan status pembayaran seluruh pengguna." : "Monitor Duitku invoices and payment status across users."}</p></div><button onClick={() => load(true)} disabled={refreshing} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300 hover:bg-white/5"><RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />{id ? "Perbarui" : "Refresh"}</button></div>
    {error && <div role="alert" className="flex gap-2 rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-rose-300"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({ label, value, icon: Icon }) => <div key={label} className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><div className="flex items-center justify-between"><span className="text-sm text-slate-400">{label}</span><Icon className="h-4 w-4 text-cyan-300" /></div><p className="mt-3 text-2xl font-semibold text-white">{value}</p></div>)}</div>
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-semibold text-white">{id ? "Daftar invoice" : "Invoice list"}</h3><p className="mt-1 text-xs text-slate-500">{id ? `Pendapatan terkonfirmasi: ${money(stats.revenue)}` : `Confirmed revenue: ${money(stats.revenue)}`}</p></div><div className="flex flex-wrap gap-2"><label className="flex items-center gap-2 rounded-lg border border-white/10 px-3"><Search className="h-4 w-4 text-slate-500" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={id ? "Cari pesanan / pengguna" : "Search order / user"} className="w-44 bg-transparent py-2 text-sm text-white outline-none placeholder:text-slate-500" /></label><select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-sm text-slate-200"><option value="all">{id ? "Semua status" : "All statuses"}</option><option value="paid">Paid</option><option value="pending">Pending</option><option value="creating">Creating</option><option value="failed">Failed</option><option value="expired">Expired</option></select></div></div>
      {rows.length === 0 ? <div className="py-12 text-center text-sm text-slate-500">{id ? "Tidak ada transaksi yang cocok." : "No matching transactions."}</div> : <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="text-xs uppercase tracking-wide text-slate-500"><tr><th className="pb-3 pr-3">{id ? "Pengguna" : "User"}</th><th className="pb-3 pr-3">Order ID</th><th className="pb-3 pr-3">{id ? "Paket" : "Plan"}</th><th className="pb-3 pr-3">{id ? "Jumlah" : "Amount"}</th><th className="pb-3 pr-3">{id ? "Dibuat" : "Created"}</th><th className="pb-3">Status</th></tr></thead><tbody className="divide-y divide-white/[0.07]">{rows.map((row) => <tr key={row.id} className="text-slate-300"><td className="py-3 pr-3"><div className="font-medium text-white">{row.user?.name || "Unknown user"}</div><div className="text-xs text-slate-500">{row.user?.email || row.user?.id || "—"}</div></td><td className="py-3 pr-3 font-mono text-xs text-cyan-300">{row.referenceId}</td><td className="py-3 pr-3">{row.planName}</td><td className="py-3 pr-3 whitespace-nowrap">{money(row.amount)}</td><td className="py-3 pr-3 whitespace-nowrap">{dateTime(row.createdAt, language)}</td><td className="py-3"><span className={`rounded-full px-2.5 py-1 text-xs ${row.status === "paid" ? "bg-emerald-400/10 text-emerald-300" : row.status === "pending" || row.status === "creating" ? "bg-amber-400/10 text-amber-300" : "bg-rose-400/10 text-rose-300"}`}>{row.status}</span>{row.failureReason && <p className="mt-1 max-w-[220px] text-xs text-rose-300">{row.failureReason}</p>}</td></tr>)}</tbody></table></div>}
    </div>
  </div>;
}
