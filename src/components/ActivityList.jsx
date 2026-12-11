
import { useLanguage } from "../contexts/LanguageContext";
import { useState } from "react";

import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Radio,
  Cpu,
  Video,
  Clock,
  MoreHorizontal,
  RefreshCw,
} from "lucide-react";



const translateText = (value, language) => language === "id" ? ({"Success": "Berhasil", "Warning": "Peringatan", "Warnings": "Peringatan", "Error": "Kesalahan", "Errors": "Kesalahan", "Info": "Informasi", "All": "Semua", "Stable": "Stabil", "Live": "Live", "Edit": "Ubah", "Remove": "Hapus", "Cancel": "Batal", "Saving...": "Menyimpan...", "Save Changes": "Simpan Perubahan", "Add Destination": "Tambah Tujuan Streaming", "Edit Destination": "Ubah Tujuan Streaming", "Update your destination configuration": "Perbarui konfigurasi tujuan streaming Anda", "Add a new streaming destination": "Tambahkan tujuan streaming baru", "Destination name is required.": "Nama tujuan streaming wajib diisi.", "Server URL is required.": "URL server wajib diisi.", "Stream Key is required.": "Stream Key wajib diisi.", "Hide Stream Key": "Sembunyikan Stream Key", "Show Stream Key": "Tampilkan Stream Key", "Stream Key is hidden. Leave this field empty to keep the current key.": "Stream Key disembunyikan. Kosongkan kolom ini untuk mempertahankan key saat ini.", "Stream Key will be stored securely in your backend configuration.": "Stream Key akan disimpan dengan aman dalam konfigurasi backend Anda.", "Destination configuration is saved to the MultiStreams backend. Streaming connection status is monitored separately by the streaming engine.": "Konfigurasi tujuan streaming disimpan di backend MultiStreams. Status koneksi streaming dipantau secara terpisah oleh mesin streaming.", "Invalid destination data received from server.": "Data tujuan streaming yang diterima dari server tidak valid.", "Failed to load destinations.": "Gagal memuat tujuan streaming.", "Failed to delete destination.": "Gagal menghapus tujuan streaming.", "Are you sure you want to remove": "Apakah Anda yakin ingin menghapus", "Streaming Destinations": "Tujuan Streaming", "Manage all your streaming platforms from one place": "Kelola semua platform streaming Anda dari satu tempat", "Refresh": "Muat Ulang", "Ready": "Siap", "Disabled": "Nonaktif", "Needs Configuration": "Perlu Konfigurasi", "Total": "Total", "Loading destinations...": "Memuat tujuan streaming...", "No destinations available": "Belum ada tujuan streaming", "Add your first streaming destination to get started.": "Tambahkan tujuan streaming pertama Anda untuk memulai.", "Destination configuration is managed by the MultiStreams backend.": "Konfigurasi tujuan streaming dikelola oleh backend MultiStreams.", "More options for": "Opsi lainnya untuk", "Delete": "Hapus", "Server URL": "URL Server", "Stream Key": "Stream Key", "Not configured": "Belum dikonfigurasi", "CPU Usage": "Penggunaan CPU", "Upload Bandwidth": "Bandwidth Unggah", "Stream Bitrate": "Bitrate Streaming", "Performance Overview": "Ringkasan Performa", "Real-time streaming metrics": "Metrik streaming real-time", "Live simulation": "Simulasi live", "Updated every 2 seconds": "Diperbarui setiap 2 detik", "Show less activity": "Tampilkan lebih sedikit aktivitas", "View all activity": "Lihat semua aktivitas", "No activities found": "Tidak ada aktivitas", "There are no activities in this category.": "Tidak ada aktivitas dalam kategori ini.", "Activity Log": "Log Aktivitas", "Recent system activities": "Aktivitas sistem terbaru", "Reset activity filter": "Atur ulang filter aktivitas", "Getting Started": "Memulai", "Sources": "Sumber", "Destinations": "Tujuan Streaming", "Live Sessions": "Sesi Live", "Analytics": "Analitik", "Settings": "Pengaturan", "Getting Started with MultiStreams": "Memulai dengan MultiStreams", "Learn the basics of MultiStreams and how to prepare your first streaming session.": "Pelajari dasar-dasar MultiStreams dan cara menyiapkan sesi streaming pertama Anda.", "Open the Dashboard to monitor your application status.": "Buka Dashboard untuk memantau status aplikasi.", "Add your video and audio sources through the Sources menu.": "Tambahkan sumber video dan audio melalui menu Sources.", "Configure your streaming platforms through Destinations.": "Atur platform streaming melalui Destinations.", "Create a Live Session and select the sources and destinations you want to use.": "Buat sesi Live dan pilih sumber serta tujuan streaming yang ingin digunakan.", "Start your streaming session when everything is ready.": "Mulai sesi streaming setelah semuanya siap.", "How to Add a Stream Source": "Cara Menambahkan Sumber Streaming", "Learn how to add cameras, screen captures, video files, and audio sources.": "Pelajari cara menambahkan kamera, tangkapan layar, file video, dan sumber audio.", "Open the Sources menu from the sidebar.": "Buka menu Sources dari sidebar.", "Click Add Source.": "Klik Add Source.", "Choose the source type you want to add.": "Pilih jenis sumber yang ingin ditambahkan.", "Enter a source name.": "Masukkan nama sumber.", "Configure the source settings.": "Atur konfigurasi sumber.", "Save your source configuration.": "Simpan konfigurasi sumber Anda.", "Configure Streaming Destinations": "Mengatur Tujuan Streaming", "Connect your streaming platforms and configure destination settings.": "Hubungkan platform streaming dan atur konfigurasi tujuan streaming.", "Open the Destinations page.": "Buka halaman Destinations.", "Click Add Destination.": "Klik Add Destination.", "Choose your preferred streaming platform.": "Pilih platform streaming yang diinginkan.", "Enter the RTMP server URL.": "Masukkan URL server RTMP.", "Enter your stream key.": "Masukkan Stream Key Anda.", "Save your destination configuration.": "Simpan konfigurasi tujuan streaming.", "Test the connection before starting your stream.": "Uji koneksi sebelum memulai streaming.", "Create and Start a Live Session": "Membuat dan Memulai Sesi Live", "Learn how to combine multiple sources and destinations into one session.": "Pelajari cara menggabungkan beberapa sumber dan tujuan streaming dalam satu sesi.", "Open Live Sessions.": "Buka Live Sessions.", "Click Create Session.": "Klik Create Session.", "Enter a session name.": "Masukkan nama sesi.", "Select your streaming sources.": "Pilih sumber streaming Anda.", "Select one or more destinations.": "Pilih satu atau beberapa tujuan streaming.", "Review your configuration.": "Periksa kembali konfigurasi Anda.", "Create the session.": "Buat sesi.", "Click Start Streaming.": "Klik Start Streaming.", "Understanding Streaming Analytics": "Memahami Analitik Streaming", "Understand bitrate, FPS, CPU usage, and memory utilization.": "Pahami bitrate, FPS, penggunaan CPU, dan penggunaan memori.", "CPU Usage measures processor utilization.": "CPU Usage mengukur tingkat penggunaan prosesor.", "Memory Usage shows system memory consumption.": "Memory Usage menunjukkan penggunaan memori sistem.", "Bitrate measures the amount of video data transmitted per second.": "Bitrate mengukur jumlah data video yang dikirim setiap detik.", "FPS indicates how many video frames are transmitted per second.": "FPS menunjukkan jumlah frame video yang dikirim setiap detik.", "Monitor these values to identify streaming performance problems.": "Pantau nilai-nilai ini untuk mengidentifikasi masalah performa streaming.", "Configure Video and Audio Settings": "Mengatur Pengaturan Video dan Audio", "Adjust resolution, frame rate, encoder, bitrate, and audio settings.": "Sesuaikan resolusi, frame rate, encoder, bitrate, dan pengaturan audio.", "Open Settings.": "Buka Settings.", "Choose the Video tab to configure resolution and FPS.": "Pilih tab Video untuk mengatur resolusi dan FPS.", "Select the video encoder and encoding preset.": "Pilih encoder video dan preset encoding.", "Adjust the bitrate and keyframe interval.": "Sesuaikan bitrate dan interval keyframe.", "Open the Audio tab to configure audio bitrate and sample rate.": "Buka tab Audio untuk mengatur bitrate audio dan sample rate.", "Open Performance to configure optimization options.": "Buka Performance untuk mengatur opsi optimasi.", "Click Save Changes.": "Klik Save Changes.", "What is MultiStreams?": "Apa itu MultiStreams?", "MultiStreams is an application concept designed to manage streaming sources, destinations, sessions, and performance monitoring from a centralized interface.": "MultiStreams adalah aplikasi yang dirancang untuk mengelola sumber streaming, tujuan streaming, sesi, dan pemantauan performa melalui satu antarmuka terpusat.", "Can I stream to multiple platforms simultaneously?": "Apakah saya bisa melakukan streaming ke beberapa platform sekaligus?", "The application interface is designed to support multiple destinations in one streaming session. Actual simultaneous streaming functionality will be implemented during backend development.": "Antarmuka aplikasi dirancang untuk mendukung beberapa tujuan dalam satu sesi streaming. Fungsionalitas streaming simultan akan diterapkan pada tahap pengembangan backend.", "Why is my destination connection failing?": "Mengapa koneksi tujuan streaming saya gagal?", "Check your RTMP server URL, stream key, internet connection, and destination configuration. Make sure the streaming platform is ready to receive your broadcast.": "Periksa URL server RTMP, Stream Key, koneksi internet, dan konfigurasi tujuan streaming. Pastikan platform streaming siap menerima siaran Anda.", "What bitrate should I use?": "Berapa bitrate yang sebaiknya saya gunakan?", "The recommended bitrate depends on your output resolution, frame rate, platform requirements, and available upload bandwidth. Avoid using a bitrate that exceeds your stable upload capacity.": "Bitrate yang disarankan bergantung pada resolusi output, frame rate, persyaratan platform, dan bandwidth unggah yang tersedia. Hindari bitrate yang melebihi kapasitas unggah stabil Anda.", "Why is my CPU usage high?": "Mengapa penggunaan CPU saya tinggi?", "High CPU usage may be caused by encoding settings, multiple active streams, high resolution, high frame rate, or other running applications.": "Penggunaan CPU yang tinggi dapat disebabkan oleh pengaturan encoding, beberapa streaming aktif, resolusi tinggi, frame rate tinggi, atau aplikasi lain yang sedang berjalan.", "What is the difference between FPS and bitrate?": "Apa perbedaan FPS dan bitrate?", "FPS measures the number of frames transmitted per second. Bitrate measures the amount of data transmitted per second. Both affect stream quality and bandwidth requirements.": "FPS mengukur jumlah frame yang dikirim setiap detik. Bitrate mengukur jumlah data yang dikirim setiap detik. Keduanya memengaruhi kualitas streaming dan kebutuhan bandwidth.", "Are the current streaming features fully functional?": "Apakah seluruh fitur streaming saat ini sudah berfungsi sepenuhnya?", "The current project is still in frontend development. Some dashboard metrics, stream controls, and configuration features use simulated data and will be connected to the actual streaming backend later.": "Proyek saat ini masih dalam tahap pengembangan frontend. Beberapa metrik dashboard, kontrol streaming, dan fitur konfigurasi masih menggunakan data simulasi dan akan dihubungkan ke backend streaming sebenarnya pada tahap berikutnya.", "Search Results": "Hasil Pencarian", "Documentation": "Dokumentasi", "Browse our guides and tutorials": "Jelajahi panduan dan tutorial kami", "No articles found": "Artikel tidak ditemukan", "Try searching with different keywords.": "Coba gunakan kata kunci lain.", "Frequently Asked Questions": "Pertanyaan yang Sering Diajukan", "Answers to common questions.": "Jawaban untuk pertanyaan umum.", "Troubleshooting": "Pemecahan Masalah", "Check whether your source is enabled.": "Periksa apakah sumber Anda sudah diaktifkan.", "Verify your RTMP server URL and stream key.": "Pastikan URL server RTMP dan Stream Key sudah benar.", "Check your upload bandwidth.": "Periksa bandwidth unggah Anda.", "Reduce bitrate if your connection is unstable.": "Kurangi bitrate jika koneksi Anda tidak stabil.", "Monitor CPU and memory usage.": "Pantau penggunaan CPU dan memori.", "Need More Help?": "Butuh Bantuan Lebih Lanjut?", "More support options will be available in future releases.": "Pilihan dukungan lainnya akan tersedia pada rilis mendatang.", "MultiStreams Documentation": "Dokumentasi MultiStreams", "Close": "Tutup", "Connecting Facebook": "Menghubungkan Facebook", "Facebook Connected Successfully": "Facebook Berhasil Terhubung", "Authentication completed successfully.": "Autentikasi berhasil diselesaikan.", "This tab will close automatically.": "Tab ini akan tertutup secara otomatis.", "Connection Failed": "Koneksi Gagal", "Return to MultiStreams": "Kembali ke MultiStreams", "Connecting to Facebook": "Menghubungkan ke Facebook", "MultiStreams is preparing your Facebook authentication.": "MultiStreams sedang menyiapkan autentikasi Facebook.", "Redirecting to Facebook...": "Mengalihkan ke Facebook...", "MultiStreams OAuth Authentication": "Autentikasi OAuth MultiStreams", "Connecting YouTube": "Menghubungkan YouTube", "YouTube Connected Successfully": "YouTube Berhasil Terhubung", "Connecting to YouTube": "Menghubungkan ke YouTube", "MultiStreams is preparing your YouTube authentication.": "MultiStreams sedang menyiapkan autentikasi YouTube.", "Redirecting to Google...": "Mengalihkan ke Google...", "Creating YouTube Live": "Membuat YouTube Live", "Please wait while your Live Control Room is being prepared.": "Harap tunggu sementara Live Control Room Anda sedang disiapkan.", "Verifying Facebook connection...": "Memverifikasi koneksi Facebook...", "Facebook connection failed or was cancelled. Please try again.": "Koneksi Facebook gagal atau dibatalkan. Silakan coba kembali.", "Facebook account successfully connected to MultiStreams.": "Akun Facebook berhasil terhubung dengan MultiStreams.", "Facebook connection was not completed. Please try again.": "Koneksi Facebook belum berhasil. Silakan coba kembali.", "An error occurred while verifying the Facebook connection.": "Terjadi kesalahan saat memverifikasi koneksi Facebook.", "Verifying YouTube connection...": "Memverifikasi koneksi YouTube...", "YouTube account successfully connected to MultiStreams.": "Akun YouTube berhasil terhubung dengan MultiStreams.", "YouTube connection was not completed. Please try again.": "Koneksi YouTube belum berhasil. Silakan coba kembali.", "An error occurred while verifying the YouTube connection.": "Terjadi kesalahan saat memverifikasi koneksi YouTube.", "Bandwidth": "Bandwidth", "Experiencing streaming problems? Check your sources, destination configuration, network connection, and streaming settings before starting a session.": "Mengalami masalah streaming? Periksa sumber, konfigurasi tujuan streaming, koneksi jaringan, dan pengaturan streaming sebelum memulai sesi.", "Configured": "Dikonfigurasi", "Connecting": "Menghubungkan", "Connected": "Terhubung", "Failed": "Gagal", "Just now": "Baru saja", "2 minutes ago": "2 menit yang lalu", "3 minutes ago": "3 menit yang lalu", "5 minutes ago": "5 menit yang lalu", "8 minutes ago": "8 menit yang lalu", "Failed to save destination.": "Gagal menyimpan tujuan streaming.", "Stream started successfully": "Streaming berhasil dimulai", "Your live stream is now running with a single encoding process.": "Siaran langsung Anda berjalan dengan satu proses encoding.", "YouTube Live connected": "YouTube Live terhubung", "Connection established successfully. Stream data is being transmitted.": "Koneksi berhasil dibuat. Data streaming sedang dikirim.", "Twitch connected": "Twitch terhubung", "Twitch destination is receiving the encoded stream.": "Tujuan Twitch sedang menerima streaming yang telah dienkode.", "Facebook Live connection pending": "Koneksi Facebook Live tertunda", "Waiting for destination server to establish a connection.": "Menunggu server tujuan membangun koneksi.", "CPU Saver mode enabled": "Mode Penghemat CPU diaktifkan", "Encoding configuration optimized for multi-destination streaming.": "Konfigurasi encoding dioptimalkan untuk streaming ke beberapa tujuan.", "4 minutes ago": "4 menit yang lalu", "6 minutes ago": "6 menit yang lalu", "10 minutes ago": "10 menit yang lalu"}[value] || value) : value;
/* =========================================================
   ACTIVITY DATA
========================================================= */

