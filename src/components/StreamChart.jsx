
import { useLanguage } from "../contexts/LanguageContext";
import { useEffect, useState } from "react";

import {
  Area,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
} from "lucide-react";



const translateText = (value, language) => language === "id" ? ({"Success": "Berhasil", "Warning": "Peringatan", "Warnings": "Peringatan", "Error": "Kesalahan", "Errors": "Kesalahan", "Info": "Informasi", "All": "Semua", "Stable": "Stabil", "Live": "Live", "Edit": "Ubah", "Remove": "Hapus", "Cancel": "Batal", "Saving...": "Menyimpan...", "Save Changes": "Simpan Perubahan", "Add Destination": "Tambah Tujuan Streaming", "Edit Destination": "Ubah Tujuan Streaming", "Update your destination configuration": "Perbarui konfigurasi tujuan streaming Anda", "Add a new streaming destination": "Tambahkan tujuan streaming baru", "Destination name is required.": "Nama tujuan streaming wajib diisi.", "Server URL is required.": "URL server wajib diisi.", "Stream Key is required.": "Stream Key wajib diisi.", "Hide Stream Key": "Sembunyikan Stream Key", "Show Stream Key": "Tampilkan Stream Key", "Stream Key is hidden. Leave this field empty to keep the current key.": "Stream Key disembunyikan. Kosongkan kolom ini untuk mempertahankan key saat ini.", "Stream Key will be stored securely in your backend configuration.": "Stream Key akan disimpan dengan aman dalam konfigurasi backend Anda.", "Destination configuration is saved to the MultiStreams backend. Streaming connection status is monitored separately by the streaming engine.": "Konfigurasi tujuan streaming disimpan di backend MultiStreams. Status koneksi streaming dipantau secara terpisah oleh mesin streaming.", "Invalid destination data received from server.": "Data tujuan streaming yang diterima dari server tidak valid.", "Failed to load destinations.": "Gagal memuat tujuan streaming.", "Failed to delete destination.": "Gagal menghapus tujuan streaming.", "Are you sure you want to remove": "Apakah Anda yakin ingin menghapus", "Streaming Destinations": "Tujuan Streaming", "Manage all your streaming platforms from one place": "Kelola semua platform streaming Anda dari satu tempat", "Refresh": "Muat Ulang", "Ready": "Siap", "Disabled": "Nonaktif", "Needs Configuration": "Perlu Konfigurasi", "Total": "Total", "Loading destinations...": "Memuat tujuan streaming...", "No destinations available": "Belum ada tujuan streaming", "Add your first streaming destination to get started.": "Tambahkan tujuan streaming pertama Anda untuk memulai.", "Destination configuration is managed by the MultiStreams backend.": "Konfigurasi tujuan streaming dikelola oleh backend MultiStreams.", "More options for": "Opsi lainnya untuk", "Delete": "Hapus", "Server URL": "URL Server", "Stream Key": "Stream Key", "Not configured": "Belum dikonfigurasi", "CPU Usage": "Penggunaan CPU", "Upload Bandwidth": "Bandwidth Unggah", "Stream Bitrate": "Bitrate Streaming", "Performance Overview": "Ringkasan Performa", "Real-time streaming metrics": "Metrik streaming real-time", "Live simulation": "Simulasi live", "Updated every 2 seconds": "Diperbarui setiap 2 detik", "Show less activity": "Tampilkan lebih sedikit aktivitas", "View all activity": "Lihat semua aktivitas", "No activities found": "Tidak ada aktivitas", "There are no activities in this category.": "Tidak ada aktivitas dalam kategori ini.", "Activity Log": "Log Aktivitas", "Recent system activities": "Aktivitas sistem terbaru", "Reset activity filter": "Atur ulang filter aktivitas", "Getting Started": "Memulai", "Sources": "Sumber", "Destinations": "Tujuan Streaming", "Live Sessions": "Sesi Live", "Analytics": "Analitik", "Settings": "Pengaturan", "Getting Started with MultiStreams": "Memulai dengan MultiStreams", "Learn the basics of MultiStreams and how to prepare your first streaming session.": "Pelajari dasar-dasar MultiStreams dan cara menyiapkan sesi streaming pertama Anda.", "Open the Dashboard to monitor your application status.": "Buka Dashboard untuk memantau status aplikasi.", "Add your video and audio sources through the Sources menu.": "Tambahkan sumber video dan audio melalui menu Sources.", "Configure your streaming platforms through Destinations.": "Atur platform streaming melalui Destinations.", "Create a Live Session and select the sources and destinations you want to use.": "Buat sesi Live dan pilih sumber serta tujuan streaming yang ingin digunakan.", "Start your streaming session when everything is ready.": "Mulai sesi streaming setelah semuanya siap.", "How to Add a Stream Source": "Cara Menambahkan Sumber Streaming", "Learn how to add cameras, screen captures, video files, and audio sources.": "Pelajari cara menambahkan kamera, tangkapan layar, file video, dan sumber audio.", "Open the Sources menu from the sidebar.": "Buka menu Sources dari sidebar.", "Click Add Source.": "Klik Add Source.", "Choose the source type you want to add.": "Pilih jenis sumber yang ingin ditambahkan.", "Enter a source name.": "Masukkan nama sumber.", "Configure the source settings.": "Atur konfigurasi sumber.", "Save your source configuration.": "Simpan konfigurasi sumber Anda.", "Configure Streaming Destinations": "Mengatur Tujuan Streaming", "Connect your streaming platforms and configure destination settings.": "Hubungkan platform streaming dan atur konfigurasi tujuan streaming.", "Open the Destinations page.": "Buka halaman Destinations.", "Click Add Destination.": "Klik Add Destination.", "Choose your preferred streaming platform.": "Pilih platform streaming yang diinginkan.", "Enter the RTMP server URL.": "Masukkan URL server RTMP.", "Enter your stream key.": "Masukkan Stream Key Anda.", "Save your destination configuration.": "Simpan konfigurasi tujuan streaming.", "Test the connection before starting your stream.": "Uji koneksi sebelum memulai streaming.", "Create and Start a Live Session": "Membuat dan Memulai Sesi Live", "Learn how to combine multiple sources and destinations into one session.": "Pelajari cara menggabungkan beberapa sumber dan tujuan streaming dalam satu sesi.", "Open Live Sessions.": "Buka Live Sessions.", "Click Create Session.": "Klik Create Session.", "Enter a session name.": "Masukkan nama sesi.", "Select your streaming sources.": "Pilih sumber streaming Anda.", "Select one or more destinations.": "Pilih satu atau beberapa tujuan streaming.", "Review your configuration.": "Periksa kembali konfigurasi Anda.", "Create the session.": "Buat sesi.", "Click Start Streaming.": "Klik Start Streaming.", "Understanding Streaming Analytics": "Memahami Analitik Streaming", "Understand bitrate, FPS, CPU usage, and memory utilization.": "Pahami bitrate, FPS, penggunaan CPU, dan penggunaan memori.", "CPU Usage measures processor utilization.": "CPU Usage mengukur tingkat penggunaan prosesor.", "Memory Usage shows system memory consumption.": "Memory Usage menunjukkan penggunaan memori sistem.", "Bitrate measures the amount of video data transmitted per second.": "Bitrate mengukur jumlah data video yang dikirim setiap detik.", "FPS indicates how many video frames are transmitted per second.": "FPS menunjukkan jumlah frame video yang dikirim setiap detik.", "Monitor these values to identify streaming performance problems.": "Pantau nilai-nilai ini untuk mengidentifikasi masalah performa streaming.", "Configure Video and Audio Settings": "Mengatur Pengaturan Video dan Audio", "Adjust resolution, frame rate, encoder, bitrate, and audio settings.": "Sesuaikan resolusi, frame rate, encoder, bitrate, dan pengaturan audio.", "Open Settings.": "Buka Settings.", "Choose the Video tab to configure resolution and FPS.": "Pilih tab Video untuk mengatur resolusi dan FPS.", "Select the video encoder and encoding preset.": "Pilih encoder video dan preset encoding.", "Adjust the bitrate and keyframe interval.": "Sesuaikan bitrate dan interval keyframe.", "Open the Audio tab to configure audio bitrate and sample rate.": "Buka tab Audio untuk mengatur bitrate audio dan sample rate.", "Open Performance to configure optimization options.": "Buka Performance untuk mengatur opsi optimasi.", "Click Save Changes.": "Klik Save Changes.", "What is MultiStreams?": "Apa itu MultiStreams?", "MultiStreams is an application concept designed to manage streaming sources, destinations, sessions, and performance monitoring from a centralized interface.": "MultiStreams adalah aplikasi yang dirancang untuk mengelola sumber streaming, tujuan streaming, sesi, dan pemantauan performa melalui satu antarmuka terpusat.", "Can I stream to multiple platforms simultaneously?": "Apakah saya bisa melakukan streaming ke beberapa platform sekaligus?", "The application interface is designed to support multiple destinations in one streaming session. Actual simultaneous streaming functionality will be implemented during backend development.": "Antarmuka aplikasi dirancang untuk mendukung beberapa tujuan dalam satu sesi streaming. Fungsionalitas streaming simultan akan diterapkan pada tahap pengembangan backend.", "Why is my destination connection failing?": "Mengapa koneksi tujuan streaming saya gagal?", "Check your RTMP server URL, stream key, internet connection, and destination configuration. Make sure the streaming platform is ready to receive your broadcast.": "Periksa URL server RTMP, Stream Key, koneksi internet, dan konfigurasi tujuan streaming. Pastikan platform streaming siap menerima siaran Anda.", "What bitrate should I use?": "Berapa bitrate yang sebaiknya saya gunakan?", "The recommended bitrate depends on your output resolution, frame rate, platform requirements, and available upload bandwidth. Avoid using a bitrate that exceeds your stable upload capacity.": "Bitrate yang disarankan bergantung pada resolusi output, frame rate, persyaratan platform, dan bandwidth unggah yang tersedia. Hindari bitrate yang melebihi kapasitas unggah stabil Anda.", "Why is my CPU usage high?": "Mengapa penggunaan CPU saya tinggi?", "High CPU usage may be caused by encoding settings, multiple active streams, high resolution, high frame rate, or other running applications.": "Penggunaan CPU yang tinggi dapat disebabkan oleh pengaturan encoding, beberapa streaming aktif, resolusi tinggi, frame rate tinggi, atau aplikasi lain yang sedang berjalan.", "What is the difference between FPS and bitrate?": "Apa perbedaan FPS dan bitrate?", "FPS measures the number of frames transmitted per second. Bitrate measures the amount of data transmitted per second. Both affect stream quality and bandwidth requirements.": "FPS mengukur jumlah frame yang dikirim setiap detik. Bitrate mengukur jumlah data yang dikirim setiap detik. Keduanya memengaruhi kualitas streaming dan kebutuhan bandwidth.", "Are the current streaming features fully functional?": "Apakah seluruh fitur streaming saat ini sudah berfungsi sepenuhnya?", "The current project is still in frontend development. Some dashboard metrics, stream controls, and configuration features use simulated data and will be connected to the actual streaming backend later.": "Proyek saat ini masih dalam tahap pengembangan frontend. Beberapa metrik dashboard, kontrol streaming, dan fitur konfigurasi masih menggunakan data simulasi dan akan dihubungkan ke backend streaming sebenarnya pada tahap berikutnya.", "Search Results": "Hasil Pencarian", "Documentation": "Dokumentasi", "Browse our guides and tutorials": "Jelajahi panduan dan tutorial kami", "No articles found": "Artikel tidak ditemukan", "Try searching with different keywords.": "Coba gunakan kata kunci lain.", "Frequently Asked Questions": "Pertanyaan yang Sering Diajukan", "Answers to common questions.": "Jawaban untuk pertanyaan umum.", "Troubleshooting": "Pemecahan Masalah", "Check whether your source is enabled.": "Periksa apakah sumber Anda sudah diaktifkan.", "Verify your RTMP server URL and stream key.": "Pastikan URL server RTMP dan Stream Key sudah benar.", "Check your upload bandwidth.": "Periksa bandwidth unggah Anda.", "Reduce bitrate if your connection is unstable.": "Kurangi bitrate jika koneksi Anda tidak stabil.", "Monitor CPU and memory usage.": "Pantau penggunaan CPU dan memori.", "Need More Help?": "Butuh Bantuan Lebih Lanjut?", "More support options will be available in future releases.": "Pilihan dukungan lainnya akan tersedia pada rilis mendatang.", "MultiStreams Documentation": "Dokumentasi MultiStreams", "Close": "Tutup", "Connecting Facebook": "Menghubungkan Facebook", "Facebook Connected Successfully": "Facebook Berhasil Terhubung", "Authentication completed successfully.": "Autentikasi berhasil diselesaikan.", "This tab will close automatically.": "Tab ini akan tertutup secara otomatis.", "Connection Failed": "Koneksi Gagal", "Return to MultiStreams": "Kembali ke MultiStreams", "Connecting to Facebook": "Menghubungkan ke Facebook", "MultiStreams is preparing your Facebook authentication.": "MultiStreams sedang menyiapkan autentikasi Facebook.", "Redirecting to Facebook...": "Mengalihkan ke Facebook...", "MultiStreams OAuth Authentication": "Autentikasi OAuth MultiStreams", "Connecting YouTube": "Menghubungkan YouTube", "YouTube Connected Successfully": "YouTube Berhasil Terhubung", "Connecting to YouTube": "Menghubungkan ke YouTube", "MultiStreams is preparing your YouTube authentication.": "MultiStreams sedang menyiapkan autentikasi YouTube.", "Redirecting to Google...": "Mengalihkan ke Google...", "Creating YouTube Live": "Membuat YouTube Live", "Please wait while your Live Control Room is being prepared.": "Harap tunggu sementara Live Control Room Anda sedang disiapkan.", "Verifying Facebook connection...": "Memverifikasi koneksi Facebook...", "Facebook connection failed or was cancelled. Please try again.": "Koneksi Facebook gagal atau dibatalkan. Silakan coba kembali.", "Facebook account successfully connected to MultiStreams.": "Akun Facebook berhasil terhubung dengan MultiStreams.", "Facebook connection was not completed. Please try again.": "Koneksi Facebook belum berhasil. Silakan coba kembali.", "An error occurred while verifying the Facebook connection.": "Terjadi kesalahan saat memverifikasi koneksi Facebook.", "Verifying YouTube connection...": "Memverifikasi koneksi YouTube...", "YouTube account successfully connected to MultiStreams.": "Akun YouTube berhasil terhubung dengan MultiStreams.", "YouTube connection was not completed. Please try again.": "Koneksi YouTube belum berhasil. Silakan coba kembali.", "An error occurred while verifying the YouTube connection.": "Terjadi kesalahan saat memverifikasi koneksi YouTube.", "Bandwidth": "Bandwidth", "Experiencing streaming problems? Check your sources, destination configuration, network connection, and streaming settings before starting a session.": "Mengalami masalah streaming? Periksa sumber, konfigurasi tujuan streaming, koneksi jaringan, dan pengaturan streaming sebelum memulai sesi.", "Configured": "Dikonfigurasi", "Connecting": "Menghubungkan", "Connected": "Terhubung", "Failed": "Gagal", "Just now": "Baru saja", "2 minutes ago": "2 menit yang lalu", "3 minutes ago": "3 menit yang lalu", "5 minutes ago": "5 menit yang lalu", "8 minutes ago": "8 menit yang lalu", "Failed to save destination.": "Gagal menyimpan tujuan streaming."}[value] || value) : value;
/* =========================================================
   INITIAL CHART DATA
========================================================= */

