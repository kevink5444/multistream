

import { useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import {
  Search,
  BookOpen,
  Video,
  Radio,
  Monitor,
  Settings,
  CircleHelp,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  MessageCircle,
  AlertTriangle,
  Play,
  Layers,
  Activity,
} from "lucide-react";




const translateText = (value, language) => language === "id" ? ({"Success": "Berhasil", "Warning": "Peringatan", "Warnings": "Peringatan", "Error": "Kesalahan", "Errors": "Kesalahan", "Info": "Informasi", "All": "Semua", "Stable": "Stabil", "Live": "Live", "Edit": "Ubah", "Remove": "Hapus", "Cancel": "Batal", "Saving...": "Menyimpan...", "Save Changes": "Simpan Perubahan", "Add Destination": "Tambah Tujuan Streaming", "Edit Destination": "Ubah Tujuan Streaming", "Update your destination configuration": "Perbarui konfigurasi tujuan streaming Anda", "Add a new streaming destination": "Tambahkan tujuan streaming baru", "Destination name is required.": "Nama tujuan streaming wajib diisi.", "Server URL is required.": "URL server wajib diisi.", "Stream Key is required.": "Stream Key wajib diisi.", "Hide Stream Key": "Sembunyikan Stream Key", "Show Stream Key": "Tampilkan Stream Key", "Stream Key is hidden. Leave this field empty to keep the current key.": "Stream Key disembunyikan. Kosongkan kolom ini untuk mempertahankan key saat ini.", "Stream Key will be stored securely in your backend configuration.": "Stream Key akan disimpan dengan aman dalam konfigurasi backend Anda.", "Destination configuration is saved to the MultiStreams backend. Streaming connection status is monitored separately by the streaming engine.": "Konfigurasi tujuan streaming disimpan di backend MultiStreams. Status koneksi streaming dipantau secara terpisah oleh mesin streaming.", "Invalid destination data received from server.": "Data tujuan streaming yang diterima dari server tidak valid.", "Failed to load destinations.": "Gagal memuat tujuan streaming.", "Failed to delete destination.": "Gagal menghapus tujuan streaming.", "Are you sure you want to remove": "Apakah Anda yakin ingin menghapus", "Streaming Destinations": "Tujuan Streaming", "Manage all your streaming platforms from one place": "Kelola semua platform streaming Anda dari satu tempat", "Refresh": "Muat Ulang", "Ready": "Siap", "Disabled": "Nonaktif", "Needs Configuration": "Perlu Konfigurasi", "Total": "Total", "Loading destinations...": "Memuat tujuan streaming...", "No destinations available": "Belum ada tujuan streaming", "Add your first streaming destination to get started.": "Tambahkan tujuan streaming pertama Anda untuk memulai.", "Destination configuration is managed by the MultiStreams backend.": "Konfigurasi tujuan streaming dikelola oleh backend MultiStreams.", "More options for": "Opsi lainnya untuk", "Delete": "Hapus", "Server URL": "URL Server", "Stream Key": "Stream Key", "Not configured": "Belum dikonfigurasi", "CPU Usage": "Penggunaan CPU", "Upload Bandwidth": "Bandwidth Unggah", "Stream Bitrate": "Bitrate Streaming", "Performance Overview": "Ringkasan Performa", "Real-time streaming metrics": "Metrik streaming real-time", "Live simulation": "Simulasi live", "Updated every 2 seconds": "Diperbarui setiap 2 detik", "Show less activity": "Tampilkan lebih sedikit aktivitas", "View all activity": "Lihat semua aktivitas", "No activities found": "Tidak ada aktivitas", "There are no activities in this category.": "Tidak ada aktivitas dalam kategori ini.", "Activity Log": "Log Aktivitas", "Recent system activities": "Aktivitas sistem terbaru", "Reset activity filter": "Atur ulang filter aktivitas", "Getting Started": "Memulai", "Sources": "Sumber", "Destinations": "Tujuan Streaming", "Live Sessions": "Sesi Live", "Analytics": "Analitik", "Settings": "Pengaturan", "Getting Started with MultiStreams": "Memulai dengan MultiStreams", "Learn the basics of MultiStreams and how to prepare your first streaming session.": "Pelajari dasar-dasar MultiStreams dan cara menyiapkan sesi streaming pertama Anda.", "Open the Dashboard to monitor your application status.": "Buka Dashboard untuk memantau status aplikasi.", "Add your video and audio sources through the Sources menu.": "Tambahkan sumber video dan audio melalui menu Sources.", "Configure your streaming platforms through Destinations.": "Atur platform streaming melalui Destinations.", "Create a Live Session and select the sources and destinations you want to use.": "Buat sesi Live dan pilih sumber serta tujuan streaming yang ingin digunakan.", "Start your streaming session when everything is ready.": "Mulai sesi streaming setelah semuanya siap.", "How to Add a Stream Source": "Cara Menambahkan Sumber Streaming", "Learn how to add cameras, screen captures, video files, and audio sources.": "Pelajari cara menambahkan kamera, tangkapan layar, file video, dan sumber audio.", "Open the Sources menu from the sidebar.": "Buka menu Sources dari sidebar.", "Click Add Source.": "Klik Add Source.", "Choose the source type you want to add.": "Pilih jenis sumber yang ingin ditambahkan.", "Enter a source name.": "Masukkan nama sumber.", "Configure the source settings.": "Atur konfigurasi sumber.", "Save your source configuration.": "Simpan konfigurasi sumber Anda.", "Configure Streaming Destinations": "Mengatur Tujuan Streaming", "Connect your streaming platforms and configure destination settings.": "Hubungkan platform streaming dan atur konfigurasi tujuan streaming.", "Open the Destinations page.": "Buka halaman Destinations.", "Click Add Destination.": "Klik Add Destination.", "Choose your preferred streaming platform.": "Pilih platform streaming yang diinginkan.", "Enter the RTMP server URL.": "Masukkan URL server RTMP.", "Enter your stream key.": "Masukkan Stream Key Anda.", "Save your destination configuration.": "Simpan konfigurasi tujuan streaming.", "Test the connection before starting your stream.": "Uji koneksi sebelum memulai streaming.", "Create and Start a Live Session": "Membuat dan Memulai Sesi Live", "Learn how to combine multiple sources and destinations into one session.": "Pelajari cara menggabungkan beberapa sumber dan tujuan streaming dalam satu sesi.", "Open Live Sessions.": "Buka Live Sessions.", "Click Create Session.": "Klik Create Session.", "Enter a session name.": "Masukkan nama sesi.", "Select your streaming sources.": "Pilih sumber streaming Anda.", "Select one or more destinations.": "Pilih satu atau beberapa tujuan streaming.", "Review your configuration.": "Periksa kembali konfigurasi Anda.", "Create the session.": "Buat sesi.", "Click Start Streaming.": "Klik Start Streaming.", "Understanding Streaming Analytics": "Memahami Analitik Streaming", "Understand bitrate, FPS, CPU usage, and memory utilization.": "Pahami bitrate, FPS, penggunaan CPU, dan penggunaan memori.", "CPU Usage measures processor utilization.": "CPU Usage mengukur tingkat penggunaan prosesor.", "Memory Usage shows system memory consumption.": "Memory Usage menunjukkan penggunaan memori sistem.", "Bitrate measures the amount of video data transmitted per second.": "Bitrate mengukur jumlah data video yang dikirim setiap detik.", "FPS indicates how many video frames are transmitted per second.": "FPS menunjukkan jumlah frame video yang dikirim setiap detik.", "Monitor these values to identify streaming performance problems.": "Pantau nilai-nilai ini untuk mengidentifikasi masalah performa streaming.", "Configure Video and Audio Settings": "Mengatur Pengaturan Video dan Audio", "Adjust resolution, frame rate, encoder, bitrate, and audio settings.": "Sesuaikan resolusi, frame rate, encoder, bitrate, dan pengaturan audio.", "Open Settings.": "Buka Settings.", "Choose the Video tab to configure resolution and FPS.": "Pilih tab Video untuk mengatur resolusi dan FPS.", "Select the video encoder and encoding preset.": "Pilih encoder video dan preset encoding.", "Adjust the bitrate and keyframe interval.": "Sesuaikan bitrate dan interval keyframe.", "Open the Audio tab to configure audio bitrate and sample rate.": "Buka tab Audio untuk mengatur bitrate audio dan sample rate.", "Open Performance to configure optimization options.": "Buka Performance untuk mengatur opsi optimasi.", "Click Save Changes.": "Klik Save Changes.", "What is MultiStreams?": "Apa itu MultiStreams?", "MultiStreams is an application concept designed to manage streaming sources, destinations, sessions, and performance monitoring from a centralized interface.": "MultiStreams adalah aplikasi yang dirancang untuk mengelola sumber streaming, tujuan streaming, sesi, dan pemantauan performa melalui satu antarmuka terpusat.", "Can I stream to multiple platforms simultaneously?": "Apakah saya bisa melakukan streaming ke beberapa platform sekaligus?", "The application interface is designed to support multiple destinations in one streaming session. Actual simultaneous streaming functionality will be implemented during backend development.": "Antarmuka aplikasi dirancang untuk mendukung beberapa tujuan dalam satu sesi streaming. Fungsionalitas streaming simultan akan diterapkan pada tahap pengembangan backend.", "Why is my destination connection failing?": "Mengapa koneksi tujuan streaming saya gagal?", "Check your RTMP server URL, stream key, internet connection, and destination configuration. Make sure the streaming platform is ready to receive your broadcast.": "Periksa URL server RTMP, Stream Key, koneksi internet, dan konfigurasi tujuan streaming. Pastikan platform streaming siap menerima siaran Anda.", "What bitrate should I use?": "Berapa bitrate yang sebaiknya saya gunakan?", "The recommended bitrate depends on your output resolution, frame rate, platform requirements, and available upload bandwidth. Avoid using a bitrate that exceeds your stable upload capacity.": "Bitrate yang disarankan bergantung pada resolusi output, frame rate, persyaratan platform, dan bandwidth unggah yang tersedia. Hindari bitrate yang melebihi kapasitas unggah stabil Anda.", "Why is my CPU usage high?": "Mengapa penggunaan CPU saya tinggi?", "High CPU usage may be caused by encoding settings, multiple active streams, high resolution, high frame rate, or other running applications.": "Penggunaan CPU yang tinggi dapat disebabkan oleh pengaturan encoding, beberapa streaming aktif, resolusi tinggi, frame rate tinggi, atau aplikasi lain yang sedang berjalan.", "What is the difference between FPS and bitrate?": "Apa perbedaan FPS dan bitrate?", "FPS measures the number of frames transmitted per second. Bitrate measures the amount of data transmitted per second. Both affect stream quality and bandwidth requirements.": "FPS mengukur jumlah frame yang dikirim setiap detik. Bitrate mengukur jumlah data yang dikirim setiap detik. Keduanya memengaruhi kualitas streaming dan kebutuhan bandwidth.", "Are the current streaming features fully functional?": "Apakah seluruh fitur streaming saat ini sudah berfungsi sepenuhnya?", "The current project is still in frontend development. Some dashboard metrics, stream controls, and configuration features use simulated data and will be connected to the actual streaming backend later.": "Proyek saat ini masih dalam tahap pengembangan frontend. Beberapa metrik dashboard, kontrol streaming, dan fitur konfigurasi masih menggunakan data simulasi dan akan dihubungkan ke backend streaming sebenarnya pada tahap berikutnya.", "Search Results": "Hasil Pencarian", "Documentation": "Dokumentasi", "Browse our guides and tutorials": "Jelajahi panduan dan tutorial kami", "No articles found": "Artikel tidak ditemukan", "Try searching with different keywords.": "Coba gunakan kata kunci lain.", "Frequently Asked Questions": "Pertanyaan yang Sering Diajukan", "Answers to common questions.": "Jawaban untuk pertanyaan umum.", "Troubleshooting": "Pemecahan Masalah", "Check whether your source is enabled.": "Periksa apakah sumber Anda sudah diaktifkan.", "Verify your RTMP server URL and stream key.": "Pastikan URL server RTMP dan Stream Key sudah benar.", "Check your upload bandwidth.": "Periksa bandwidth unggah Anda.", "Reduce bitrate if your connection is unstable.": "Kurangi bitrate jika koneksi Anda tidak stabil.", "Monitor CPU and memory usage.": "Pantau penggunaan CPU dan memori.", "Need More Help?": "Butuh Bantuan Lebih Lanjut?", "More support options will be available in future releases.": "Pilihan dukungan lainnya akan tersedia pada rilis mendatang.", "MultiStreams Documentation": "Dokumentasi MultiStreams", "Close": "Tutup", "Connecting Facebook": "Menghubungkan Facebook", "Facebook Connected Successfully": "Facebook Berhasil Terhubung", "Authentication completed successfully.": "Autentikasi berhasil diselesaikan.", "This tab will close automatically.": "Tab ini akan tertutup secara otomatis.", "Connection Failed": "Koneksi Gagal", "Return to MultiStreams": "Kembali ke MultiStreams", "Connecting to Facebook": "Menghubungkan ke Facebook", "MultiStreams is preparing your Facebook authentication.": "MultiStreams sedang menyiapkan autentikasi Facebook.", "Redirecting to Facebook...": "Mengalihkan ke Facebook...", "MultiStreams OAuth Authentication": "Autentikasi OAuth MultiStreams", "Connecting YouTube": "Menghubungkan YouTube", "YouTube Connected Successfully": "YouTube Berhasil Terhubung", "Connecting to YouTube": "Menghubungkan ke YouTube", "MultiStreams is preparing your YouTube authentication.": "MultiStreams sedang menyiapkan autentikasi YouTube.", "Redirecting to Google...": "Mengalihkan ke Google...", "Creating YouTube Live": "Membuat YouTube Live", "Please wait while your Live Control Room is being prepared.": "Harap tunggu sementara Live Control Room Anda sedang disiapkan.", "Verifying Facebook connection...": "Memverifikasi koneksi Facebook...", "Facebook connection failed or was cancelled. Please try again.": "Koneksi Facebook gagal atau dibatalkan. Silakan coba kembali.", "Facebook account successfully connected to MultiStreams.": "Akun Facebook berhasil terhubung dengan MultiStreams.", "Facebook connection was not completed. Please try again.": "Koneksi Facebook belum berhasil. Silakan coba kembali.", "An error occurred while verifying the Facebook connection.": "Terjadi kesalahan saat memverifikasi koneksi Facebook.", "Verifying YouTube connection...": "Memverifikasi koneksi YouTube...", "YouTube account successfully connected to MultiStreams.": "Akun YouTube berhasil terhubung dengan MultiStreams.", "YouTube connection was not completed. Please try again.": "Koneksi YouTube belum berhasil. Silakan coba kembali.", "An error occurred while verifying the YouTube connection.": "Terjadi kesalahan saat memverifikasi koneksi YouTube.", "Bandwidth": "Bandwidth", "Experiencing streaming problems? Check your sources, destination configuration, network connection, and streaming settings before starting a session.": "Mengalami masalah streaming? Periksa sumber, konfigurasi tujuan streaming, koneksi jaringan, dan pengaturan streaming sebelum memulai sesi.", "Configured": "Dikonfigurasi", "Connecting": "Menghubungkan", "Connected": "Terhubung", "Failed": "Gagal", "Just now": "Baru saja", "2 minutes ago": "2 menit yang lalu", "3 minutes ago": "3 menit yang lalu", "5 minutes ago": "5 menit yang lalu", "8 minutes ago": "8 menit yang lalu", "Failed to save destination.": "Gagal menyimpan tujuan streaming."}[value] || value) : value;
// ======================================================
// HELP ARTICLES
// ======================================================

const helpArticles = [
  {
    category: "Getting Started",
    title: "Getting Started with MultiStreams",
    description:
      "Learn the basics of MultiStreams and how to prepare your first streaming session.",
    icon: Play,
    content: [
      "Open the Dashboard to monitor your application status.",
      "Add your video and audio sources through the Sources menu.",
      "Configure your streaming platforms through Destinations.",
      "Create a Live Session and select the sources and destinations you want to use.",
      "Start your streaming session when everything is ready.",
    ],
  },
  {
    category: "Sources",
    title: "How to Add a Stream Source",
    description:
      "Learn how to add cameras, screen captures, video files, and audio sources.",
    icon: Monitor,
    content: [
      "Open the Sources menu from the sidebar.",
      "Click Add Source.",
      "Choose the source type you want to add.",
      "Enter a source name.",
      "Configure the source settings.",
      "Save your source configuration.",
    ],
  },
  {
    category: "Destinations",
    title: "Configure Streaming Destinations",
    description:
      "Connect your streaming platforms and configure destination settings.",
    icon: Radio,
    content: [
      "Open the Destinations page.",
      "Click Add Destination.",
      "Choose your preferred streaming platform.",
      "Enter the RTMP server URL.",
      "Enter your stream key.",
      "Save your destination configuration.",
      "Test the connection before starting your stream.",
    ],
  },
  {
    category: "Live Sessions",
    title: "Create and Start a Live Session",
    description:
      "Learn how to combine multiple sources and destinations into one session.",
    icon: Video,
    content: [
      "Open Live Sessions.",
      "Click Create Session.",
      "Enter a session name.",
      "Select your streaming sources.",
      "Select one or more destinations.",
      "Review your configuration.",
      "Create the session.",
      "Click Start Streaming.",
    ],
  },
  {
    category: "Analytics",
    title: "Understanding Streaming Analytics",
    description:
      "Understand bitrate, FPS, CPU usage, and memory utilization.",
    icon: Activity,
    content: [
      "CPU Usage measures processor utilization.",
      "Memory Usage shows system memory consumption.",
      "Bitrate measures the amount of video data transmitted per second.",
      "FPS indicates how many video frames are transmitted per second.",
      "Monitor these values to identify streaming performance problems.",
    ],
  },
  {
    category: "Settings",
    title: "Configure Video and Audio Settings",
    description:
      "Adjust resolution, frame rate, encoder, bitrate, and audio settings.",
    icon: Settings,
    content: [
      "Open Settings.",
      "Choose the Video tab to configure resolution and FPS.",
      "Select the video encoder and encoding preset.",
      "Adjust the bitrate and keyframe interval.",
      "Open the Audio tab to configure audio bitrate and sample rate.",
      "Open Performance to configure optimization options.",
      "Click Save Changes.",
    ],
  },
];

// ======================================================
// FAQ
// ======================================================

const faqItems = [
  {
    question: "What is MultiStreams?",
    answer:
      "MultiStreams is an application concept designed to manage streaming sources, destinations, sessions, and performance monitoring from a centralized interface.",
  },
  {
    question: "Can I stream to multiple platforms simultaneously?",
    answer:
      "The application interface is designed to support multiple destinations in one streaming session. Actual simultaneous streaming functionality will be implemented during backend development.",
  },
  {
    question: "Why is my destination connection failing?",
    answer:
      "Check your RTMP server URL, stream key, internet connection, and destination configuration. Make sure the streaming platform is ready to receive your broadcast.",
  },
  {
    question: "What bitrate should I use?",
    answer:
      "The recommended bitrate depends on your output resolution, frame rate, platform requirements, and available upload bandwidth. Avoid using a bitrate that exceeds your stable upload capacity.",
  },
  {
    question: "Why is my CPU usage high?",
    answer:
      "High CPU usage may be caused by encoding settings, multiple active streams, high resolution, high frame rate, or other running applications.",
  },
  {
    question: "What is the difference between FPS and bitrate?",
    answer:
      "FPS measures the number of frames transmitted per second. Bitrate measures the amount of data transmitted per second. Both affect stream quality and bandwidth requirements.",
  },
  {
    question: "Are the current streaming features fully functional?",
    answer:
      "The current project is still in frontend development. Some dashboard metrics, stream controls, and configuration features use simulated data and will be connected to the actual streaming backend later.",
  },
];

// ======================================================
// HELP CARD
// ======================================================

function HelpCard({
  icon: Icon,
  title,
  description,
  color,
  onClick,
}) {
  return (
    <button
      onClick={onClick}
      className="group flex w-full items-start gap-4 rounded-2xl border border-white/10 bg-[#111118] p-5 text-left transition hover:border-white/20 hover:bg-white/[0.03]"
    >
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}
      >
        <Icon className="h-5 w-5" />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-white">
          {title}
        </h3>

        <p className="mt-1 text-sm leading-relaxed text-zinc-500">
          {description}
        </p>
      </div>

      <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-zinc-600 transition group-hover:translate-x-1 group-hover:text-white" />
    </button>
  );
}