const initialActivities = [
  {
    id: 1,
    type: "success",
    category: "stream",
    title: "Stream started successfully",
    description:
      "Your live stream is now running with a single encoding process.",
    time: "Just now",
    timestamp: "20:11:42",
    destination: "MultiStreams Engine",
  },
  {
    id: 2,
    type: "success",
    category: "destination",
    title: "YouTube Live connected",
    description:
      "Connection established successfully. Stream data is being transmitted.",
    time: "2 minutes ago",
    timestamp: "20:09:38",
    destination: "YouTube Live",
  },
  {
    id: 3,
    type: "success",
    category: "destination",
    title: "Twitch connected",
    description:
      "Twitch destination is receiving the encoded stream.",
    time: "3 minutes ago",
    timestamp: "20:08:21",
    destination: "Twitch",
  },
  {
    id: 4,
    type: "warning",
    category: "system",
    title: "Facebook Live connection pending",
    description:
      "Waiting for destination server to establish a connection.",
    time: "5 minutes ago",
    timestamp: "20:06:14",
    destination: "Facebook Live",
  },
  {
    id: 5,
    type: "success",
    category: "system",
    title: "CPU Saver mode enabled",
    description:
      "Encoding configuration optimized for multi-destination streaming.",
    time: "8 minutes ago",
    timestamp: "20:03:55",
    destination: "System",
  },
  {
    id: 6,
    type: "info",
    category: "encoding",
    title: "Encoding process initialized",
    description:
      "H.264 video encoding engine initialized at 1080p 60 FPS.",
    time: "10 minutes ago",
    timestamp: "20:01:12",
    destination: "FFmpeg",
  },
  {
    id: 7,
    type: "warning",
    category: "destination",
    title: "Custom RTMP disconnected",
    description:
      "Destination is currently offline. Stream distribution continues to other destinations.",
    time: "12 minutes ago",
    timestamp: "19:59:40",
    destination: "Custom RTMP",
  },
];