const initialChartData = [
  { time: "20:00", cpu: 32, bandwidth: 12.4, bitrate: 8.2 },
  { time: "20:01", cpu: 29, bandwidth: 13.1, bitrate: 8.4 },
  { time: "20:02", cpu: 35, bandwidth: 14.2, bitrate: 8.1 },
  { time: "20:03", cpu: 31, bandwidth: 15.3, bitrate: 8.5 },
  { time: "20:04", cpu: 28, bandwidth: 14.8, bitrate: 8.3 },
  { time: "20:05", cpu: 26, bandwidth: 16.1, bitrate: 8.4 },
  { time: "20:06", cpu: 30, bandwidth: 17.2, bitrate: 8.2 },
  { time: "20:07", cpu: 27, bandwidth: 16.5, bitrate: 8.4 },
  { time: "20:08", cpu: 25, bandwidth: 17.8, bitrate: 8.3 },
  { time: "20:09", cpu: 24, bandwidth: 18.4, bitrate: 8.5 },
  { time: "20:10", cpu: 26, bandwidth: 18.1, bitrate: 8.4 },
  { time: "20:11", cpu: 23, bandwidth: 17.9, bitrate: 8.3 },
];

/* =========================================================
   CHART CONFIGURATION
========================================================= */

const chartRanges = [
  { label: "1M", dataLength: 5 },
  { label: "5M", dataLength: 10 },
  { label: "15M", dataLength: 15 },
  { label: "30M", dataLength: 20 },
];