// ======================================================
// ARTICLE CARD
// ======================================================

function ArticleCard({
  article,
  onClick,
}) {
  const { language } = useLanguage();
  const Icon = article.icon;

  return (
    <button
      onClick={onClick}
      className="flex w-full items-start gap-4 rounded-xl border border-white/5 bg-black/20 p-4 text-left transition hover:bg-white/[0.03]"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10">
        <Icon className="h-4 w-4 text-indigo-400" />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-medium text-white">
          {translateText(article.title, language)}
        </h3>

        <p className="mt-1 text-xs leading-relaxed text-zinc-500">
          {translateText(article.description, language)}
        </p>

        <span className="mt-2 inline-block text-xs text-indigo-400">
          {translateText(article.category, language)}
        </span>
      </div>

      <ChevronRight className="h-4 w-4 shrink-0 text-zinc-600" />
    </button>
  );
}

// ======================================================
// FAQ ITEM
// ======================================================

function FAQItem({
  question,
  answer,
}) {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-white/5 last:border-0">

      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-4 py-4 text-left"
      >
        <span className="text-sm font-medium text-zinc-300 transition hover:text-white">
          {translateText(question, language)}
        </span>

        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-500 transition ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="pb-4 pr-8">
          <p className="text-sm leading-relaxed text-zinc-500">
            {translateText(answer, language)}
          </p>
        </div>
      )}

    </div>
  );
}

