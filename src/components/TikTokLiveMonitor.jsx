import { useCallback, useEffect, useState } from "react";
import { Activity, Heart, MessageCircle, Radio, RefreshCw, Share2, Gift, UserPlus, Wifi, WifiOff } from "lucide-react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";

const TIKTOK_MONITOR_TRANSLATIONS = {
  en: {"Not connected": "Not connected", "Connecting": "Connecting", "Connected": "Connected", "Disconnected": "Disconnected", "LIVE ended": "LIVE ended", "Stopped": "Stopped", "Disconnecting": "Disconnecting", "Connection error": "Connection error", "TikTok LIVE Monitor": "TikTok LIVE Monitor", "Realtime public LIVE activity · independent from RTMP forwarding": "Realtime public LIVE activity · independent from RTMP forwarding", "Loading status": "Loading status", "TikTok username, e.g. @username": "TikTok username, e.g. @username", "Connecting...": "Connecting...", "Connect Monitor": "Connect Monitor", "Disconnecting...": "Disconnecting...", "Disconnect": "Disconnect", "Refresh": "Refresh", "Send video from OBS to the RTMP source in your MultiStreams account. This feature only reads public LIVE activity; it does not create a LIVE session or send video.": "Send video from OBS to the RTMP source in your MultiStreams account. This feature only reads public LIVE activity; it does not create a LIVE session or send video.", "Creator": "Creator", "Viewers": "Viewers", "Likes received": "Likes received", "Recent LIVE Activity": "Recent LIVE Activity", "events": "events", "No activity yet. Connect the monitor to an account that is currently LIVE to view comments and interactions.": "No activity yet. Connect the monitor to an account that is currently LIVE to view comments and interactions.", "TikTok user": "TikTok user", "Unable to load TikTok monitoring status.": "Unable to load TikTok monitoring status.", "Failed to connect to TikTok LIVE.": "Failed to connect to TikTok LIVE.", "Failed to disconnect TikTok monitoring.": "Failed to disconnect TikTok monitoring."},
  id: {"Not connected": "Tidak terhubung", "Connecting": "Menghubungkan", "Connected": "Terhubung", "Disconnected": "Terputus", "LIVE ended": "LIVE berakhir", "Stopped": "Dihentikan", "Disconnecting": "Memutuskan koneksi", "Connection error": "Kesalahan koneksi", "TikTok LIVE Monitor": "Pemantauan TikTok LIVE", "Realtime public LIVE activity · independent from RTMP forwarding": "Aktivitas LIVE publik secara real-time · terpisah dari penerusan RTMP", "Loading status": "Memuat status", "TikTok username, e.g. @username": "Nama pengguna TikTok, misalnya @username", "Connecting...": "Menghubungkan...", "Connect Monitor": "Hubungkan Pemantauan", "Disconnecting...": "Memutuskan koneksi...", "Disconnect": "Putuskan Koneksi", "Refresh": "Muat Ulang", "Send video from OBS to the RTMP source in your MultiStreams account. This feature only reads public LIVE activity; it does not create a LIVE session or send video.": "Kirim video dari OBS ke sumber RTMP di akun MultiStreams Anda. Fitur ini hanya membaca aktivitas LIVE publik; tidak membuat sesi LIVE atau mengirim video.", "Creator": "Kreator", "Viewers": "Penonton", "Likes received": "Suka Diterima", "Recent LIVE Activity": "Aktivitas LIVE Terbaru", "events": "peristiwa", "No activity yet. Connect the monitor to an account that is currently LIVE to view comments and interactions.": "Belum ada aktivitas. Hubungkan pemantauan ke akun yang sedang LIVE untuk melihat komentar dan interaksi.", "TikTok user": "Pengguna TikTok", "Unable to load TikTok monitoring status.": "Tidak dapat memuat status pemantauan TikTok.", "Failed to connect to TikTok LIVE.": "Gagal terhubung ke TikTok LIVE.", "Failed to disconnect TikTok monitoring.": "Gagal memutuskan pemantauan TikTok."}
};
function translateTikTokMonitorText(value, language = "en") {
  if (typeof value !== "string") return value;
  return TIKTOK_MONITOR_TRANSLATIONS[language]?.[value] ?? value;
}

const statusLabel = {
  idle: "Not connected",
  connecting: "Connecting",
  connected: "Connected",
  disconnected: "Disconnected",
  ended: "LIVE ended",
  stopped: "Stopped",
  stopping: "Disconnecting",
  error: "Connection error",
};

function EventIcon({ type }) {
  const common = "h-4 w-4";
  if (type === "chat") return <MessageCircle className={common} />;
  if (type === "gift") return <Gift className={common} />;
  if (type === "like") return <Heart className={common} />;
  if (type === "share") return <Share2 className={common} />;
  if (type === "follow" || type === "member") return <UserPlus className={common} />;
  return <Activity className={common} />;
}

