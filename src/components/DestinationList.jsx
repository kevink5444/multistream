
import { useLanguage } from "../contexts/LanguageContext";
import { useEffect, useState } from "react";

import {
  Radio,
  MoreHorizontal,
  CheckCircle2,
  AlertCircle,
  Clock,
  Settings2,
  ExternalLink,
  Activity,
  Plus,
  RefreshCw,
  X,
  Save,
  Trash2,
  Pencil,
  Loader2,
} from "lucide-react";

import {
  FaYoutube,
  FaTwitch,
  FaFacebook,
} from "react-icons/fa";

import { api } from "../services/api";



const translateText = (value, language) => language === "id" ? ({"Success": "Berhasil", "Warning": "Peringatan", "Warnings": "Peringatan", "Error": "Kesalahan", "Errors": "Kesalahan", "Info": "Informasi", "All": "Semua", "Stable": "Stabil", "Live": "Live", "Edit": "Ubah", "Remove": "Hapus", "Cancel": "Batal", "Saving...": "Menyimpan...", "Save Changes": "Simpan Perubahan", "Add Destination": "Tambah Tujuan Streaming", "Edit Destination": "Ubah Tujuan Streaming", "Update your destination configuration": "Perbarui konfigurasi tujuan streaming Anda", "Add a new streaming destination": "Tambahkan tujuan streaming baru", "Destination name is required.": "Nama tujuan streaming wajib diisi.", "Server URL is required.": "URL server wajib diisi.", "Stream Key is required.": "Stream Key wajib diisi.", "Hide Stream Key": "Sembunyikan Stream Key", "Show Stream Key": "Tampilkan Stream Key", "Stream Key is hidden. Leave this field empty to keep the current key.": "Stream Key disembunyikan. Kosongkan kolom ini untuk mempertahankan key saat ini.", "Stream Key will be stored securely in your backend configuration.": "Stream Key akan disimpan dengan aman dalam konfigurasi backend Anda.", "Destination configuration is saved to the MultiStreams backend. Streaming connection status is monitored separately by the streaming engine.": "Konfigurasi tujuan streaming disimpan di backend MultiStreams. Status koneksi streaming dipantau secara terpisah oleh mesin streaming.", "Invalid destination data received from server.": "Data tujuan streaming yang diterima dari server tidak valid.", "Failed to load destinations.": "Gagal memuat tujuan streaming.", "Failed to delete destination.": "Gagal menghapus tujuan streaming.", "Are you sure you want to remove": "Apakah Anda yakin ingin menghapus", "Streaming Destinations": "Tujuan Streaming", "Manage all your streaming platforms from one place": "Kelola semua platform streaming Anda dari satu tempat", "Refresh": "Muat Ulang", "Ready": "Siap", "Disabled": "Nonaktif", "Needs Configuration": "Perlu Konfigurasi", "Total": "Total", "Loading destinations...": "Memuat tujuan streaming...", "No destinations available": "Belum ada tujuan streaming", "Add your first streaming destination to get started.": "Tambahkan tujuan streaming pertama Anda untuk memulai.", "Destination configuration is managed by the MultiStreams backend.": "Konfigurasi tujuan streaming dikelola oleh backend MultiStreams.", "More options for": "Opsi lainnya untuk", "Delete": "Hapus", "Server URL": "URL Server", "Stream Key": "Stream Key", "Not configured": "Belum dikonfigurasi", "CPU Usage": "Penggunaan CPU", "Upload Bandwidth": "Bandwidth Unggah", "Stream Bitrate": "Bitrate Streaming", "Performance Overview": "Ringkasan Performa", "Real-time streaming metrics": "Metrik streaming real-time", "Live simulation": "Simulasi live", "Updated every 2 seconds": "Diperbarui setiap 2 detik", "Show less activity": "Tampilkan lebih sedikit aktivitas", "View all activity": "Lihat semua aktivitas", "No activities found": "Tidak ada aktivitas", "There are no activities in this category.": "Tidak ada aktivitas dalam kategori ini.", "Activity Log": "Log Aktivitas", "Recent system activities": "Aktivitas sistem terbaru", "Reset activity filter": "Atur ulang filter aktivitas", "Getting Started": "Memulai", "Sources": "Sumber", "Destinations": "Tujuan Streaming", "Live Sessions": "Sesi Live", "Analytics": "Analitik", "Settings": "Pengaturan", "Getting Started with MultiStreams": "Memulai dengan MultiStreams", "Learn the basics of MultiStreams and how to prepare your first streaming session.": "Pelajari dasar-dasar MultiStreams dan cara menyiapkan sesi streaming pertama Anda.", "Open the Dashboard to monitor your application status.": "Buka Dashboard untuk memantau status aplikasi.", "Add your video and audio sources through the Sources menu.": "Tambahkan sumber video dan audio melalui menu Sources.", "Configure your streaming platforms through Destinations.": "Atur platform streaming melalui Destinations.", "Create a Live Session and select the sources and destinations you want to use.": "Buat sesi Live dan pilih sumber serta tujuan streaming yang ingin digunakan.", "Start your streaming session when everything is ready.": "Mulai sesi streaming setelah semuanya siap.", "How to Add a Stream Source": "Cara Menambahkan Sumber Streaming", "Learn how to add cameras, screen captures, video files, and audio sources.": "Pelajari cara menambahkan kamera, tangkapan layar, file video, dan sumber audio.", "Open the Sources menu from the sidebar.": "Buka menu Sources dari sidebar.", "Click Add Source.": "Klik Add Source.", "Choose the source type you want to add.": "Pilih jenis sumber yang ingin ditambahkan.", "Enter a source name.": "Masukkan nama sumber.", "Configure the source settings.": "Atur konfigurasi sumber.", "Save your source configuration.": "Simpan konfigurasi sumber Anda.", "Configure Streaming Destinations": "Mengatur Tujuan Streaming", "Connect your streaming platforms and configure destination settings.": "Hubungkan platform streaming dan atur konfigurasi tujuan streaming.", "Open the Destinations page.": "Buka halaman Destinations.", "Click Add Destination.": "Klik Add Destination.", "Choose your preferred streaming platform.": "Pilih platform streaming yang diinginkan.", "Enter the RTMP server URL.": "Masukkan URL server RTMP.", "Enter your stream key.": "Masukkan Stream Key Anda.", "Save your destination configuration.": "Simpan konfigurasi tujuan streaming.", "Test the connection before starting your stream.": "Uji koneksi sebelum memulai streaming.", "Create and Start a Live Session": "Membuat dan Memulai Sesi Live", "Learn how to combine multiple sources and destinations into one session.": "Pelajari cara menggabungkan beberapa sumber dan tujuan streaming dalam satu sesi.", "Open Live Sessions.": "Buka Live Sessions.", "Click Create Session.": "Klik Create Session.", "Enter a session name.": "Masukkan nama sesi.", "Select your streaming sources.": "Pilih sumber streaming Anda.", "Select one or more destinations.": "Pilih satu atau beberapa tujuan streaming.", "Review your configuration.": "Periksa kembali konfigurasi Anda.", "Create the session.": "Buat sesi.", "Click Start Streaming.": "Klik Start Streaming.", "Understanding Streaming Analytics": "Memahami Analitik Streaming", "Understand bitrate, FPS, CPU usage, and memory utilization.": "Pahami bitrate, FPS, penggunaan CPU, dan penggunaan memori.", "CPU Usage measures processor utilization.": "CPU Usage mengukur tingkat penggunaan prosesor.", "Memory Usage shows system memory consumption.": "Memory Usage menunjukkan penggunaan memori sistem.", "Bitrate measures the amount of video data transmitted per second.": "Bitrate mengukur jumlah data video yang dikirim setiap detik.", "FPS indicates how many video frames are transmitted per second.": "FPS menunjukkan jumlah frame video yang dikirim setiap detik.", "Monitor these values to identify streaming performance problems.": "Pantau nilai-nilai ini untuk mengidentifikasi masalah performa streaming.", "Configure Video and Audio Settings": "Mengatur Pengaturan Video dan Audio", "Adjust resolution, frame rate, encoder, bitrate, and audio settings.": "Sesuaikan resolusi, frame rate, encoder, bitrate, dan pengaturan audio.", "Open Settings.": "Buka Settings.", "Choose the Video tab to configure resolution and FPS.": "Pilih tab Video untuk mengatur resolusi dan FPS.", "Select the video encoder and encoding preset.": "Pilih encoder video dan preset encoding.", "Adjust the bitrate and keyframe interval.": "Sesuaikan bitrate dan interval keyframe.", "Open the Audio tab to configure audio bitrate and sample rate.": "Buka tab Audio untuk mengatur bitrate audio dan sample rate.", "Open Performance to configure optimization options.": "Buka Performance untuk mengatur opsi optimasi.", "Click Save Changes.": "Klik Save Changes.", "What is MultiStreams?": "Apa itu MultiStreams?", "MultiStreams is an application concept designed to manage streaming sources, destinations, sessions, and performance monitoring from a centralized interface.": "MultiStreams adalah aplikasi yang dirancang untuk mengelola sumber streaming, tujuan streaming, sesi, dan pemantauan performa melalui satu antarmuka terpusat.", "Can I stream to multiple platforms simultaneously?": "Apakah saya bisa melakukan streaming ke beberapa platform sekaligus?", "The application interface is designed to support multiple destinations in one streaming session. Actual simultaneous streaming functionality will be implemented during backend development.": "Antarmuka aplikasi dirancang untuk mendukung beberapa tujuan dalam satu sesi streaming. Fungsionalitas streaming simultan akan diterapkan pada tahap pengembangan backend.", "Why is my destination connection failing?": "Mengapa koneksi tujuan streaming saya gagal?", "Check your RTMP server URL, stream key, internet connection, and destination configuration. Make sure the streaming platform is ready to receive your broadcast.": "Periksa URL server RTMP, Stream Key, koneksi internet, dan konfigurasi tujuan streaming. Pastikan platform streaming siap menerima siaran Anda.", "What bitrate should I use?": "Berapa bitrate yang sebaiknya saya gunakan?", "The recommended bitrate depends on your output resolution, frame rate, platform requirements, and available upload bandwidth. Avoid using a bitrate that exceeds your stable upload capacity.": "Bitrate yang disarankan bergantung pada resolusi output, frame rate, persyaratan platform, dan bandwidth unggah yang tersedia. Hindari bitrate yang melebihi kapasitas unggah stabil Anda.", "Why is my CPU usage high?": "Mengapa penggunaan CPU saya tinggi?", "High CPU usage may be caused by encoding settings, multiple active streams, high resolution, high frame rate, or other running applications.": "Penggunaan CPU yang tinggi dapat disebabkan oleh pengaturan encoding, beberapa streaming aktif, resolusi tinggi, frame rate tinggi, atau aplikasi lain yang sedang berjalan.", "What is the difference between FPS and bitrate?": "Apa perbedaan FPS dan bitrate?", "FPS measures the number of frames transmitted per second. Bitrate measures the amount of data transmitted per second. Both affect stream quality and bandwidth requirements.": "FPS mengukur jumlah frame yang dikirim setiap detik. Bitrate mengukur jumlah data yang dikirim setiap detik. Keduanya memengaruhi kualitas streaming dan kebutuhan bandwidth.", "Are the current streaming features fully functional?": "Apakah seluruh fitur streaming saat ini sudah berfungsi sepenuhnya?", "The current project is still in frontend development. Some dashboard metrics, stream controls, and configuration features use simulated data and will be connected to the actual streaming backend later.": "Proyek saat ini masih dalam tahap pengembangan frontend. Beberapa metrik dashboard, kontrol streaming, dan fitur konfigurasi masih menggunakan data simulasi dan akan dihubungkan ke backend streaming sebenarnya pada tahap berikutnya.", "Search Results": "Hasil Pencarian", "Documentation": "Dokumentasi", "Browse our guides and tutorials": "Jelajahi panduan dan tutorial kami", "No articles found": "Artikel tidak ditemukan", "Try searching with different keywords.": "Coba gunakan kata kunci lain.", "Frequently Asked Questions": "Pertanyaan yang Sering Diajukan", "Answers to common questions.": "Jawaban untuk pertanyaan umum.", "Troubleshooting": "Pemecahan Masalah", "Check whether your source is enabled.": "Periksa apakah sumber Anda sudah diaktifkan.", "Verify your RTMP server URL and stream key.": "Pastikan URL server RTMP dan Stream Key sudah benar.", "Check your upload bandwidth.": "Periksa bandwidth unggah Anda.", "Reduce bitrate if your connection is unstable.": "Kurangi bitrate jika koneksi Anda tidak stabil.", "Monitor CPU and memory usage.": "Pantau penggunaan CPU dan memori.", "Need More Help?": "Butuh Bantuan Lebih Lanjut?", "More support options will be available in future releases.": "Pilihan dukungan lainnya akan tersedia pada rilis mendatang.", "MultiStreams Documentation": "Dokumentasi MultiStreams", "Close": "Tutup", "Connecting Facebook": "Menghubungkan Facebook", "Facebook Connected Successfully": "Facebook Berhasil Terhubung", "Authentication completed successfully.": "Autentikasi berhasil diselesaikan.", "This tab will close automatically.": "Tab ini akan tertutup secara otomatis.", "Connection Failed": "Koneksi Gagal", "Return to MultiStreams": "Kembali ke MultiStreams", "Connecting to Facebook": "Menghubungkan ke Facebook", "MultiStreams is preparing your Facebook authentication.": "MultiStreams sedang menyiapkan autentikasi Facebook.", "Redirecting to Facebook...": "Mengalihkan ke Facebook...", "MultiStreams OAuth Authentication": "Autentikasi OAuth MultiStreams", "Connecting YouTube": "Menghubungkan YouTube", "YouTube Connected Successfully": "YouTube Berhasil Terhubung", "Connecting to YouTube": "Menghubungkan ke YouTube", "MultiStreams is preparing your YouTube authentication.": "MultiStreams sedang menyiapkan autentikasi YouTube.", "Redirecting to Google...": "Mengalihkan ke Google...", "Creating YouTube Live": "Membuat YouTube Live", "Please wait while your Live Control Room is being prepared.": "Harap tunggu sementara Live Control Room Anda sedang disiapkan.", "Verifying Facebook connection...": "Memverifikasi koneksi Facebook...", "Facebook connection failed or was cancelled. Please try again.": "Koneksi Facebook gagal atau dibatalkan. Silakan coba kembali.", "Facebook account successfully connected to MultiStreams.": "Akun Facebook berhasil terhubung dengan MultiStreams.", "Facebook connection was not completed. Please try again.": "Koneksi Facebook belum berhasil. Silakan coba kembali.", "An error occurred while verifying the Facebook connection.": "Terjadi kesalahan saat memverifikasi koneksi Facebook.", "Verifying YouTube connection...": "Memverifikasi koneksi YouTube...", "YouTube account successfully connected to MultiStreams.": "Akun YouTube berhasil terhubung dengan MultiStreams.", "YouTube connection was not completed. Please try again.": "Koneksi YouTube belum berhasil. Silakan coba kembali.", "An error occurred while verifying the YouTube connection.": "Terjadi kesalahan saat memverifikasi koneksi YouTube.", "Bandwidth": "Bandwidth", "Experiencing streaming problems? Check your sources, destination configuration, network connection, and streaming settings before starting a session.": "Mengalami masalah streaming? Periksa sumber, konfigurasi tujuan streaming, koneksi jaringan, dan pengaturan streaming sebelum memulai sesi.", "Configured": "Dikonfigurasi", "Connecting": "Menghubungkan", "Connected": "Terhubung", "Failed": "Gagal", "Just now": "Baru saja", "2 minutes ago": "2 menit yang lalu", "3 minutes ago": "3 menit yang lalu", "5 minutes ago": "5 menit yang lalu", "8 minutes ago": "8 menit yang lalu", "Failed to save destination.": "Gagal menyimpan tujuan streaming."}[value] || value) : value;
/* =========================================================
   PLATFORM CONFIGURATION
   ========================================================= */