// ======================================================
// ARTICLE MODAL
// ======================================================

function ArticleModal({
  article,
  onClose,
}) {
  const { language } = useLanguage();
  if (!article) return null;

  const Icon = article.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-[#111118] shadow-2xl">

        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 p-5">

          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10">
              <Icon className="h-5 w-5 text-indigo-400" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white">
                {translateText(article.title, language)}
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                {translateText(article.category, language)}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-zinc-500 transition hover:bg-white/5 hover:text-white"
          >
            ✕
          </button>

        </div>

        {/* Content */}
        <div className="max-h-[70vh] overflow-y-auto p-5">

          <p className="mb-5 text-sm leading-relaxed text-zinc-400">
            {translateText(article.description, language)}
          </p>

          <div className="space-y-3">

            {article.content.map((step, index) => (
              <div
                key={index}
                className="flex gap-3"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-xs font-semibold text-indigo-400">
                  {index + 1}
                </div>

                <p className="pt-1 text-sm leading-relaxed text-zinc-300">
                  {translateText(step, language)}
                </p>
              </div>
            ))}

          </div>

        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-white/10 p-4">

          <button
            onClick={onClose}
            className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-600"
          >
            {tr("Close")}
          </button>

        </div>

      </div>

    </div>
  );
}

// ======================================================
// HELP CENTER PAGE
// ======================================================