export default function TikTokLiveMonitor() {
  const { language } = useLanguage();
  const tr = (value) => translateTikTokMonitorText(value, language);
  const locale = language === "id" ? "id-ID" : "en-US";
  const [username, setUsername] = useState("");
  const [monitor, setMonitor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const response = await api.getTikTokMonitorStatus();
      if (response.success) {
        setMonitor(response.data);
        if (response.data?.username) setUsername(response.data.username);
        setError("");
      }
    } catch (err) {
      setError(err.message || tr("Unable to load TikTok monitoring status."));
    } finally {
      setLoading(false);
    }
  }, [language]);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 2500);
    return () => clearInterval(timer);
  }, [refresh]);

  const connect = async (event) => {
    event.preventDefault();
    setActionLoading(true);
    setError("");
    try {
      const response = await api.connectTikTokMonitor(username.trim());
      setMonitor(response.data);
    } catch (err) {
      setError(err.message || tr("Failed to connect to TikTok LIVE."));
      await refresh();
    } finally {
      setActionLoading(false);
    }
  };

  const disconnect = async () => {
    setActionLoading(true);
    setError("");
    try {
      const response = await api.disconnectTikTokMonitor();
      setMonitor(response.data);
    } catch (err) {
      setError(err.message || tr("Failed to disconnect TikTok monitoring."));
    } finally {
      setActionLoading(false);
    }
  };

  const connected = monitor?.status === "connected";
  const events = Array.isArray(monitor?.events) ? monitor.events : [];

  return (
    <section className="rounded-xl border border-white/[0.06] bg-[#12151C] p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06]">
            <Radio className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-white">TikTok LIVE Monitor</h2>
            <p className="mt-0.5 text-xs text-gray-500">{tr("Realtime public LIVE activity · independent from RTMP forwarding")}</p>
          </div>
        </div>
        <span className={`inline-flex items-center gap-2 self-start rounded-full border px-3 py-1.5 text-xs ${connected ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400" : "border-white/10 bg-white/[0.03] text-gray-400"}`}>
          {connected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
          {tr(statusLabel[monitor?.status] || (loading ? "Loading status" : "Not connected"))}
        </span>
      </div>

      <form onSubmit={connect} className="flex flex-col gap-2 sm:flex-row">
        <input
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder={tr("TikTok username, e.g. @username")}
          disabled={actionLoading || connected}
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white outline-none placeholder:text-gray-600 focus:border-violet-500/50 disabled:opacity-60"
        />
        {!connected ? (
          <button type="submit" disabled={actionLoading || !username.trim()} className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50">
            {actionLoading ? tr("Connecting...") : tr("Connect Monitor")}
          </button>
        ) : (
          <button type="button" onClick={disconnect} disabled={actionLoading} className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-300 hover:bg-red-500/20 disabled:opacity-50">
            {actionLoading ? tr("Disconnecting...") : tr("Disconnect")}
          </button>
        )}
        <button type="button" onClick={refresh} disabled={loading || actionLoading} title={tr("Refresh")} className="flex items-center justify-center rounded-lg border border-white/10 px-3 py-2.5 text-gray-400 hover:bg-white/5 disabled:opacity-50">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      </form>

      <p className="mt-2 text-xs text-gray-500">{tr("Send video from OBS to the RTMP source in your MultiStreams account. This feature only reads public LIVE activity; it does not create a LIVE session or send video.")}</p>
      {error && <div className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</div>}
      {monitor?.error && !error && <div className="mt-3 rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">{monitor.error}</div>}

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-white/[0.06] bg-black/10 p-3">
          <p className="text-xs text-gray-500">{tr("Creator")}</p>
          <p className="mt-1 truncate text-sm font-medium text-white">{monitor?.username ? `@${monitor.username}` : "—"}</p>
        </div>
        <div className="rounded-lg border border-white/[0.06] bg-black/10 p-3">
          <p className="text-xs text-gray-500">{tr("Viewers")}</p>
          <p className="mt-1 text-sm font-semibold text-white">{Number.isFinite(monitor?.viewerCount) ? monitor.viewerCount.toLocaleString(locale) : "—"}</p>
        </div>
        <div className="col-span-2 rounded-lg border border-white/[0.06] bg-black/10 p-3 sm:col-span-1">
          <p className="text-xs text-gray-500">{tr("Likes received")}</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-white"><Heart className="h-3.5 w-3.5 text-pink-400" />{Number(monitor?.totalLikes || 0).toLocaleString(locale)}</p>
        </div>
      </div>

      <div className="mt-5 border-t border-white/[0.06] pt-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">{tr("Recent LIVE Activity")}</h3>
          <span className="text-xs text-gray-500">{events.length} {tr("events")}</span>
        </div>
        {events.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/10 px-4 py-7 text-center text-xs text-gray-500">{tr("No activity yet. Connect the monitor to an account that is currently LIVE to view comments and interactions.")}</div>
        ) : (
          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {events.map((item) => (
              <div key={item.id} className="flex items-start gap-3 rounded-lg border border-white/[0.04] bg-white/[0.02] px-3 py-2.5">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-violet-300"><EventIcon type={item.type} /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-xs font-medium text-gray-200">{item.nickname || item.username || tr("TikTok user")}</span>
                    <span className="rounded bg-white/[0.05] px-1.5 py-0.5 text-[10px] uppercase text-gray-500">{item.type}</span>
                    <span className="ml-auto text-[10px] text-gray-600">{new Date(item.createdAt).toLocaleTimeString(locale)}</span>
                  </div>
                  <p className="mt-1 break-words text-xs text-gray-400">{item.type === "chat" ? item.message : item.message}{item.value && item.type !== "roomUser" ? ` × ${item.value}` : ""}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
