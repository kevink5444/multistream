
import { useLanguage } from "../contexts/LanguageContext";


const translateText = (value, language) => language === "id" ? ({"Success": "Berhasil", "Warning": "Peringatan", "Warnings": "Peringatan", "Error": "Kesalahan", "Errors": "Kesalahan", "Info": "Informasi", "All": "Semua", "Stable": "Stabil", "Live": "Live", "Edit": "Ubah", "Remove": "Hapus", "Cancel": "Batal", "Saving...": "Menyimpan...", "Save Changes": "Simpan Perubahan", "Add Destination": "Tambah Tujuan Streaming", "Edit Destination": "Ubah Tujuan Streaming", "Update your destination configuration": "Perbarui konfigurasi tujuan streaming Anda", "Add a new streaming destination": "Tambahkan tujuan streaming baru", "Destination name is required.": "Nama tujuan streaming wajib diisi.", "Server URL is required.": "URL server wajib diisi.", "Stream Key is required.": "Stream Key wajib diisi.", "Hide Stream Key": "Sembunyikan Stream Key", "Show Stream Key": "Tampilkan Stream Key", "Stream Key is hidden. Leave this field empty to keep the current key.": "Stream Key disembunyikan. Kosongkan kolom ini untuk mempertahankan key saat ini.", "Stream Key will be stored securely in your backend configuration.": "Stream Key akan disimpan dengan aman dalam konfigurasi backend Anda.", "Destination configuration is saved to the MultiStreams backend. Streaming connection status is monitored separately by the streaming engine.": "Konfigurasi tujuan streaming disimpan di backend MultiStreams. Status koneksi streaming dipantau secara terpisah oleh mesin streaming.", "Invalid destination data received from server.": "Data tujuan streaming yang diterima dari server tidak valid.", "Failed to load destinations.": "Gagal memuat tujuan streaming.", "Failed to delete destination.": "Gagal menghapus tujuan streaming.", "Are you sure you want to remove": "Apakah Anda yakin ingin menghapus", "Streaming Destinations": "Tujuan Streaming", "Manage all your streaming platforms from one place": "Kelola semua platform streaming Anda dari satu tempat", "Refresh": "Muat Ulang", "Ready": "Siap", "Disabled": "Nonaktif", "Needs Configuration": "Perlu Konfigurasi", "Total": "Total", "Loading destinations...": "Memuat tujuan streaming...", "No destinations available": "Belum ada tujuan streaming", "Add your first streaming destination to get started.": "Tambahkan tujuan streaming pertama Anda untuk memulai.", "Destination configuration is managed by the MultiStreams backend.": "Konfigurasi tujuan streaming dikelola oleh backend MultiStreams.", "More options for": "Opsi lainnya untuk", "Delete": "Hapus", "Server URL": "URL Server", "Stream Key": "Stream Key", "Not configured": "Belum dikonfigurasi", "CPU Usage": "Penggunaan CPU", "Upload Bandwidth": "Bandwidth Unggah", "Stream Bitrate": "Bitrate Streaming", "Performance Overview": "Ringkasan Performa", "Real-time streaming metrics": "Metrik streaming real-time", "Live simulation": "Simulasi live", "Updated every 2 seconds": "Diperbarui setiap 2 detik", "Show less activity": "Tampilkan lebih sedikit aktivitas", "View all activity": "Lihat semua aktivitas", "No activities found": "Tidak ada aktivitas", "There are no activities in this category.": "Tidak ada aktivitas dalam kategori ini.", "Activity Log": "Log Aktivitas", "Recent system activities": "Aktivitas sistem terbaru", "Reset activity filter": "Atur ulang filter aktivitas", "Getting Started": "Memulai", "Sources": "Sumber", "Destinations": "Tujuan Streaming", "Live Sessions": "Sesi Live", "Analytics": "Analitik", "Settings": "Pengaturan", "Getting Started with MultiStreams": "Memulai dengan MultiStreams", "Learn the basics of MultiStreams and how to prepare your first streaming session.": "Pelajari dasar-dasar MultiStreams dan cara menyiapkan sesi streaming pertama Anda.", "Open the Dashboard to monitor your application status.": "Buka Dashboard untuk memantau status aplikasi.", "Add your video and audio sources through the Sources menu.": "Tambahkan sumber video dan audio melalui menu Sources.", "Configure your streaming platforms through Destinations.": "Atur platform streaming melalui Destinations.", "Create a Live Session and select the sources and destinations you want to use.": "Buat sesi Live dan pilih sumber serta tujuan streaming yang ingin digunakan.", "Start your streaming session when everything is ready.": "Mulai sesi streaming setelah semuanya siap.", "How to Add a Stream Source": "Cara Menambahkan Sumber Streaming", "Learn how to add cameras, screen captures, video files, and audio sources.": "Pelajari cara menambahkan kamera, tangkapan layar, file video, dan sumber audio.", "Open the Sources menu from the sidebar.": "Buka menu Sources dari sidebar.", "Click Add Source.": "Klik Add Source.", "Choose the source type you want to add.": "Pilih jenis sumber yang ingin ditambahkan.", "Enter a source name.": "Masukkan nama sumber.", "Configure the source settings.": "Atur konfigurasi sumber.", "Save your source configuration.": "Simpan konfigurasi sumber Anda.", "Configure Streaming Destinations": "Mengatur Tujuan Streaming", "Connect your streaming platforms and configure destination settings.": "Hubungkan platform streaming dan atur konfigurasi tujuan streaming.", "Open the Destinations page.": "Buka halaman Destinations.", "Click Add Destination.": "Klik Add Destination.", "Choose your preferred streaming platform.": "Pilih platform streaming yang diinginkan.", "Enter the RTMP server URL.": "Masukkan URL server RTMP.", "Enter your stream key.": "Masukkan Stream Key Anda.", "Save your destination configuration.": "Simpan konfigurasi tujuan streaming.", "Test the connection before starting your stream.": "Uji koneksi sebelum memulai streaming.", "Create and Start a Live Session": "Membuat dan Memulai Sesi Live", "Learn how to combine multiple sources and destinations into one session.": "Pelajari cara menggabungkan beberapa sumber dan tujuan streaming dalam satu sesi.", "Open Live Sessions.": "Buka Live Sessions.", "Click Create Session.": "Klik Create Session.", "Enter a session name.": "Masukkan nama sesi.", "Select your streaming sources.": "Pilih sumber streaming Anda.", "Select one or more destinations.": "Pilih satu atau beberapa tujuan streaming.", "Review your configuration.": "Periksa kembali konfigurasi Anda.", "Create the session.": "Buat sesi.", "Click Start Streaming.": "Klik Start Streaming.", "Understanding Streaming Analytics": "Memahami Analitik Streaming", "Understand bitrate, FPS, CPU usage, and memory utilization.": "Pahami bitrate, FPS, penggunaan CPU, dan penggunaan memori.", "CPU Usage measures processor utilization.": "CPU Usage mengukur tingkat penggunaan prosesor.", "Memory Usage shows system memory consumption.": "Memory Usage menunjukkan penggunaan memori sistem.", "Bitrate measures the amount of video data transmitted per second.": "Bitrate mengukur jumlah data video yang dikirim setiap detik.", "FPS indicates how many video frames are transmitted per second.": "FPS menunjukkan jumlah frame video yang dikirim setiap detik.", "Monitor these values to identify streaming performance problems.": "Pantau nilai-nilai ini untuk mengidentifikasi masalah performa streaming.", "Configure Video and Audio Settings": "Mengatur Pengaturan Video dan Audio", "Adjust resolution, frame rate, encoder, bitrate, and audio settings.": "Sesuaikan resolusi, frame rate, encoder, bitrate, dan pengaturan audio.", "Open Settings.": "Buka Settings.", "Choose the Video tab to configure resolution and FPS.": "Pilih tab Video untuk mengatur resolusi dan FPS.", "Select the video encoder and encoding preset.": "Pilih encoder video dan preset encoding.", "Adjust the bitrate and keyframe interval.": "Sesuaikan bitrate dan interval keyframe.", "Open the Audio tab to configure audio bitrate and sample rate.": "Buka tab Audio untuk mengatur bitrate audio dan sample rate.", "Open Performance to configure optimization options.": "Buka Performance untuk mengatur opsi optimasi.", "Click Save Changes.": "Klik Save Changes.", "What is MultiStreams?": "Apa itu MultiStreams?", "MultiStreams is an application concept designed to manage streaming sources, destinations, sessions, and performance monitoring from a centralized interface.": "MultiStreams adalah aplikasi yang dirancang untuk mengelola sumber streaming, tujuan streaming, sesi, dan pemantauan performa melalui satu antarmuka terpusat.", "Can I stream to multiple platforms simultaneously?": "Apakah saya bisa melakukan streaming ke beberapa platform sekaligus?", "The application interface is designed to support multiple destinations in one streaming session. Actual simultaneous streaming functionality will be implemented during backend development.": "Antarmuka aplikasi dirancang untuk mendukung beberapa tujuan dalam satu sesi streaming. Fungsionalitas streaming simultan akan diterapkan pada tahap pengembangan backend.", "Why is my destination connection failing?": "Mengapa koneksi tujuan streaming saya gagal?", "Check your RTMP server URL, stream key, internet connection, and destination configuration. Make sure the streaming platform is ready to receive your broadcast.": "Periksa URL server RTMP, Stream Key, koneksi internet, dan konfigurasi tujuan streaming. Pastikan platform streaming siap menerima siaran Anda.", "What bitrate should I use?": "Berapa bitrate yang sebaiknya saya gunakan?", "The recommended bitrate depends on your output resolution, frame rate, platform requirements, and available upload bandwidth. Avoid using a bitrate that exceeds your stable upload capacity.": "Bitrate yang disarankan bergantung pada resolusi output, frame rate, persyaratan platform, dan bandwidth unggah yang tersedia. Hindari bitrate yang melebihi kapasitas unggah stabil Anda.", "Why is my CPU usage high?": "Mengapa penggunaan CPU saya tinggi?", "High CPU usage may be caused by encoding settings, multiple active streams, high resolution, high frame rate, or other running applications.": "Penggunaan CPU yang tinggi dapat disebabkan oleh pengaturan encoding, beberapa streaming aktif, resolusi tinggi, frame rate tinggi, atau aplikasi lain yang sedang berjalan.", "What is the difference between FPS and bitrate?": "Apa perbedaan FPS dan bitrate?", "FPS measures the number of frames transmitted per second. Bitrate measures the amount of data transmitted per second. Both affect stream quality and bandwidth requirements.": "FPS mengukur jumlah frame yang dikirim setiap detik. Bitrate mengukur jumlah data yang dikirim setiap detik. Keduanya memengaruhi kualitas streaming dan kebutuhan bandwidth.", "Are the current streaming features fully functional?": "Apakah seluruh fitur streaming saat ini sudah berfungsi sepenuhnya?", "The current project is still in frontend development. Some dashboard metrics, stream controls, and configuration features use simulated data and will be connected to the actual streaming backend later.": "Proyek saat ini masih dalam tahap pengembangan frontend. Beberapa metrik dashboard, kontrol streaming, dan fitur konfigurasi masih menggunakan data simulasi dan akan dihubungkan ke backend streaming sebenarnya pada tahap berikutnya.", "Search Results": "Hasil Pencarian", "Documentation": "Dokumentasi", "Browse our guides and tutorials": "Jelajahi panduan dan tutorial kami", "No articles found": "Artikel tidak ditemukan", "Try searching with different keywords.": "Coba gunakan kata kunci lain.", "Frequently Asked Questions": "Pertanyaan yang Sering Diajukan", "Answers to common questions.": "Jawaban untuk pertanyaan umum.", "Troubleshooting": "Pemecahan Masalah", "Check whether your source is enabled.": "Periksa apakah sumber Anda sudah diaktifkan.", "Verify your RTMP server URL and stream key.": "Pastikan URL server RTMP dan Stream Key sudah benar.", "Check your upload bandwidth.": "Periksa bandwidth unggah Anda.", "Reduce bitrate if your connection is unstable.": "Kurangi bitrate jika koneksi Anda tidak stabil.", "Monitor CPU and memory usage.": "Pantau penggunaan CPU dan memori.", "Need More Help?": "Butuh Bantuan Lebih Lanjut?", "More support options will be available in future releases.": "Pilihan dukungan lainnya akan tersedia pada rilis mendatang.", "MultiStreams Documentation": "Dokumentasi MultiStreams", "Close": "Tutup", "Connecting Facebook": "Menghubungkan Facebook", "Facebook Connected Successfully": "Facebook Berhasil Terhubung", "Authentication completed successfully.": "Autentikasi berhasil diselesaikan.", "This tab will close automatically.": "Tab ini akan tertutup secara otomatis.", "Connection Failed": "Koneksi Gagal", "Return to MultiStreams": "Kembali ke MultiStreams", "Connecting to Facebook": "Menghubungkan ke Facebook", "MultiStreams is preparing your Facebook authentication.": "MultiStreams sedang menyiapkan autentikasi Facebook.", "Redirecting to Facebook...": "Mengalihkan ke Facebook...", "MultiStreams OAuth Authentication": "Autentikasi OAuth MultiStreams", "Connecting YouTube": "Menghubungkan YouTube", "YouTube Connected Successfully": "YouTube Berhasil Terhubung", "Connecting to YouTube": "Menghubungkan ke YouTube", "MultiStreams is preparing your YouTube authentication.": "MultiStreams sedang menyiapkan autentikasi YouTube.", "Redirecting to Google...": "Mengalihkan ke Google...", "Creating YouTube Live": "Membuat YouTube Live", "Please wait while your Live Control Room is being prepared.": "Harap tunggu sementara Live Control Room Anda sedang disiapkan.", "Verifying Facebook connection...": "Memverifikasi koneksi Facebook...", "Facebook connection failed or was cancelled. Please try again.": "Koneksi Facebook gagal atau dibatalkan. Silakan coba kembali.", "Facebook account successfully connected to MultiStreams.": "Akun Facebook berhasil terhubung dengan MultiStreams.", "Facebook connection was not completed. Please try again.": "Koneksi Facebook belum berhasil. Silakan coba kembali.", "An error occurred while verifying the Facebook connection.": "Terjadi kesalahan saat memverifikasi koneksi Facebook.", "Verifying YouTube connection...": "Memverifikasi koneksi YouTube...", "YouTube account successfully connected to MultiStreams.": "Akun YouTube berhasil terhubung dengan MultiStreams.", "YouTube connection was not completed. Please try again.": "Koneksi YouTube belum berhasil. Silakan coba kembali.", "An error occurred while verifying the YouTube connection.": "Terjadi kesalahan saat memverifikasi koneksi YouTube.", "Bandwidth": "Bandwidth", "Experiencing streaming problems? Check your sources, destination configuration, network connection, and streaming settings before starting a session.": "Mengalami masalah streaming? Periksa sumber, konfigurasi tujuan streaming, koneksi jaringan, dan pengaturan streaming sebelum memulai sesi.", "Configured": "Dikonfigurasi", "Connecting": "Menghubungkan", "Connected": "Terhubung", "Failed": "Gagal", "Just now": "Baru saja", "2 minutes ago": "2 menit yang lalu", "3 minutes ago": "3 menit yang lalu", "5 minutes ago": "5 menit yang lalu", "8 minutes ago": "8 menit yang lalu", "Failed to save destination.": "Gagal menyimpan tujuan streaming."}[value] || value) : value;
/* =========================================================
   STAT CARD
   ========================================================= */