/* =========================================================
   ACTIVITY STATUS CONFIGURATION
========================================================= */

const activityStatusConfig = {
  success: {
    icon: CheckCircle2,
    iconColor: "text-emerald-400",
    iconBackground: "bg-emerald-500/10",
    badgeColor: "text-emerald-400",
    badgeBackground: "bg-emerald-500/10",
    label: "Success",
  },

  warning: {
    icon: AlertTriangle,
    iconColor: "text-amber-400",
    iconBackground: "bg-amber-500/10",
    badgeColor: "text-amber-400",
    badgeBackground: "bg-amber-500/10",
    label: "Warning",
  },

  error: {
    icon: XCircle,
    iconColor: "text-red-400",
    iconBackground: "bg-red-500/10",
    badgeColor: "text-red-400",
    badgeBackground: "bg-red-500/10",
    label: "Error",
  },

  info: {
    icon: Activity,
    iconColor: "text-blue-400",
    iconBackground: "bg-blue-500/10",
    badgeColor: "text-blue-400",
    badgeBackground: "bg-blue-500/10",
    label: "Info",
  },
};

/* =========================================================
   ACTIVITY CATEGORY CONFIGURATION
========================================================= */

const activityCategoryIcons = {
  stream: Radio,
  destination: Video,
  encoding: Cpu,
  system: Activity,
};

