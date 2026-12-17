import { createContext, useContext, useEffect, useMemo, useState } from "react";

const translations = {
  en: {
    language: "Language", openSidebar: "Open sidebar", critical: "CRITICAL", degraded: "DEGRADED", qualityGood: "GOOD",
    overview: "Overview", dashboard: "Dashboard", sources: "Sources",
    destinations: "Destinations", monitoring: "Monitoring", analytics: "Analytics",
    activityLogs: "Activity Logs", system: "System", channelLimitRequest: "Channel Limit Request",
    settings: "Settings", helpCenter: "Help Center", administration: "Administration",
    channelLimitRequests: "Channel Limit Requests", billing: "Billing & Subscription", paymentTransactions: "Payment Transactions", paymentGateway: "Payment Gateway", userMonitoring: "User Monitoring", monitorUsers: "Monitor registered users and their online status.", streamOnMultiplePlatforms: "Stream on multiple platforms",
    systemStatus: "System Status", allSystemsOperational: "All systems operational",
    collapseSidebar: "Collapse Sidebar", closeSidebar: "Close sidebar",
    searchAnything: "Search anything...", clearSearch: "Clear search",
    systemOnline: "System Online", systemOffline: "System Offline",
    notifications: "Notifications", unreadNotifications: "unread notifications", close: "Close",
    noNotifications: "No notifications", allCaughtUp: "You're all caught up.",
    markAllAsRead: "Mark all as read", user: "User", administrator: "Administrator",
    myProfile: "My Profile", signOut: "Sign Out", logoutFailed: "Logout failed. Please try again.",
    monitorPerformance: "Monitor your streaming performance.",
    streamSources: "Stream Sources", manageIncomingSources: "Manage your incoming stream sources.",
    managePlatforms: "Manage your streaming platforms.", analyzePerformance: "Analyze your streaming performance.",
    systemLogs: "System Logs", monitorEvents: "Monitor system events and logs.",
    configureApp: "Configure your MultiStreams application.", getHelp: "Get help using MultiStreams.",
    manageAccount: "Manage your account information.", requestCapacity: "Request additional streaming channel capacity.",
    reviewRequests: "Review and manage channel limit requests.",
    totalConfigured: "Total configured destinations", enabled: "enabled", configuredDestinations: "Configured destinations",
    connected: "Connected", ffmpegActive: "FFmpeg output processing active",
    forwardingNotVerified: "Forwarding active; platform Live is not verified",
    reconnecting: "Reconnecting", awaitingRetry: "Destinations awaiting retry",
    retryScheduled: "Automatic retry scheduled", noReconnecting: "No reconnecting",
    automaticReconnection: "Automatic reconnection", failed: "Failed",
    failedDescription: "Forwarders that exhausted retries or stopped unexpectedly",
    requiresAttention: "Requires attention", noFailed: "No failed forwarders",
    forwardingStatus: "Destination forwarding status", overviewBadge: "OVERVIEW",
    dashboardDescription: "Monitor your streaming destinations and system status.",
    forwarderMonitoring: "Forwarder Monitoring", forwarderDescription: "Real-time FFmpeg forwarding process status",
    loadingForwarder: "Loading forwarder status...", unableForwarder: "Unable to retrieve forwarder status",
    noActiveForwarders: "No active forwarders", startObs: "Start streaming from OBS to activate destinations.",
    connectedStatus: "CONNECTED", reconnectingStatus: "RECONNECTING", connectingStatus: "CONNECTING",
    stoppingStatus: "STOPPING", failedStatus: "FAILED", stoppedStatus: "STOPPED", startingStatus: "STARTING",
    unknown: "UNKNOWN", nextAttempt: "Next attempt:", outputBitrate: "Output bitrate", uptime: "Uptime",
    frames: "Frames", outputSize: "Output size", ffmpegSpeed: "FFmpeg speed", streamQuality: "Stream quality",
    noQualityIssues: "No quality issues detected", recentlyStopped: "Recently stopped",
    showingRecords: "Showing up to", records: "records", refreshEvery: "Automatic refresh every 3 seconds",
    processMonitoring: "Process monitoring",
    forwarderConnectedCount: "Connected", forwarderReconnectingCount: "Reconnecting", forwarderFailedCount: "Failed",
    retryLabel: "Retry", nextAttemptLabel: "Next attempt:", outputBitrateLabel: "Output bitrate",
    uptimeLabel: "Uptime", framesLabel: "Frames", outputSizeLabel: "Output size",
    ffmpegSpeedLabel: "FFmpeg speed", streamQualityLabel: "Stream quality",
     
      destinationLabel: "Destination",
    platformLabel: "PLATFORM",  loadingDashboard: "Loading dashboard...",
    dashboardError: "Unable to load dashboard data", retryAction: "Retry",
    destinationCountEnabled: "enabled", enabledDestinationsPercent: "of enabled destinations",
    noRetryScheduled: "No reconnecting", automaticRetryScheduled: "Automatic retry scheduled",
    backendStatusTitle: "System Health", checkingBackend: "Checking backend connection...",
    backendConnected: "Backend connected successfully", backendUnavailable: "Backend connection unavailable",
    eventTimeUnavailable: "Time unavailable", qualityAlert: "ALERT",
    forwarderErrorTitle: "Unable to retrieve forwarder status",
    destinationErrorTitle: "Unable to retrieve destination status", destinationStatsFooter: "Configured destinations",
    connectedStatsDescription: "FFmpeg output processing active",
    connectedStatsFooter: "Forwarding active; platform Live is not verified",
    reconnectingStatsDescription: "Destinations awaiting retry", reconnectingStatsFooter: "Automatic reconnection",
    failedStatsDescription: "Forwarders that exhausted retries or stopped unexpectedly",
    failedStatsFooter: "Destination forwarding status", 
    noFailedForwarders: "No failed forwarders", totalConfiguredDestinations: "Total configured destinations",
    qualityEventCount: "recent events", dashboardOverview: "OVERVIEW",
    dashboardPageTitle: "Dashboard", fpsLabel: "FPS", platformFallback: "PLATFORM",
    destinationFallback: "Destination", unknownStatus: "UNKNOWN", retryAttemptLabel: "Retry",
    stoppedHistoryLabel: "Recently stopped", systemHealthLabel: "System Health",
    destinationLoadError: "Failed to fetch destinations", forwarderLoadError: "Failed to fetch forwarder status", qualityAlerts: "Quality Alerts & Incident History",
    qualitySubtitle: "Output quality changes and recovery for each destination",
    recentEvents: "recent events", noIncidents: "No quality incidents recorded",
    qualityAlertInfo: "Alerts appear when destination quality changes from normal conditions.",
    recovered: "RECOVERED", alert: "ALERT", timeUnavailable: "Time unavailable",
    incidentHistoryInfo: "Incident history is stored in the backend and remains available after restart. Intentionally stopping OBS does not generate a quality incident alert.",
    streamingArchitecture: "Streaming Architecture", singleMulti: "Single input · Multi-output",
    networkConnection: "Network Connection", connectionMonitored: "Connection status monitored",
    systemHealth: "System Health", 
    paymentGateway: "Payment Gateway",
    paymentGatewayDescription: "Duitku payment gateway configuration",
    checkingAuth: "Checking authentication...", creatingYoutube: "Creating YouTube Live",
    youtubeWait: "Please wait while your Live Control Room is being prepared.",
    creatingFacebook: "Creating Facebook Live", facebookWait: "Please wait while your Facebook Live Producer is being prepared."
  },
  id: {
    language: "Bahasa", openSidebar: "Buka sidebar", critical: "KRITIS", degraded: "MENURUN", qualityGood: "BAIK", overview: "Ringkasan", dashboard: "Dasbor", sources: "Sumber",
    destinations: "Tujuan Streaming", monitoring: "Pemantauan", analytics: "Analitik",
    activityLogs: "Log Aktivitas", system: "Sistem", channelLimitRequest: "Permintaan Batas Kanal",
    settings: "Pengaturan", helpCenter: "Pusat Bantuan", administration: "Administrasi",
    channelLimitRequests: "Permintaan Batas Kanal", billing: "Tagihan & Langganan", paymentTransactions: "Transaksi Pembayaran", paymentGateway: "Payment Gateway", userMonitoring: "Pemantauan Pengguna", monitorUsers: "Pantau pengguna terdaftar dan status online mereka.", streamOnMultiplePlatforms: "Streaming ke berbagai platform",
    systemStatus: "Status Sistem", allSystemsOperational: "Semua sistem beroperasi normal",
    collapseSidebar: "Ciutkan Sidebar", closeSidebar: "Tutup sidebar",
    searchAnything: "Cari apa saja...", clearSearch: "Hapus pencarian",
    systemOnline: "Sistem Online", systemOffline: "Sistem Offline",
    notifications: "Notifikasi", unreadNotifications: "notifikasi belum dibaca", close: "Tutup",
    noNotifications: "Tidak ada notifikasi", allCaughtUp: "Semua notifikasi sudah diperiksa.",
    markAllAsRead: "Tandai semua telah dibaca", user: "Pengguna", administrator: "Administrator",
    myProfile: "Profil Saya", signOut: "Keluar", logoutFailed: "Gagal keluar. Silakan coba lagi.",
    monitorPerformance: "Pantau performa streaming Anda.",
    streamSources: "Sumber Streaming", manageIncomingSources: "Kelola sumber streaming yang masuk.",
    managePlatforms: "Kelola platform streaming Anda.", analyzePerformance: "Analisis performa streaming Anda.",
    systemLogs: "Log Sistem", monitorEvents: "Pantau aktivitas dan log sistem.",
    configureApp: "Atur preferensi aplikasi MultiStreams.", getHelp: "Dapatkan bantuan menggunakan MultiStreams.",
    manageAccount: "Kelola informasi akun Anda.", requestCapacity: "Ajukan penambahan kapasitas kanal streaming.",
    reviewRequests: "Tinjau dan kelola permintaan batas kanal.",
    totalConfigured: "Total tujuan streaming yang dikonfigurasi", enabled: "aktif", configuredDestinations: "Tujuan streaming terkonfigurasi",
    connected: "Terhubung", ffmpegActive: "Proses output FFmpeg aktif",
    forwardingNotVerified: "Penerusan aktif; status Live platform belum terverifikasi",
    reconnecting: "Menghubungkan ulang", awaitingRetry: "Tujuan menunggu percobaan ulang",
    retryScheduled: "Percobaan ulang otomatis dijadwalkan", noReconnecting: "Tidak ada koneksi ulang",
    automaticReconnection: "Koneksi ulang otomatis", failed: "Gagal",
    failedDescription: "Forwarder kehabisan percobaan ulang atau berhenti tiba-tiba",
    requiresAttention: "Memerlukan perhatian", noFailed: "Tidak ada forwarder yang gagal",
    forwardingStatus: "Status penerusan tujuan", overviewBadge: "RINGKASAN",
    dashboardDescription: "Pantau tujuan streaming dan status sistem Anda.",
    forwarderMonitoring: "Pemantauan Forwarder", forwarderDescription: "Status proses penerusan FFmpeg secara real-time",
    loadingForwarder: "Memuat status forwarder...", unableForwarder: "Tidak dapat mengambil status forwarder",
    noActiveForwarders: "Tidak ada forwarder aktif", startObs: "Mulai streaming dari OBS untuk mengaktifkan tujuan.",
    connectedStatus: "TERHUBUNG", reconnectingStatus: "MENGHUBUNGKAN ULANG", connectingStatus: "MENGHUBUNGKAN",
    stoppingStatus: "MENGHENTIKAN", failedStatus: "GAGAL", stoppedStatus: "BERHENTI", startingStatus: "MEMULAI",
    unknown: "TIDAK DIKETAHUI", nextAttempt: "Percobaan berikutnya:", outputBitrate: "Bitrate output", uptime: "Durasi aktif",
    frames: "Frame", outputSize: "Ukuran output", ffmpegSpeed: "Kecepatan FFmpeg", streamQuality: "Kualitas streaming",
    noQualityIssues: "Tidak ditemukan masalah kualitas", recentlyStopped: "Baru saja dihentikan",
    showingRecords: "Menampilkan hingga", records: "catatan", refreshEvery: "Pembaruan otomatis setiap 3 detik",
    processMonitoring: "Pemantauan proses",
    forwarderConnectedCount: "Terhubung", forwarderReconnectingCount: "Menghubungkan ulang", forwarderFailedCount: "Gagal",
    retryLabel: "Percobaan ulang", nextAttemptLabel: "Percobaan berikutnya:", outputBitrateLabel: "Bitrate output",
    uptimeLabel: "Durasi aktif", framesLabel: "Frame", outputSizeLabel: "Ukuran output",
    ffmpegSpeedLabel: "Kecepatan FFmpeg", streamQualityLabel: "Kualitas streaming",
    paymentGateway: "Gerbang Pembayaran",
    paymentGatewayDescription: "Pengaturan Duitku dan konfigurasi gerbang pembayaran",
      destinationLabel: "Tujuan streaming",
    platformLabel: "PLATFORM",  loadingDashboard: "Memuat dashboard...",
    dashboardError: "Tidak dapat memuat data dashboard", retryAction: "Coba lagi",
    destinationCountEnabled: "aktif", enabledDestinationsPercent: "dari tujuan aktif",
    noRetryScheduled: "Tidak ada proses menghubungkan ulang", automaticRetryScheduled: "Percobaan ulang otomatis dijadwalkan",
    backendStatusTitle: "Kesehatan Sistem", checkingBackend: "Memeriksa koneksi backend...",
    backendConnected: "Backend berhasil terhubung", backendUnavailable: "Koneksi backend tidak tersedia",
    eventTimeUnavailable: "Waktu tidak tersedia", qualityAlert: "PERINGATAN",
    forwarderErrorTitle: "Tidak dapat mengambil status forwarder",
    destinationErrorTitle: "Tidak dapat mengambil status tujuan streaming", destinationStatsFooter: "Tujuan streaming terkonfigurasi",
    connectedStatsDescription: "Proses output FFmpeg aktif",
    connectedStatsFooter: "Penerusan aktif; status Live platform belum diverifikasi",
    reconnectingStatsDescription: "Tujuan streaming menunggu percobaan ulang", reconnectingStatsFooter: "Koneksi ulang otomatis",
    failedStatsDescription: "Forwarder kehabisan percobaan ulang atau berhenti secara tidak terduga",
    failedStatsFooter: "Status penerusan tujuan streaming", 
    noFailedForwarders: "Tidak ada forwarder yang gagal", totalConfiguredDestinations: "Total tujuan streaming terkonfigurasi",
    qualityEventCount: "kejadian terbaru", dashboardOverview: "RINGKASAN",
    dashboardPageTitle: "Dasbor", fpsLabel: "FPS", platformFallback: "PLATFORM",
    destinationFallback: "Tujuan streaming", unknownStatus: "TIDAK DIKETAHUI", retryAttemptLabel: "Percobaan ulang",
    stoppedHistoryLabel: "Baru saja dihentikan", systemHealthLabel: "Kesehatan Sistem",
    destinationLoadError: "Gagal mengambil data tujuan streaming", forwarderLoadError: "Gagal mengambil status forwarder", qualityAlerts: "Peringatan Kualitas & Riwayat Insiden",
    qualitySubtitle: "Perubahan kualitas output dan pemulihan setiap tujuan streaming",
    recentEvents: "kejadian terbaru", noIncidents: "Belum ada insiden kualitas",
    qualityAlertInfo: "Peringatan muncul ketika kualitas tujuan streaming berubah dari kondisi normal.",
    recovered: "PULIH", alert: "PERINGATAN", timeUnavailable: "Waktu tidak tersedia",
    incidentHistoryInfo: "Riwayat insiden tersimpan di backend dan tetap tersedia setelah server dimulai ulang. Menghentikan OBS secara sengaja tidak menghasilkan peringatan gangguan kualitas.",
    streamingArchitecture: "Arsitektur Streaming", singleMulti: "Satu input · Banyak output",
    networkConnection: "Koneksi Jaringan", connectionMonitored: "Status koneksi dipantau",
    systemHealth: "Kesehatan Sistem", 
     
    checkingAuth: "Memeriksa autentikasi...", creatingYoutube: "Membuat YouTube Live",
    youtubeWait: "Harap tunggu, Live Control Room sedang disiapkan.",
    creatingFacebook: "Membuat Facebook Live", facebookWait: "Harap tunggu, Facebook Live Producer sedang disiapkan."
  }
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    const saved = typeof window !== "undefined"
      ? window.localStorage.getItem("multistream-language")
      : null;
    return saved === "id" ? "id" : "en";
  });

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (nextLanguage) => {
    const normalized = nextLanguage === "id" ? "id" : "en";
    setLanguageState(normalized);
    window.localStorage.setItem("multistream-language", normalized);
    document.documentElement.lang = normalized;
  };

  const value = useMemo(() => ({
    language,
    setLanguage,
    t: (key) => translations[language]?.[key] ?? translations.en[key] ?? key,
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}