export default function HelpCenter() {
  const { language } = useLanguage();
  const tr = (value) => language === "id" ? ({'Stream Sources': 'Sumber Streaming', 'Manage video and audio inputs for your streaming setup.': 'Kelola input video dan audio untuk pengaturan streaming Anda.', 'Checking Limit...': 'Memeriksa Batas...', 'Channel Limit Reached': 'Batas Kanal Tercapai', 'Add Source': 'Tambah Sumber', 'Source Management': 'Pengelolaan Sumber', 'Configure camera, video, audio, and RTMP inputs.': 'Atur input kamera, video, audio, dan RTMP.', 'Browser Input Manager': 'Pengelola Input Browser', 'Channel Capacity': 'Kapasitas Kanal', 'Monitor your available source capacity.': 'Pantau kapasitas sumber yang tersedia.', 'Loading limit...': 'Memuat batas...', 'Limit information unavailable': 'Informasi batas tidak tersedia', 'Unlimited Capacity': 'Kapasitas Tanpa Batas', 'Capacity Reached': 'Kapasitas Tercapai', 'Capacity Available': 'Kapasitas Tersedia', 'Retry': 'Coba Lagi', 'Base Limit': 'Batas Dasar', 'Default account capacity': 'Kapasitas akun bawaan', 'Additional Channels': 'Kanal Tambahan', 'Active channel grants': 'Penambahan kanal aktif', 'Effective Limit': 'Batas Efektif', 'Total available capacity': 'Total kapasitas tersedia', 'Sources Used': 'Sumber Digunakan', 'Loading sources...': 'Memuat sumber...', 'Activity Logs': 'Log Aktivitas', 'Monitor application activities, events, and errors.': 'Pantau aktivitas aplikasi, kejadian, dan kesalahan.', 'Refresh': 'Muat Ulang', 'Export': 'Ekspor', 'Clearing...': 'Menghapus...', 'Clear Logs': 'Hapus Log', 'Search activity logs...': 'Cari log aktivitas...', 'All Categories': 'Semua Kategori', 'No activity logs found': 'Tidak ada log aktivitas', 'No logs available': 'Belum ada log', 'Settings': 'Pengaturan', 'Streaming': 'Streaming', 'Source': 'Sumber', 'Destination': 'Tujuan Streaming', 'System': 'Sistem', 'Success': 'Berhasil', 'Warning': 'Peringatan', 'Error': 'Kesalahan', 'Info': 'Informasi', 'All': 'Semua', 'Loading activity logs...': 'Memuat log aktivitas...', 'Help Center': 'Pusat Bantuan', 'Learn how to use MultiStreams and troubleshoot common problems.': 'Pelajari cara menggunakan MultiStreams dan mengatasi masalah umum.', 'How can we help you?': 'Apa yang dapat kami bantu?', 'Search guides, tutorials, and frequently asked questions.': 'Cari panduan, tutorial, dan pertanyaan yang sering diajukan.', 'Search for help...': 'Cari bantuan...', 'Quick Help': 'Bantuan Cepat', 'Getting Started': 'Memulai', 'Sources': 'Sumber', 'Destinations': 'Tujuan Streaming', 'Live Sessions': 'Sesi Live', 'Search Results': 'Hasil Pencarian', 'Documentation': 'Dokumentasi', 'Browse our guides and tutorials': 'Jelajahi panduan dan tutorial kami', 'No articles found': 'Artikel tidak ditemukan', 'Try searching with different keywords.': 'Coba gunakan kata kunci lain.', 'Frequently Asked Questions': 'Pertanyaan yang Sering Diajukan', 'Answers to common questions.': 'Jawaban untuk pertanyaan umum.', 'Troubleshooting': 'Pemecahan Masalah', 'Need More Help?': 'Butuh Bantuan Lebih Lanjut?', 'More support options will be available in future releases.': 'Pilihan dukungan lainnya akan tersedia pada rilis mendatang.', 'MultiStreams Documentation': 'Dokumentasi MultiStreams', 'Close': 'Tutup', 'General': 'Umum', 'Video': 'Video', 'Audio': 'Audio', 'Performance': 'Performa', 'Save Changes': 'Simpan Perubahan', 'Saving...': 'Menyimpan...', 'Saved successfully': 'Berhasil disimpan', 'Loading settings...': 'Memuat pengaturan...', 'Reset to Default': 'Kembalikan ke Bawaan', 'Application Settings': 'Pengaturan Aplikasi', 'Video Settings': 'Pengaturan Video', 'Audio Settings': 'Pengaturan Audio', 'Performance Settings': 'Pengaturan Performa', 'Resolution': 'Resolusi', 'Frame Rate': 'Frame Rate', 'Video Encoder': 'Encoder Video', 'Bitrate': 'Bitrate', 'Keyframe Interval': 'Interval Keyframe', 'Preset': 'Preset', 'Audio Encoder': 'Encoder Audio', 'Audio Bitrate': 'Bitrate Audio', 'Sample Rate': 'Sample Rate', 'Channels': 'Kanal', 'Enable Notifications': 'Aktifkan Notifikasi', 'Theme': 'Tema', 'Startup': 'Saat Startup', 'Minimize to Tray': 'Minimalkan ke Tray'}[value] || translateText(value, language)) : value;

  const [search, setSearch] = useState("");

  const [selectedArticle, setSelectedArticle] = useState(null);

  // ====================================================
  // SEARCH ARTICLES
  // ====================================================

  const filteredArticles = helpArticles.filter((article) => {
    const searchableText = [
      article.title,
      article.description,
      article.category,
      ...article.content,
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(search.toLowerCase());
  });

  // ====================================================
  // NAVIGATE TO CATEGORY
  // ====================================================

  const openCategory = (category) => {
    const article = helpArticles.find(
      (item) => item.category === category
    );

    if (article) {
      setSelectedArticle(article);
    }
  };

  return (
    <div className="space-y-6">

      {/* ================================================== */}
      {/* HEADER */}
      {/* ================================================== */}

      <div>
        <h1 className="text-2xl font-bold text-white">
          {tr("Help Center")}
        </h1>

        <p className="mt-1 text-sm text-zinc-500">
          {tr("Learn how to use MultiStreams and troubleshoot common problems.")}
        </p>
      </div>

      {/* ================================================== */}
      {/* HERO SEARCH */}
      {/* ================================================== */}

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-indigo-500/10 via-[#111118] to-[#111118] p-6 sm:p-8">

        <div className="mx-auto max-w-2xl text-center">

          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10">
            <CircleHelp className="h-6 w-6 text-indigo-400" />
          </div>

          <h2 className="mt-4 text-xl font-bold text-white sm:text-2xl">
            {tr("How can we help you?")}
          </h2>

          <p className="mt-2 text-sm text-zinc-500">
            {tr("Search guides, tutorials, and frequently asked questions.")}
          </p>

          <div className="relative mt-6">

            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tr('Search for help...')}
              className="w-full rounded-xl border border-white/10 bg-black/30 py-4 pl-12 pr-4 text-sm text-white outline-none transition focus:border-indigo-500/50"
            />

          </div>

        </div>

      </div>

      {/* ================================================== */}
      {/* QUICK HELP */}
      {/* ================================================== */}

      {!search && (
        <div>

          <h2 className="mb-4 text-lg font-semibold text-white">
            {tr("Quick Help")}
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

            <HelpCard
              icon={Play}
              title={tr('Getting Started')}
              description={tr("Learn how to start using MultiStreams.")}
              color="bg-indigo-500/10 text-indigo-400"
              onClick={() => openCategory("Getting Started")}
            />

            <HelpCard
              icon={Monitor}
              title={tr('Sources')}
              description={tr("Configure your cameras and capture devices.")}
              color="bg-sky-500/10 text-sky-400"
              onClick={() => openCategory("Sources")}
            />

            <HelpCard
              icon={Radio}
              title={tr('Destinations')}
              description={tr("Configure your streaming platforms.")}
              color="bg-emerald-500/10 text-emerald-400"
              onClick={() => openCategory("Destinations")}
            />

            <HelpCard
              icon={Video}
              title={tr('Live Sessions')}
              description={tr("Create and manage streaming sessions.")}
              color="bg-purple-500/10 text-purple-400"
              onClick={() => openCategory("Live Sessions")}
            />

          </div>

        </div>
      )}

      {/* ================================================== */}
      {/* ARTICLES */}
      {/* ================================================== */}

      <div className="rounded-2xl border border-white/10 bg-[#111118] p-5">

        <div className="mb-5">
          <h2 className="text-lg font-semibold text-white">
            {search ? tr("Search Results") : tr("Documentation")}
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            {search
              ? `${filteredArticles.length} articles found`
              : tr("Browse our guides and tutorials")}
          </p>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="py-12 text-center">

            <Search className="mx-auto h-8 w-8 text-zinc-600" />

            <p className="mt-3 text-sm font-medium text-white">
              {tr("No articles found")}
            </p>

            <p className="mt-1 text-xs text-zinc-500">
              {tr("Try searching with different keywords.")}
            </p>

          </div>
        ) : (
          <div className="space-y-3">

            {filteredArticles.map((article) => (
              <ArticleCard
                key={translateText(article.title, language)}
                article={article}
                onClick={() => setSelectedArticle(article)}
              />
            ))}

          </div>
        )}

      </div>

      {/* ================================================== */}
      {/* FAQ */}
      {/* ================================================== */}

      {!search && (
        <div className="rounded-2xl border border-white/10 bg-[#111118] p-5">

          <div className="mb-5">
            <h2 className="text-lg font-semibold text-white">
              {tr("Frequently Asked Questions")}
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              {tr("Answers to common questions.")}
            </p>
          </div>

          <div>
            {faqItems.map((faq, index) => (
              <FAQItem
                key={index}
                question={faq.question}
                answer={faq.answer}
              />
            ))}
          </div>

        </div>
      )}

      {/* ================================================== */}
      {/* TROUBLESHOOTING */}
      {/* ================================================== */}

      {!search && (
        <div className="rounded-2xl border border-yellow-500/10 bg-yellow-500/[0.03] p-5">

          <div className="flex items-start gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-yellow-500/10">
              <AlertTriangle className="h-5 w-5 text-yellow-400" />
            </div>

            <div>
              <h3 className="font-semibold text-white">
                {tr("Troubleshooting")}
              </h3>

              <p className="mt-1 text-sm leading-relaxed text-zinc-500">
                {tr("Experiencing streaming problems? Check your sources, destination configuration, network connection, and streaming settings before starting a session.")}
              </p>

            </div>

          </div>

          <div className="mt-4 space-y-2">

            {[
              tr("Check whether your source is enabled."),
              tr("Verify your RTMP server URL and stream key."),
              tr("Check your upload bandwidth."),
              tr("Reduce bitrate if your connection is unstable."),
              tr("Monitor CPU and memory usage."),
            ].map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-2 text-sm text-zinc-400"
              >
                <div className="h-1.5 w-1.5 rounded-full bg-yellow-400" />

                {item}
              </div>
            ))}

          </div>

        </div>
      )}

      {/* ================================================== */}
      {/* SUPPORT */}
      {/* ================================================== */}

      <div className="rounded-2xl border border-white/10 bg-[#111118] p-5">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-start gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10">
              <MessageCircle className="h-5 w-5 text-indigo-400" />
            </div>

            <div>
              <h3 className="font-semibold text-white">
                {tr("Need More Help?")}
              </h3>

              <p className="mt-1 text-sm text-zinc-500">
                {tr("More support options will be available in future releases.")}
              </p>
            </div>

          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <BookOpen className="h-4 w-4" />

            <span>{tr('MultiStreams Documentation')}</span>

            <ExternalLink className="h-3.5 w-3.5" />
          </div>

        </div>

      </div>

      {/* ================================================== */}
      {/* ARTICLE MODAL */}
      {/* ================================================== */}

      <ArticleModal
        article={selectedArticle}
        onClose={() => setSelectedArticle(null)}
      />

    </div>
  );
}
