import { useEffect, useState } from "react";

import {
  Activity,
  Search,
  Trash2,
  Download,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  Radio,
  Monitor,
  Globe,
  Settings,
  Clock,
  Filter,
} from "lucide-react";

import { api } from "../services/api";

import { useLanguage } from "../contexts/LanguageContext";
/* =========================================================
   LOG TYPE CONFIGURATION
   ========================================================= */

const logTypeConfig = {
  success: {
    label: "Success",
    icon: CheckCircle2,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
  },

  warning: {
    label: "Warning",
    icon: AlertTriangle,
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
    border: "border-yellow-500/20",
  },

  error: {
    label: "Error",
    icon: XCircle,
    color: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/20",
  },

  info: {
    label: "Info",
    icon: Info,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
  },
};

/* =========================================================
   CATEGORY ICON
   ========================================================= */

function CategoryIcon({ category }) {
  const icons = {
    Streaming: Radio,
    Source: Monitor,
    Destination: Globe,
    System: Settings,
    Settings: Settings,
  };

  const Icon = icons[category] || Activity;

  return <Icon className="h-4 w-4" />;
}

/* =========================================================
   FORMAT ACTIVITY LOG FROM BACKEND
   ========================================================= */

const formatActivityLog = (log, language = "en") => {
  const timestamp = log.timestamp
    ? new Date(log.timestamp)
    : new Date();

  const isValidDate = !Number.isNaN(timestamp.getTime());

  const categoryMap = {
    streaming: "Streaming",
    stream: "Streaming",
    source: "Source",
    destination: "Destination",
    system: "System",
    settings: "Settings",
    encoding: "System",
  };

  const rawCategory = String(
    log.category || "system"
  ).toLowerCase();

  const category =
    categoryMap[rawCategory] || "System";

  return {
    id: log.id,

    type: log.type || "info",

    category,

    message: log.title || "Activity",

    detail: log.description || "",

    destination: log.destination || "System",

    date: isValidDate
      ? timestamp.toLocaleDateString(language === "id" ? "id-ID" : "en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "-",

    time: isValidDate
      ? timestamp.toLocaleTimeString(language === "id" ? "id-ID" : "en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      : "-",

    timestamp: log.timestamp || null,

    metadata: log.metadata || null,
  };
};

/* =========================================================
   LOG ITEM
   ========================================================= */

function LogItem({ log, tr }) {
  const config =
    logTypeConfig[log.type] ||
    logTypeConfig.info;

  const Icon = config.icon;

  return (
    <div className="group flex gap-4 border-b border-white/5 p-4 transition hover:bg-white/[0.02] sm:p-5">

      {/* Icon */}
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${config.bg} ${config.border}`}
      >
        <Icon className={`h-5 w-5 ${config.color}`} />
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">

        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">

          <div>

            {/* Title and Type */}
            <div className="flex flex-wrap items-center gap-2">

              <h3 className="text-sm font-medium text-white">
                {tr(log.message)}
              </h3>

              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${config.bg} ${config.border} ${config.color}`}
              >
                {tr(config.label)}
              </span>

            </div>

            {/* Description */}
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
              {tr(log.detail)}
            </p>

          </div>

          {/* Time */}
          <div className="flex shrink-0 items-center gap-1.5 text-xs text-zinc-500">

            <Clock className="h-3.5 w-3.5" />

            <span>
              {log.date} · {log.time}
            </span>

          </div>

        </div>

        {/* Category */}
        <div className="mt-3 flex items-center gap-2 text-xs text-zinc-500">

          <CategoryIcon category={log.category} />

          <span>{tr(log.category)}</span>

        </div>

      </div>

    </div>
  );
}

/* =========================================================
   STAT CARD
   ========================================================= */

function LogStatCard({
  title,
  value,
  icon: Icon,
  color,
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#111118] p-5">

      <div className="flex items-center justify-between">

        <p className="text-sm text-zinc-500">
          {title}
        </p>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${color.bg}`}
        >
          <Icon className={`h-5 w-5 ${color.text}`} />
        </div>

      </div>

      <h2 className="mt-3 text-3xl font-bold text-white">
        {value}
      </h2>

    </div>
  );
}

/* =========================================================
   ACTIVITY LOGS PAGE
   ========================================================= */

export default function ActivityLogs() {
  const { language } = useLanguage();
  const activityLogTranslations = {
    en: {},
    id: {"Activity Logs": "Log Aktivitas", "Monitor application activities, events, and errors.": "Pantau aktivitas aplikasi, kejadian, dan kesalahan.", "Refresh": "Muat Ulang", "Refreshing...": "Memuat ulang...", "Export": "Ekspor", "Clearing...": "Menghapus...", "Clear Logs": "Hapus Log", "Activity Logs API Error": "Kesalahan API Log Aktivitas", "Total Events": "Total Kejadian", "Successful Events": "Kejadian Berhasil", "Warnings": "Peringatan", "Errors": "Kesalahan", "Search activity logs...": "Cari log aktivitas...", "Filter by status": "Filter berdasarkan status", "All Events": "Semua Kejadian", "Success": "Berhasil", "Info": "Informasi", "Filter by category": "Filter berdasarkan kategori", "All Categories": "Semua Kategori", "Streaming": "Streaming", "Source": "Sumber", "Destination": "Tujuan Streaming", "System": "Sistem", "Settings": "Pengaturan", "Event History": "Riwayat Kejadian", "Showing": "Menampilkan", "of": "dari", "events": "kejadian", "Reset Filters": "Atur Ulang Filter", "Loading activity logs": "Memuat log aktivitas", "Retrieving events from MultiStreams backend...": "Mengambil kejadian dari backend MultiStreams...", "No activity found": "Tidak ada aktivitas ditemukan", "No activity logs have been recorded yet.": "Belum ada log aktivitas yang tercatat.", "No logs match your current filters.": "Tidak ada log yang sesuai dengan filter saat ini.", "Are you sure you want to clear all activity logs?": "Apakah Anda yakin ingin menghapus semua log aktivitas?", "Failed to retrieve activity logs": "Gagal mengambil log aktivitas", "Unable to load activity logs from server.": "Tidak dapat memuat log aktivitas dari server.", "Failed to clear activity logs": "Gagal menghapus log aktivitas", "Failed to clear activity logs.": "Gagal menghapus log aktivitas.", "There are no logs to export.": "Tidak ada log untuk diekspor.", "Date": "Tanggal", "Time": "Waktu", "Type": "Jenis", "Category": "Kategori", "Message": "Pesan", "Detail": "Detail", "Backend restarted": "Backend dimulai ulang", "MultiStreams backend has restarted.": "Backend MultiStreams telah dimulai ulang.", "Backend started": "Backend dimulai", "MultiStreams backend started successfully.": "Backend MultiStreams berhasil dimulai.", "Stream started successfully": "Streaming berhasil dimulai", "Your live stream is now running with a single encoding process.": "Live streaming Anda sekarang berjalan dengan satu proses encoding.", "YouTube Live connected": "YouTube Live terhubung", "Connection established successfully. Stream data is being transmitted.": "Koneksi berhasil dibuat. Data streaming sedang dikirim.", "Facebook Live connected": "Facebook Live terhubung", "Facebook Live connection pending": "Koneksi Facebook Live tertunda", "Waiting for destination server to establish a connection.": "Menunggu server tujuan membangun koneksi.", "Twitch connected": "Twitch terhubung", "Twitch destination is receiving the encoded stream.": "Tujuan Twitch sedang menerima stream yang telah dienkode.", "CPU Saver mode enabled": "Mode Penghemat CPU diaktifkan", "Encoding configuration optimized for multi-destination streaming.": "Konfigurasi encoding dioptimalkan untuk streaming ke beberapa tujuan.", "Unknown": "Tidak diketahui"},
  };
  const tr = (value) => {
    if (typeof value !== "string" || language !== "id") return value;
    return activityLogTranslations.id[value] || value;
  };


  /* =======================================================
     STATE
     ======================================================= */

  const [logs, setLogs] = useState([]);

  const [search, setSearch] = useState("");

  const [selectedFilter, setSelectedFilter] =
    useState("all");

  const [selectedCategory, setSelectedCategory] =
    useState("all");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [clearing, setClearing] = useState(false);

  /* =======================================================
     FETCH ACTIVITY LOGS
     ======================================================= */

  const fetchLogs = async () => {
    try {
      const response = await api.getActivityLogs();

      if (!response.success) {
        throw new Error(
          response.message ||
            "Failed to retrieve activity logs"
        );
      }

      const backendLogs = Array.isArray(response.data)
        ? response.data
        : [];

      const formattedLogs = backendLogs.map((log) =>
        formatActivityLog(log, language)
      );

      setLogs(formattedLogs);

      setError("");
    } catch (err) {
      console.error(
        "[Activity Logs] Fetch error:",
        err
      );

      setError(
        err.message ||
          "Unable to load activity logs from server."
      );
    } finally {
      setLoading(false);
    }
  };

  /* =======================================================
     INITIAL FETCH + AUTO REFRESH
     ======================================================= */

  useEffect(() => {
    fetchLogs();

    const interval = setInterval(() => {
      fetchLogs();
    }, 5000);

    return () => clearInterval(interval);
  }, [language]);

  /* =======================================================
     STATISTICS
     ======================================================= */

  const totalLogs = logs.length;

  const successCount = logs.filter(
    (log) => log.type === "success"
  ).length;

  const warningCount = logs.filter(
    (log) => log.type === "warning"
  ).length;

  const errorCount = logs.filter(
    (log) => log.type === "error"
  ).length;

  /* =======================================================
     FILTER LOGS
     ======================================================= */

  const filteredLogs = logs.filter((log) => {

    const matchesType =
      selectedFilter === "all" ||
      log.type === selectedFilter;

    const matchesCategory =
      selectedCategory === "all" ||
      log.category === selectedCategory;

    const searchTerm = search.toLowerCase();

    const matchesSearch =
      log.message.toLowerCase().includes(searchTerm) ||
      log.detail.toLowerCase().includes(searchTerm) ||
      log.category.toLowerCase().includes(searchTerm) ||
      log.destination.toLowerCase().includes(searchTerm);

    return (
      matchesType &&
      matchesCategory &&
      matchesSearch
    );
  });

  /* =======================================================
     CLEAR LOGS
     ======================================================= */

  const clearLogs = async () => {

    const confirmed = window.confirm(
      tr("Are you sure you want to clear all activity logs?")
    );

    if (!confirmed) return;

    try {
      setClearing(true);

      const response = await api.clearActivityLogs();

      if (!response.success) {
        throw new Error(
          response.message ||
            "Failed to clear activity logs"
        );
      }

      setLogs([]);

      setError("");

    } catch (err) {
      console.error(
        "[Activity Logs] Clear error:",
        err
      );

      alert(
        err.message ||
          "Failed to clear activity logs."
      );

    } finally {
      setClearing(false);
    }
  };

  /* =======================================================
     EXPORT LOGS
     ======================================================= */

  const exportLogs = () => {

    if (logs.length === 0) {
      alert(tr("There are no logs to export."));
      return;
    }

    const headers = [
      tr("Date"),
      tr("Time"),
      tr("Type"),
      tr("Category"),
      tr("Message"),
      tr("Detail"),
      tr("Destination"),
    ];

    const rows = logs.map((log) => [
      log.date,
      log.time,
      log.type,
      log.category,
      log.message,
      log.detail,
      log.destination,
    ]);

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(
      [csvContent],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "multistreams-activity-logs.csv";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  /* =======================================================
     RESET FILTERS
     ======================================================= */

  const resetFilters = () => {
    setSearch("");

    setSelectedFilter("all");

    setSelectedCategory("all");
  };

  /* =======================================================
     RENDER
     ======================================================= */

  return (
    <div className="space-y-6">

      {/* ================================================== */}
      {/* HEADER */}
      {/* ================================================== */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>

          <h1 className="text-2xl font-bold text-white">
            {tr("Activity Logs")}
          </h1>

          <p className="mt-1 text-sm text-zinc-500">
            {tr("Monitor application activities, events, and errors.")}
          </p>

        </div>

        <div className="flex flex-wrap gap-2">

          {/* Refresh */}
          <button
            onClick={fetchLogs}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#111118] px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
          >
            <Activity className="h-4 w-4" />

            {loading ? tr("Refreshing...") : tr("Refresh")}
          </button>

          {/* Export */}
          <button
            onClick={exportLogs}
            disabled={logs.length === 0}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#111118] px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />

            {tr("Export")}
          </button>

          {/* Clear */}
          <button
            onClick={clearLogs}
            disabled={clearing || logs.length === 0}
            className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-sm text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />

            {clearing ? tr('Clearing...') : tr('Clear Logs')}
          </button>

        </div>

      </div>

      {/* ================================================== */}
      {/* API ERROR */}
      {/* ================================================== */}

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">

          <div className="flex items-start gap-3">

            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />

            <div>

              <p className="text-sm font-medium text-red-400">
                {tr("Activity Logs API Error")}
              </p>

              <p className="mt-1 text-xs text-zinc-500">
                {error}
              </p>

            </div>

          </div>

        </div>
      )}

      {/* ================================================== */}
      {/* STATISTICS */}
      {/* ================================================== */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <LogStatCard
          title={tr("Total Events")}
          value={totalLogs}
          icon={Activity}
          color={{
            bg: "bg-indigo-500/10",
            text: "text-indigo-400",
          }}
        />

        <LogStatCard
          title={tr("Successful Events")}
          value={successCount}
          icon={CheckCircle2}
          color={{
            bg: "bg-emerald-500/10",
            text: "text-emerald-400",
          }}
        />

        <LogStatCard
          title={tr("Warnings")}
          value={warningCount}
          icon={AlertTriangle}
          color={{
            bg: "bg-yellow-500/10",
            text: "text-yellow-400",
          }}
        />

        <LogStatCard
          title={tr("Errors")}
          value={errorCount}
          icon={XCircle}
          color={{
            bg: "bg-red-500/10",
            text: "text-red-400",
          }}
        />

      </div>

      {/* ================================================== */}
      {/* FILTERS */}
      {/* ================================================== */}

      <div className="rounded-2xl border border-white/10 bg-[#111118] p-4">

        <div className="flex flex-col gap-4">

          {/* Search */}
          <div className="relative">

            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tr('Search activity logs...')}
              className="w-full rounded-xl border border-white/10 bg-black/20 py-3 pl-10 pr-4 text-sm text-white outline-none transition focus:border-indigo-500/50"
            />

          </div>

          {/* Type Filter */}
          <div>

            <div className="mb-2 flex items-center gap-2">

              <Filter className="h-4 w-4 text-zinc-500" />

              <span className="text-xs text-zinc-500">
                {tr("Filter by status")}
              </span>

            </div>

            <div className="flex flex-wrap gap-2">

              {[
                { id: "all", label: tr("All Events") },
                { id: "success", label: tr("Success") },
                { id: "info", label: tr("Info") },
                { id: "warning", label: tr("Warnings") },
                { id: "error", label: tr("Errors") },
              ].map((filter) => (

                <button
                  key={filter.id}
                  onClick={() => setSelectedFilter(filter.id)}
                  className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                    selectedFilter === filter.id
                      ? "bg-indigo-500 text-white"
                      : "border border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {filter.label}
                </button>

              ))}

            </div>

          </div>

          {/* Category Filter */}
          <div>

            <p className="mb-2 text-xs text-zinc-500">
              {tr("Filter by category")}
            </p>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#1a1a22] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 sm:w-auto"
            >
              <option value="all">{tr('All Categories')}</option>
              <option value="Streaming">{tr('Streaming')}</option>
              <option value="Source">{tr('Source')}</option>
              <option value="Destination">{tr('Destination')}</option>
              <option value="System">{tr('System')}</option>
              <option value="Settings">{tr('Settings')}</option>
            </select>

          </div>

        </div>

      </div>

      {/* ================================================== */}
      {/* LOG LIST */}
      {/* ================================================== */}

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111118]">

        {/* List Header */}
        <div className="flex flex-col justify-between gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center">

          <div>

            <h2 className="font-semibold text-white">
              {tr("Event History")}
            </h2>

            <p className="mt-1 text-xs text-zinc-500">
              {tr("Showing")} {filteredLogs.length} {tr("of")} {logs.length} {tr("events")}
            </p>

          </div>

          {(search ||
            selectedFilter !== "all" ||
            selectedCategory !== "all") && (

            <button
              onClick={resetFilters}
              className="text-xs text-indigo-400 transition hover:text-indigo-300"
            >
              {tr("Reset Filters")}
            </button>

          )}

        </div>

        {/* Loading */}
        {loading && logs.length === 0 ? (

          <div className="py-16 text-center">

            <Activity className="mx-auto h-10 w-10 animate-pulse text-indigo-400" />

            <h3 className="mt-4 font-semibold text-white">
              {tr("Loading activity logs")}
            </h3>

            <p className="mt-2 text-sm text-zinc-500">
              {tr("Retrieving events from MultiStreams backend...")}
            </p>

          </div>

        ) : filteredLogs.length === 0 ? (

          /* Empty State */
          <div className="py-16 text-center">

            <Activity className="mx-auto h-10 w-10 text-zinc-600" />

            <h3 className="mt-4 font-semibold text-white">
              {tr("No activity found")}
            </h3>

            <p className="mt-2 text-sm text-zinc-500">
              {logs.length === 0
                ? tr("No activity logs have been recorded yet.")
                : tr("No logs match your current filters.")}
            </p>

            {(search ||
              selectedFilter !== "all" ||
              selectedCategory !== "all") && (

              <button
                onClick={resetFilters}
                className="mt-4 rounded-lg bg-indigo-500/10 px-4 py-2 text-sm text-indigo-400 transition hover:bg-indigo-500/20"
              >
                {tr("Reset Filters")}
              </button>

            )}

          </div>

        ) : (

          /* Logs */
          <div>
            {filteredLogs.map((log) => (
              <LogItem
                key={log.id}
                log={log}
                tr={tr}
              />
            ))}
          </div>

        )}

      </div>

    </div>
  );
}