const platformConfig = {
  youtube: {
    label: "YouTube",
    icon: FaYoutube,
    iconColor: "text-red-500",
    backgroundColor: "bg-red-500/10",
  },

  twitch: {
    label: "Twitch",
    icon: FaTwitch,
    iconColor: "text-purple-500",
    backgroundColor: "bg-purple-500/10",
  },

  facebook: {
    label: "Facebook",
    icon: FaFacebook,
    iconColor: "text-blue-500",
    backgroundColor: "bg-blue-500/10",
  },

  rtmp: {
    label: "Custom RTMP",
    icon: Radio,
    iconColor: "text-slate-400",
    backgroundColor: "bg-slate-500/10",
  },
};

/* =========================================================
   STATUS CONFIGURATION
   ========================================================= */

const destinationStatusConfig = {
  disabled: {
    label: "Disabled",
    icon: AlertCircle,
    className:
      "bg-slate-500/10 text-slate-400 border-slate-500/20",
  },

  pending: {
    label: "Ready",
    icon: CheckCircle2,
    className:
      "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  },

  ready: {
    label: "Ready",
    icon: CheckCircle2,
    className:
      "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  },

  configured: {
    label: "Configured",
    icon: CheckCircle2,
    className:
      "bg-blue-500/10 text-blue-400 border-blue-500/20",
  },

  needs_configuration: {
    label: "Needs Configuration",
    icon: AlertCircle,
    className:
      "bg-amber-500/10 text-amber-400 border-amber-500/20",
  },

  connecting: {
    label: "Connecting",
    icon: Clock,
    className:
      "bg-amber-500/10 text-amber-400 border-amber-500/20",
  },

  connected: {
    label: "Connected",
    icon: CheckCircle2,
    className:
      "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  },

  failed: {
    label: "Failed",
    icon: AlertCircle,
    className:
      "bg-red-500/10 text-red-400 border-red-500/20",
  },
};

/* =========================================================
   HELPERS
   ========================================================= */

function getPlatformConfig(platform) {
  const normalizedPlatform = String(platform || "")
    .toLowerCase()
    .trim();

  return (
    platformConfig[normalizedPlatform] ||
    platformConfig.rtmp
  );
}

function getDestinationStatus(destination) {
  const status = String(destination.status || "")
    .toLowerCase()
    .trim();

  if (status === "disabled") {
    return "disabled";
  }

  if (status === "connected") {
    return "connected";
  }

  if (status === "connecting") {
    return "connecting";
  }

  if (status === "reconnecting") {
    return "connecting";
  }

  if (status === "failed") {
    return "failed";
  }

  if (status === "ready") {
    return "ready";
  }

  if (status === "configured") {
    return "configured";
  }

  if (status === "pending") {
    return "pending";
  }

  if (!destination.streamUrl || !destination.streamKey) {
    return "needs_configuration";
  }

  return "ready";
}

function getDestinationDisplayStatus(destination) {
  const status = getDestinationStatus(destination);

  return (
    destinationStatusConfig[status] ||
    destinationStatusConfig.needs_configuration
  );
}

/* =========================================================
   STATUS BADGE
   ========================================================= */

function DestinationStatusBadge({ destination }) {
  const { language } = useLanguage();
  const statusConfig =
    getDestinationDisplayStatus(destination);

  const StatusIcon = statusConfig.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${statusConfig.className}`}
    >
      <StatusIcon size={13} />

      {translateText(statusConfig.label, language)}
    </span>
  );
}

/* =========================================================
   DESTINATION FORM MODAL
   ========================================================= */

function DestinationModal({
  destination,
  onClose,
  onSave,
  loading,
}) {
  const { language } = useLanguage();
  const isEditing = Boolean(destination);

  const [name, setName] = useState(
    destination?.name || ""
  );

  const [platform, setPlatform] = useState(
    destination?.platform || "youtube"
  );

  const [streamUrl, setStreamUrl] = useState(
    destination?.streamUrl || ""
  );

  const [streamKey, setStreamKey] = useState("");

  const [showStreamKey, setShowStreamKey] =
    useState(false);

  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!name.trim()) {
      setError(translateText("Destination name is required.", language));
      return;
    }

    if (!streamUrl.trim()) {
      setError(translateText("Server URL is required.", language));
      return;
    }

    if (!isEditing && !streamKey.trim()) {
      setError(translateText("Stream Key is required.", language));
      return;
    }

    const payload = {
      name: name.trim(),
      platform,
      streamUrl: streamUrl.trim(),
    };

    /*
     * When editing:
     * Stream Key is optional.
     * Empty input means preserve the existing key.
     */
    if (streamKey.trim()) {
      payload.streamKey = streamKey.trim();
    }

    /*
     * New destination status
     */
    if (!isEditing) {
      payload.status = "pending";
    }

    try {
      await onSave(payload);
    } catch (err) {
      setError(err.message || translateText("Failed to save destination.", language));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#15151e] shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/5 p-5">

          <div>
            <h2 className="text-base font-semibold text-white">
              {isEditing
                ? translateText("Edit Destination", language)
                : translateText("Add Destination", language)}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {isEditing
                ? translateText("Update your destination configuration", language)
                : translateText("Add a new streaming destination", language)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <X size={18} />
          </button>

        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 p-5"
        >

          {/* Destination Name */}
          <div>
            <label className="mb-2 block text-xs font-medium text-slate-400">
              Destination Name
            </label>

            <input
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder={language === "id" ? "Channel YouTube Saya" : "My YouTube Channel"}
              disabled={loading}
              className="w-full rounded-lg border border-white/10 bg-[#1c1c27] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-violet-500/50"
            />
          </div>

          {/* Platform */}
          <div>
            <label className="mb-2 block text-xs font-medium text-slate-400">
              Platform
            </label>

            <select
              value={platform}
              onChange={(event) =>
                setPlatform(event.target.value)
              }
              disabled={loading}
              className="w-full rounded-lg border border-white/10 bg-[#1c1c27] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500/50"
            >
              <option value="youtube">YouTube</option>
              <option value="twitch">Twitch</option>
              <option value="facebook">Facebook</option>
              <option value="rtmp">Custom RTMP</option>
            </select>
          </div>

          {/* Server URL */}
          <div>
            <label className="mb-2 block text-xs font-medium text-slate-400">
              {translateText("Server URL", language)}
            </label>

            <input
              type="text"
              value={streamUrl}
              onChange={(event) =>
                setStreamUrl(event.target.value)
              }
              placeholder="rtmp://server.example.com/live"
              disabled={loading}
              className="w-full rounded-lg border border-white/10 bg-[#1c1c27] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-violet-500/50"
            />
          </div>

          {/* Stream Key */}
          <div>
            <label className="mb-2 block text-xs font-medium text-slate-400">
              {translateText("Stream Key", language)}
            </label>

            <div className="relative">
              <input
                type={showStreamKey ? "text" : "password"}
                value={streamKey}
                onChange={(event) =>
                  setStreamKey(event.target.value)
                }
                placeholder={
                  isEditing
                    ? (language === "id" ? "Kosongkan untuk mempertahankan Stream Key saat ini" : "Leave blank to keep existing Stream Key")
                    : (language === "id" ? "Masukkan Stream Key" : "Enter Stream Key")
                }
                disabled={loading}
                className="w-full rounded-lg border border-white/10 bg-[#1c1c27] px-3 py-2.5 pr-12 text-sm text-white outline-none placeholder:text-slate-600 focus:border-violet-500/50"
              />

              <button
                type="button"
                onClick={() =>
                  setShowStreamKey((previous) => !previous)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
                title={
                  showStreamKey
                    ? (language === "id" ? "Sembunyikan Stream Key" : "Hide Stream Key")
                    : (language === "id" ? "Tampilkan Stream Key" : "Show Stream Key")
                }
              >
                <ExternalLink size={15} />
              </button>
            </div>

            <p className="mt-1 text-[10px] text-slate-500">
              {isEditing
                ? translateText("Stream Key is hidden. Leave this field empty to keep the current key.", language)
                : translateText("Stream Key will be stored securely in your backend configuration.", language)}
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
              <p className="text-xs text-red-400">
                {error}
              </p>
            </div>
          )}

          {/* Notice */}
          <div className="rounded-lg border border-violet-500/10 bg-violet-500/5 p-3">
            <p className="text-xs leading-relaxed text-slate-400">
              Destination configuration is saved to the MultiStreams backend.
              Streaming connection status is monitored separately by the streaming engine.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex gap-2 pt-2">

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-slate-300 transition hover:bg-white/[0.07]"
            >
              {translateText("Cancel", language)}
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2
                    size={14}
                    className="animate-spin"
                  />

                  Saving...
                </>
              ) : (
                <>
                  <Save size={14} />

                  {isEditing
                    ? translateText("Save Changes", language)
                    : translateText("Add Destination", language)}
                </>
              )}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}

/* =========================================================
   DESTINATION CARD
   ========================================================= */

function DestinationCard({
  destination,
  onEdit,
  onDelete,
}) {
  const { language } = useLanguage();
  const config = getPlatformConfig(
    destination.platform
  );

  const DestinationIcon = config.icon;

  const [menuOpen, setMenuOpen] = useState(false);

  const status = getDestinationStatus(destination);

  return (
    <div className="group rounded-xl border border-white/5 bg-[#15151e] p-4 transition-all duration-200 hover:border-white/10 hover:bg-[#191923]">

      {/* Header */}
      <div className="flex items-start justify-between gap-3">

        <div className="flex items-center gap-3">

          {/* Platform Icon */}
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${config.backgroundColor}`}
          >
            <DestinationIcon
              className={config.iconColor}
              size={22}
            />
          </div>

          {/* Information */}
          <div>
            <h3 className="text-sm font-semibold text-white">
              {destination.name}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              {translateText(config.label, language)}
            </p>
          </div>

        </div>

        {/* Menu */}
        <div className="relative">

          <button
            type="button"
            onClick={() =>
              setMenuOpen((previous) => !previous)
            }
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white/5 hover:text-white"
            aria-label={`More options for ${destination.name}`}
          >
            <MoreHorizontal size={18} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-9 z-20 w-40 overflow-hidden rounded-lg border border-white/10 bg-[#1c1c27] shadow-xl">

              <button
                type="button"
                onClick={() => {
                  onEdit(destination);
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-xs text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                <Settings2 size={14} />
                {translateText("Edit", language)}
              </button>

              <button
                type="button"
                onClick={() => {
                  onDelete(destination);
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 border-t border-white/5 px-3 py-2.5 text-left text-xs text-red-400 transition hover:bg-red-500/5"
              >
                <Trash2 size={14} />
                {translateText("Remove", language)}
              </button>

            </div>
          )}

        </div>

      </div>

      {/* Status */}
      <div className="mt-4 flex items-center justify-between">

        <DestinationStatusBadge
          destination={destination}
        />

        {status === "connected" && (
          <div className="flex items-center gap-1.5 text-xs text-emerald-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Live
          </div>
        )}

      </div>

      {/* Destination Configuration */}
      <div className="mt-4 space-y-3 border-t border-white/5 pt-4">

        {/* Server URL */}
        <div>
          <p className="text-[10px] uppercase tracking-wider text-slate-500">
            {translateText("Server URL", language)}
          </p>

          <p className="mt-1 break-all rounded-lg border border-white/5 bg-black/20 px-3 py-2 text-xs text-slate-300">
            {destination.streamUrl || translateText("Not configured", language)}
          </p>
        </div>

        {/* Stream Key */}
        <div>
          <p className="text-[10px] uppercase tracking-wider text-slate-500">
            {translateText("Stream Key", language)}
          </p>

          <p className="mt-1 rounded-lg border border-white/5 bg-black/20 px-3 py-2 text-xs text-slate-300">
            {destination.streamKey
              ? "••••••••••••••••"
              : translateText("Not configured", language)}
          </p>
        </div>

      </div>

      {/* Actions */}
      <div className="mt-4 flex gap-2 border-t border-white/5 pt-4">

        <button
          type="button"
          onClick={() => onEdit(destination)}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/[0.07] hover:text-white"
        >
          <Pencil size={14} />
          {translateText("Edit Destination", language)}
        </button>

        <button
          type="button"
          onClick={() => onDelete(destination)}
          className="flex items-center justify-center rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2 text-slate-400 transition hover:bg-red-500/5 hover:text-red-400"
          aria-label={`Delete ${destination.name}`}
        >
          <Trash2 size={14} />
        </button>

      </div>

    </div>
  );
}

/* =========================================================
   DESTINATION LIST
   ========================================================= */

function DestinationList() {
  const { language } = useLanguage();
  const [destinations, setDestinations] = useState([]);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);

  const [selectedDestination, setSelectedDestination] =
    useState(null);

  /* =========================================================
     FETCH DESTINATIONS
     ========================================================= */

  const fetchDestinations = async () => {
    try {
      setError("");

      const response = await api.getDestinations();

      const destinationData = response.data;

      if (!Array.isArray(destinationData)) {
        throw new Error(
          "Invalid destination data received from server."
        );
      }

      setDestinations(destinationData);
    } catch (err) {
      console.error(
        "[DestinationList] Failed to fetch destinations:",
        err
      );

      setError(
        err.message || translateText("Failed to load destinations.", language)
      );
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     INITIAL FETCH
     ========================================================= */

  useEffect(() => {
    fetchDestinations();
  }, []);

  /* =========================================================
     SUMMARY
     ========================================================= */

  const disabledDestinations = destinations.filter(
    (destination) =>
      getDestinationStatus(destination) === "disabled"
  );

  const readyDestinations = destinations.filter(
    (destination) =>
      ["ready", "pending", "configured"].includes(
        getDestinationStatus(destination)
      )
  );

  const needsConfigurationDestinations =
    destinations.filter(
      (destination) =>
        getDestinationStatus(destination) ===
        "needs_configuration"
    );

  const totalDestinations = destinations.length;

  /* =========================================================
     ADD / UPDATE DESTINATION
     ========================================================= */

  const handleSaveDestination = async (payload) => {
    setSaving(true);

    try {
      if (selectedDestination) {
        await api.updateDestination(
          selectedDestination.id,
          payload
        );
      } else {
        await api.createDestination(payload);
      }

      await fetchDestinations();

      setModalOpen(false);

      setSelectedDestination(null);
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     OPEN ADD MODAL
     ========================================================= */

  const handleAdd = () => {
    setSelectedDestination(null);
    setModalOpen(true);
  };

  /* =========================================================
     OPEN EDIT MODAL
     ========================================================= */

  const handleEdit = (destination) => {
    setSelectedDestination(destination);
    setModalOpen(true);
  };

  /* =========================================================
     DELETE DESTINATION
     ========================================================= */

  const handleDelete = async (destination) => {
    const confirmed = window.confirm(
      `${translateText("Are you sure you want to remove", language)} "${destination.name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await api.deleteDestination(destination.id);

      await fetchDestinations();
    } catch (err) {
      console.error(
        "[DestinationList] Delete failed:",
        err
      );

      setError(
        err.message || translateText("Failed to delete destination.", language)
      );
    }
  };

  /* =========================================================
     RENDER
     ========================================================= */

  return (
    <>
      <div className="rounded-2xl border border-white/5 bg-[#111118]">

        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-white/5 p-5 sm:flex-row sm:items-center sm:justify-between">

          <div>

            <div className="flex items-center gap-2">

              <h2 className="text-base font-semibold text-white">
                {translateText("Streaming Destinations", language)}
              </h2>

              <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-slate-400">
                {loading ? "..." : totalDestinations}
              </span>

            </div>

            <p className="mt-1 text-xs text-slate-500">
              {translateText("Manage all your streaming platforms from one place", language)}
            </p>

          </div>

          {/* Header Actions */}
          <div className="flex gap-2">

            <button
              type="button"
              onClick={fetchDestinations}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/[0.07] disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={loading ? "animate-spin" : ""}
              />

              {translateText("Refresh", language)}
            </button>

            <button
              type="button"
              onClick={handleAdd}
              className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-violet-500"
            >
              <Plus size={15} />

              {translateText("Add Destination", language)}
            </button>

          </div>

        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 gap-3 p-5 pb-0 sm:grid-cols-4">

          {/* Ready */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">

            <div className="flex items-center gap-2">
              <CheckCircle2
                size={15}
                className="text-emerald-400"
              />

              <span className="text-xs text-slate-500">
                {translateText("Ready", language)}
              </span>
            </div>

            <p className="mt-2 text-xl font-semibold text-white">
              {readyDestinations.length}
            </p>

          </div>

          {/* Disabled */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">

            <div className="flex items-center gap-2">
              <AlertCircle
                size={15}
                className="text-slate-400"
              />

              <span className="text-xs text-slate-500">
                {translateText("Disabled", language)}
              </span>
            </div>

            <p className="mt-2 text-xl font-semibold text-white">
              {disabledDestinations.length}
            </p>

          </div>

          {/* Needs Configuration */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">

            <div className="flex items-center gap-2">
              <Clock
                size={15}
                className="text-amber-400"
              />

              <span className="text-xs text-slate-500">
                {translateText("Needs Configuration", language)}
              </span>
            </div>

            <p className="mt-2 text-xl font-semibold text-white">
              {needsConfigurationDestinations.length}
            </p>

          </div>

          {/* Total */}
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">

            <div className="flex items-center gap-2">
              <Activity
                size={15}
                className="text-violet-400"
              />

              <span className="text-xs text-slate-500">
                {translateText("Total", language)}
              </span>
            </div>

            <p className="mt-2 text-xl font-semibold text-white">
              {totalDestinations}
            </p>

          </div>

        </div>

        {/* Error */}
        {error && (
          <div className="mx-5 mt-5 rounded-lg border border-red-500/20 bg-red-500/5 p-3">
            <div className="flex items-start gap-2">
              <AlertCircle
                size={15}
                className="mt-0.5 shrink-0 text-red-400"
              />

              <p className="text-xs text-red-400">
                {error}
              </p>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center gap-3 p-12">
            <Loader2
              size={20}
              className="animate-spin text-violet-400"
            />

            <p className="text-sm text-slate-400">
              {translateText("Loading destinations...", language)}
            </p>
          </div>
        )}

        {/* Destination Cards */}
        {!loading && destinations.length > 0 && (
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 xl:grid-cols-2">

            {destinations.map((destination) => (
              <DestinationCard
                key={destination.id}
                destination={destination}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}

          </div>
        )}

        {/* Empty State */}
        {!loading && destinations.length === 0 && !error && (
          <div className="p-10 text-center">

            <Radio
              size={32}
              className="mx-auto text-slate-600"
            />

            <h3 className="mt-3 text-sm font-medium text-white">
              {translateText("No destinations available", language)}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              {translateText("Add your first streaming destination to get started.", language)}
            </p>

            <button
              type="button"
              onClick={handleAdd}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-violet-500"
            >
              <Plus size={14} />

              {translateText("Add Destination", language)}
            </button>

          </div>
        )}

        {/* Footer */}
        <div className="flex items-center gap-2 border-t border-white/5 px-5 py-4">

          <Radio
            size={14}
            className="text-violet-400"
          />

          <p className="text-xs text-slate-500">
            {translateText("Destination configuration is managed by the MultiStreams backend.", language)}
          </p>

        </div>

      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <DestinationModal
          destination={selectedDestination}
          onClose={() => {
            setModalOpen(false);
            setSelectedDestination(null);
          }}
          onSave={handleSaveDestination}
          loading={saving}
        />
      )}
    </>
  );
}

export default DestinationList;