/* =========================================================
   ACTIVITY FILTER CONFIGURATION
========================================================= */

const activityFilters = [
  {
    label: "All",
    value: "all",
  },
  {
    label: "Success",
    value: "success",
  },
  {
    label: "Warnings",
    value: "warning",
  },
  {
    label: "Errors",
    value: "error",
  },
];

/* =========================================================
   ACTIVITY ITEM
========================================================= */

function ActivityItem({ activity }) {
  const { language } = useLanguage();
  const statusConfig =
    activityStatusConfig[activity.type] ??
    activityStatusConfig.info;

  const StatusIcon = statusConfig.icon;

  const CategoryIcon =
    activityCategoryIcons[activity.category] ?? Activity;

  return (
    <div className="group flex gap-3 py-4">

      {/* Status Icon */}
      <div
        className={`
          relative flex h-10 w-10 shrink-0 items-center justify-center
          rounded-xl
          ${statusConfig.iconBackground}
        `}
      >
        <StatusIcon
          className={`h-[18px] w-[18px] ${statusConfig.iconColor}`}
        />
      </div>

      {/* Activity Content */}
      <div className="min-w-0 flex-1">

        {/* Title and Status */}
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="text-sm font-medium text-gray-200">
            {translateText(activity.title, language)}
          </h4>

          <span
            className={`
              rounded-md px-1.5 py-0.5
              text-[9px] font-semibold uppercase tracking-wide
              ${statusConfig.badgeBackground}
              ${statusConfig.badgeColor}
            `}
          >
            {translateText(statusConfig.label, language)}
          </span>
        </div>

        {/* Description */}
        <p className="mt-1 text-xs leading-relaxed text-gray-500">
          {translateText(activity.description, language)}
        </p>

        {/* Metadata */}
        <div className="mt-2 flex flex-wrap items-center gap-3">

          {/* Relative Time */}
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-gray-600" />

            <span className="text-[10px] text-gray-600">
              {translateText(activity.time, language)}
            </span>
          </div>

          {/* Destination */}
          <div className="flex items-center gap-1">
            <CategoryIcon className="h-3 w-3 text-gray-600" />

            <span className="text-[10px] text-gray-600">
              {activity.destination}
            </span>
          </div>
        </div>
      </div>

      {/* Timestamp */}
      <div className="hidden shrink-0 pt-1 sm:block">
        <span className="text-[10px] text-gray-600">
          {activity.timestamp}
        </span>
      </div>
    </div>
  );
}