const accentStyles = {
  violet: {
    iconBackground: "bg-violet-500/10",
    iconColor: "text-violet-400",
    borderColor: "border-violet-500/10",
  },

  blue: {
    iconBackground: "bg-blue-500/10",
    iconColor: "text-blue-400",
    borderColor: "border-blue-500/10",
  },

  emerald: {
    iconBackground: "bg-emerald-500/10",
    iconColor: "text-emerald-400",
    borderColor: "border-emerald-500/10",
  },

  amber: {
    iconBackground: "bg-amber-500/10",
    iconColor: "text-amber-400",
    borderColor: "border-amber-500/10",
  },

  red: {
    iconBackground: "bg-red-500/10",
    iconColor: "text-red-400",
    borderColor: "border-red-500/10",
  },
};

/* =========================================================
   TREND STYLES
   ========================================================= */

const trendStyles = {
  positive: "text-emerald-400 bg-emerald-500/10",

  warning: "text-amber-400 bg-amber-500/10",

  negative: "text-red-400 bg-red-500/10",

  neutral: "text-slate-400 bg-white/[0.04]",
};

/* =========================================================
   STAT CARD COMPONENT
   ========================================================= */

function StatCard({
  title,
  value,
  description,
  trend,
  trendType = "neutral",
  icon: StatIcon,
  accent = "violet",
  footer,
}) {
  const { language } = useLanguage();
  const accentStyle =
    accentStyles[accent] ?? accentStyles.violet;

  const trendStyle =
    trendStyles[trendType] ?? trendStyles.neutral;

  return (
    <div
      className={`
        relative overflow-hidden rounded-2xl border
        border-white/[0.06] bg-[#12121a] p-5
        transition-all duration-200
        hover:border-white/[0.10]
        hover:bg-[#15151e]
      `}
    >

      {/* ===================================================
          CARD HEADER
      =================================================== */}

      <div className="flex items-start justify-between">

        {/* Card Information */}
        <div className="min-w-0">

          <p className="text-sm font-medium text-slate-400">
            {translateText(title, language)}
          </p>

          <h3 className="mt-2 text-2xl font-bold tracking-tight text-white">
            {value}
          </h3>

        </div>

        {/* Statistic Icon */}
        {StatIcon && (
          <div
            className={`
              flex h-11 w-11 shrink-0 items-center
              justify-center rounded-xl
              ${accentStyle.iconBackground}
            `}
          >
            <StatIcon
              className={accentStyle.iconColor}
              size={20}
            />
          </div>
        )}

      </div>

      {/* ===================================================
          DESCRIPTION
      =================================================== */}

      <p className="mt-2 text-xs text-slate-500">
        {translateText(description, language)}
      </p>

      {/* ===================================================
          TREND
      =================================================== */}

      {trend && (
        <div className="mt-4">

          <span
            className={`
              inline-flex items-center rounded-md
              px-2 py-1 text-xs font-medium
              ${trendStyle}
            `}
          >
            {translateText(trend, language)}
          </span>

        </div>
      )}

      {/* ===================================================
          CARD FOOTER
      =================================================== */}

      {footer && (
        <div className="mt-4 border-t border-white/[0.05] pt-3">

          <p className="text-xs text-slate-500">
            {translateText(footer, language)}
          </p>

        </div>
      )}

      {/* ===================================================
          DECORATIVE ACCENT
      =================================================== */}

      <div
        className={`
          pointer-events-none absolute -right-8 -top-8
          h-24 w-24 rounded-full blur-3xl opacity-[0.04]
          ${accentStyle.iconBackground}
        `}
      />

    </div>
  );
}

/* =========================================================
   EXPORT
   ========================================================= */

export default StatCard;