const chartColors = {
  cpu: "#A78BFA",
  bandwidth: "#60A5FA",
  bitrate: "#34D399",
  background: "#12151C",
  grid: "#252932",
  text: "#6B7280",
};

/* =========================================================
   HELPER FUNCTIONS
========================================================= */

function generateNextMetric(previousValue, variation, minimum, maximum) {
  const nextValue = previousValue + (Math.random() * variation * 2 - variation);

  return Math.max(minimum, Math.min(maximum, nextValue));
}

function formatCurrentTime(language = "en") {
  return new Date().toLocaleTimeString(language === "id" ? "id-ID" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

/* =========================================================
   CUSTOM TOOLTIP
========================================================= */

function CustomTooltip({ active, payload, label, language }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#151922] px-4 py-3 shadow-xl">
      <p className="mb-3 text-xs font-medium text-gray-400">
        {label}
      </p>

      {payload.map((metric) => (
        <div
          key={metric.dataKey}
          className="mb-1 flex items-center justify-between gap-5"
        >
          <div className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: metric.color,
              }}
            />

            <span className="text-xs text-gray-400">
              {translateText(metric.name, language)}
            </span>
          </div>

          <span className="text-xs font-semibold text-white">
            {metric.value}
            {metric.dataKey === "cpu" ? "%" : " Mbps"}
          </span>
        </div>
      ))}
    </div>
  );
}