/* =========================================================
   ACTIVITY SUMMARY
========================================================= */

function ActivitySummary({ activityCounts }) {
  const { language } = useLanguage();
  const summaryItems = [
    {
      label: "Success",
      value: activityCounts.success,
      icon: CheckCircle2,
      color: "text-emerald-400",
    },
    {
      label: "Warnings",
      value: activityCounts.warning,
      icon: AlertTriangle,
      color: "text-amber-400",
    },
    {
      label: "Errors",
      value: activityCounts.error,
      icon: XCircle,
      color: "text-red-400",
    },
  ];

  return (
    <div className="grid grid-cols-3 border-b border-white/[0.04]">
      {summaryItems.map((item, index) => {
        const SummaryIcon = item.icon;

        return (
          <div
            key={translateText(item.label, language)}
            className={`
              px-4 py-3
              ${index !== 2 ? "border-r border-white/[0.04]" : ""}
            `}
          >
            <div className="flex items-center gap-1.5">
              <SummaryIcon
                className={`h-3.5 w-3.5 ${item.color}`}
              />

              <span className="text-[10px] text-gray-500">
                {translateText(item.label, language)}
              </span>
            </div>

            <p className="mt-1 text-lg font-semibold text-white">
              {item.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}

/* =========================================================
   ACTIVITY FILTER
========================================================= */

function ActivityFilter({
  selectedFilter,
  onFilterChange,
}) {
  const { language } = useLanguage();
  return (
    <div className="flex items-center gap-1 overflow-x-auto border-b border-white/[0.04] px-4 py-3">
      {activityFilters.map((filter) => (
        <button
          key={filter.value}
          type="button"
          onClick={() => onFilterChange(filter.value)}
          className={`
            shrink-0 rounded-lg px-3 py-1.5
            text-xs font-medium transition-all
            ${
              selectedFilter === filter.value
                ? "bg-white/[0.06] text-white"
                : "text-gray-500 hover:bg-white/[0.03] hover:text-gray-300"
            }
          `}
        >
          {translateText(filter.label, language)}
        </button>
      ))}
    </div>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function ActivityEmptyState() {
  const { language } = useLanguage();
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.03]">
        <Activity className="h-5 w-5 text-gray-600" />
      </div>

      <p className="text-sm font-medium text-gray-400">
        {translateText("No activities found", language)}
      </p>

      <p className="mt-1 text-xs text-gray-600">
        {translateText("There are no activities in this category.", language)}
      </p>
    </div>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

function ActivityList() {
  const { language } = useLanguage();
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [showAllActivities, setShowAllActivities] = useState(false);

  /* =======================================================
     ACTIVITY COUNTS
  ======================================================= */

  const activityCounts = initialActivities.reduce(
    (counts, activity) => {
      counts[activity.type] = (counts[activity.type] ?? 0) + 1;

      return counts;
    },
    {
      success: 0,
      warning: 0,
      error: 0,
      info: 0,
    }
  );

  /* =======================================================
     FILTER ACTIVITIES
  ======================================================= */

  const filteredActivities =
    selectedFilter === "all"
      ? initialActivities
      : initialActivities.filter(
          (activity) => activity.type === selectedFilter
        );

  /* =======================================================
     VISIBLE ACTIVITIES
  ======================================================= */

  const visibleActivities = showAllActivities
    ? filteredActivities
    : filteredActivities.slice(0, 5);

  /* =======================================================
     FILTER HANDLER
  ======================================================= */

  function handleFilterChange(filterValue) {
    setSelectedFilter(filterValue);
    setShowAllActivities(false);
  }

  /* =======================================================
     VIEW ALL HANDLER
  ======================================================= */

  function handleToggleActivities() {
    setShowAllActivities((previousState) => !previousState);
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#12151C]">

      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.06] p-5">

        {/* Title */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10">
            <Activity className="h-4 w-4 text-emerald-400" />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">
              {translateText("Activity Log", language)}
            </h3>

            <p className="mt-0.5 text-xs text-gray-500">
              {translateText("Recent system activities", language)}
            </p>
          </div>
        </div>

        {/* Options */}
        <button
          type="button"
          onClick={() => handleFilterChange("all")}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition hover:bg-white/[0.04] hover:text-white"
          aria-label={translateText("Reset activity filter", language)}
          title={translateText("Reset activity filter", language)}
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* Summary */}
      <ActivitySummary activityCounts={activityCounts} />

      {/* Filters */}
      <ActivityFilter
        selectedFilter={selectedFilter}
        onFilterChange={handleFilterChange}
      />

      {/* Activity List */}
      <div className="divide-y divide-white/[0.04] px-5">
        {visibleActivities.length > 0 ? (
          visibleActivities.map((activity) => (
            <ActivityItem
              key={activity.id}
              activity={activity}
            />
          ))
        ) : (
          <ActivityEmptyState />
        )}
      </div>

      {/* Footer */}
      {filteredActivities.length > 5 && (
        <div className="border-t border-white/[0.06] px-5 py-3">
          <button
            type="button"
            onClick={handleToggleActivities}
            className="flex w-full items-center justify-center gap-2 text-xs font-medium text-gray-500 transition hover:text-white"
          >
            {showAllActivities
              ? translateText("Show less activity", language)
              : translateText("View all activity", language)}

            <RefreshCw
              className={`h-3.5 w-3.5 transition-transform ${
                showAllActivities ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>
      )}
    </div>
  );
}

export default ActivityList;