/* =========================================================
   METRIC CHANGE INDICATOR
========================================================= */

function MetricChange({ value, positiveColor = "text-emerald-400", language }) {
  const isIncreasing = value > 0;
  const isNeutral = value === 0;

  if (isNeutral) {
    return (
      <span className="text-[10px] text-gray-400">
        {translateText("Stable", language)}
      </span>
    );
  }

  const Icon = isIncreasing ? ArrowUpRight : ArrowDownRight;

  return (
    <span
      className={`flex items-center text-[10px] ${
        isIncreasing ? "text-amber-400" : positiveColor
      }`}
    >
      <Icon className="h-3 w-3" />

      {Math.abs(value).toFixed(1)}
    </span>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

function StreamChart() {
  const { language } = useLanguage();
  const [chartData, setChartData] = useState(initialChartData);
  const [selectedRange, setSelectedRange] = useState("5M");

  /* =======================================================
     REALTIME SIMULATION
  ======================================================= */

  useEffect(() => {
    const updateInterval = setInterval(() => {
      setChartData((previousChartData) => {
        const latestMetrics =
          previousChartData[previousChartData.length - 1];

        if (!latestMetrics) {
          return previousChartData;
        }

        const nextCpuUsage = generateNextMetric(
          latestMetrics.cpu,
          3,
          10,
          60
        );

        const nextBandwidth = generateNextMetric(
          latestMetrics.bandwidth,
          1,
          5,
          30
        );

        const nextBitrate = generateNextMetric(
          latestMetrics.bitrate,
          0.2,
          7,
          10
        );

        const nextMetrics = {
          time: formatCurrentTime(language),
          cpu: Number(nextCpuUsage.toFixed(1)),
          bandwidth: Number(nextBandwidth.toFixed(1)),
          bitrate: Number(nextBitrate.toFixed(1)),
        };

        return [
          ...previousChartData.slice(-19),
          nextMetrics,
        ];
      });
    }, 2000);

    return () => {
      clearInterval(updateInterval);
    };
  }, []);

  /* =======================================================
     RANGE FILTER
  ======================================================= */

  const selectedRangeConfig = chartRanges.find(
    (range) => range.label === selectedRange
  );

  const visibleDataLength =
    selectedRangeConfig?.dataLength ?? 10;

  const visibleChartData = chartData.slice(
    -visibleDataLength
  );

  /* =======================================================
     CURRENT METRICS
  ======================================================= */

  const latestMetrics =
    chartData[chartData.length - 1] ?? {
      cpu: 0,
      bandwidth: 0,
      bitrate: 0,
    };

  const previousMetrics =
    chartData[chartData.length - 2] ?? latestMetrics;

  const cpuChange =
    latestMetrics.cpu - previousMetrics.cpu;

  const bandwidthChange =
    latestMetrics.bandwidth - previousMetrics.bandwidth;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#12151C]">

      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-white/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">

        {/* Chart Title */}
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10">
              <Activity className="h-4 w-4 text-violet-400" />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">
                {translateText("Performance Overview", language)}
              </h3>

              <p className="mt-0.5 text-xs text-gray-500">
                {translateText("Real-time streaming metrics", language)}
              </p>
            </div>
          </div>
        </div>

        {/* Range Selector */}
        <div className="flex items-center gap-1 rounded-lg border border-white/[0.06] bg-white/[0.02] p-1">
          {chartRanges.map((range) => (
            <button
              key={range.label}
              type="button"
              onClick={() => setSelectedRange(range.label)}
              className={`
                rounded-md px-3 py-1.5 text-xs font-medium
                transition-all duration-200
                ${
                  selectedRange === range.label
                    ? "bg-violet-500/15 text-violet-300"
                    : "text-gray-500 hover:text-white"
                }
              `}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Summary */}
      <div className="grid grid-cols-1 gap-4 border-b border-white/[0.06] p-5 sm:grid-cols-3">

        {/* CPU */}
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-violet-400" />

            <span className="text-xs text-gray-500">
              {translateText("CPU Usage", language)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-white">
              {latestMetrics.cpu}%
            </span>

            <MetricChange value={cpuChange} language={language} />
          </div>
        </div>

        {/* Bandwidth */}
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-blue-400" />

            <span className="text-xs text-gray-500">
              {translateText("Upload Bandwidth", language)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-white">
              {latestMetrics.bandwidth} Mbps
            </span>

            <MetricChange
              value={bandwidthChange}
              positiveColor="text-blue-400"
              language={language}
            />
          </div>
        </div>

        {/* Bitrate */}
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />

            <span className="text-xs text-gray-500">
              {translateText("Stream Bitrate", language)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-white">
              {latestMetrics.bitrate} Mbps
            </span>

            <span className="text-[10px] text-emerald-400">
              {translateText("Stable", language)}
            </span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-[300px] w-full p-4 sm:h-[340px] sm:p-5">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={visibleChartData}
            margin={{
              top: 10,
              right: 10,
              left: -15,
              bottom: 5,
            }}
          >
            {/* Grid */}
            <CartesianGrid
              stroke={chartColors.grid}
              strokeDasharray="3 3"
              vertical={false}
            />

            {/* X Axis */}
            <XAxis
              dataKey="time"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: chartColors.text,
                fontSize: 11,
              }}
              tickMargin={10}
              minTickGap={30}
            />

            {/* CPU Axis */}
            <YAxis
              yAxisId="cpu"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: chartColors.text,
                fontSize: 11,
              }}
              tickFormatter={(value) => `${value}%`}
              domain={[0, 100]}
            />

            {/* Network Axis */}
            <YAxis
              yAxisId="network"
              orientation="right"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: chartColors.text,
                fontSize: 11,
              }}
              tickFormatter={(value) => `${value}`}
              domain={[0, 30]}
            />

            {/* Tooltip */}
            <Tooltip
              content={<CustomTooltip language={language} />}
              cursor={{
                stroke: "#ffffff",
                strokeOpacity: 0.1,
              }}
            />

            {/* CPU Area */}
            <Area
              yAxisId="cpu"
              type="monotone"
              dataKey="cpu"
              stroke="none"
              fill={chartColors.cpu}
              fillOpacity={0.04}
              animationDuration={500}
            />

            {/* CPU Line */}
            <Line
              yAxisId="cpu"
              type="monotone"
              dataKey="cpu"
              name={translateText("CPU Usage", language)}
              stroke={chartColors.cpu}
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 4,
                fill: chartColors.cpu,
                stroke: chartColors.background,
                strokeWidth: 2,
              }}
              animationDuration={500}
            />

            {/* Bandwidth Line */}
            <Line
              yAxisId="network"
              type="monotone"
              dataKey="bandwidth"
              name={translateText("Bandwidth", language)}
              stroke={chartColors.bandwidth}
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 4,
                fill: chartColors.bandwidth,
                stroke: chartColors.background,
                strokeWidth: 2,
              }}
              animationDuration={500}
            />

            {/* Bitrate Line */}
            <Line
              yAxisId="network"
              type="monotone"
              dataKey="bitrate"
              name={translateText("Bitrate", language)}
              stroke={chartColors.bitrate}
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              activeDot={{
                r: 4,
                fill: chartColors.bitrate,
                stroke: chartColors.background,
                strokeWidth: 2,
              }}
              animationDuration={500}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-white/[0.06] px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-30" />

            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>

          <span className="text-[10px] text-gray-500">
            {translateText("Live simulation", language)}
          </span>
        </div>

        <span className="text-[10px] text-gray-600">
          {translateText("Updated every 2 seconds", language)}
        </span>
      </div>
    </div>
  );
}

export default StreamChart;
