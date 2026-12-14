/* =========================================================
   MULTISTREAMS SETTINGS
   ========================================================= */

import { useEffect, useState } from "react";

import { useLanguage } from "../contexts/LanguageContext";
import {
  Settings as SettingsIcon,
  Video,
  AudioLines,
  Gauge,
  Save,
  RotateCcw,
  Check,
  Info,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

/* =========================================================
   API CONFIGURATION
   ========================================================= */

const API_BASE_URL = "/api";
const SETTINGS_API_URL = `${API_BASE_URL}/settings`;

/* =========================================================
   DEFAULT SETTINGS
   ========================================================= */

const defaultSettings = {
  applicationName: "MultiStreams",

  startup: false,
  minimizeToTray: true,
  notifications: true,

  resolution: "1920x1080",
  fps: "60",
  videoEncoder: "H.264",
  bitrate: "6000",
  keyframeInterval: "2",
  preset: "medium",

  audioEncoder: "AAC",
  audioBitrate: "160",
  sampleRate: "48000",
  channels: "Stereo",

  hardwareAcceleration: false,
  lowLatency: false,
  autoReconnect: true,
  reconnectAttempts: "5",
};

/* =========================================================
   API HELPER
   ========================================================= */

const requestSettings = async (url, options = {}) => {
  const response = await fetch(url, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.headers || {}),
    },
  });

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("Invalid response from MultiStreams backend.");
  }

  if (!response.ok) {
    throw new Error(
      result?.message || `Request failed (${response.status})`
    );
  }

  if (!result.success) {
    throw new Error(result.message || "Settings request failed.");
  }

  return result;
};

/* =========================================================
   SECTION HEADER
   ========================================================= */

function SectionHeader({ title, description }) {
  return (
    <div className="mb-5">
      <h3 className="text-base font-semibold text-white">
        {title}
      </h3>

      <p className="mt-1 text-sm text-zinc-500">
        {description}
      </p>
    </div>
  );
}

/* =========================================================
   SETTINGS CARD
   ========================================================= */

function SettingsCard({ children }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#111118] p-5 sm:p-6">
      {children}
    </div>
  );
}

/* =========================================================
   INPUT FIELD
   ========================================================= */

function InputField({
  label,
  description,
  value,
  onChange,
  type = "text",
  placeholder,
  min,
  max,
  disabled = false,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-zinc-300">
        {label}
      </label>

      {description && (
        <p className="mb-2 text-xs text-zinc-500">
          {description}
        </p>
      )}

      <input
        type={type}
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        max={max}
        disabled={disabled}
        className={`w-full rounded-xl ${disabled ? "cursor-not-allowed opacity-60" : ""} border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50`}
      />
    </div>
  );
}

/* =========================================================
   SELECT FIELD
   ========================================================= */

function SelectField({
  label,
  description,
  value,
  onChange,
  options,
  disabled = false,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-zinc-300">
        {label}
      </label>

      {description && (
        <p className="mb-2 text-xs text-zinc-500">
          {description}
        </p>
      )}

      <select
        value={value ?? ""}
        onChange={onChange}
        disabled={disabled}
        className={`w-full rounded-xl border border-white/10 bg-[#1a1a22] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/* =========================================================
   TOGGLE SETTING
   ========================================================= */

function ToggleSetting({
  label,
  description,
  checked,
  onChange,
  disabled = false,
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-white">
          {label}
        </p>

        {description && (
          <p className="mt-1 text-xs leading-relaxed text-zinc-500">
            {description}
          </p>
        )}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked
            ? "bg-indigo-500"
            : "bg-zinc-700"
        } ${
          disabled
            ? "cursor-not-allowed opacity-50"
            : "cursor-pointer"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
            checked
              ? "left-6"
              : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

/* =========================================================
   SETTINGS PAGE
   ========================================================= */

export default function Settings({ isAdmin = false }) {
  const { language } = useLanguage();
  const tr = (value) => {
    if (language !== "id") return value;
    const translations = {
      "Settings": "Pengaturan",
      "Read-only mode": "Mode hanya baca",
      "You can view system settings, but only an administrator can make changes.": "Anda dapat melihat pengaturan sistem, tetapi hanya Admin yang dapat mengubahnya.",
      "Administrator access required": "Hanya Admin yang dapat mengubah pengaturan",
      "Configure application preferences and streaming options.": "Atur preferensi aplikasi dan opsi streaming.",
      "Reset": "Atur Ulang",
      "Save Changes": "Simpan Perubahan",
      "Saving...": "Menyimpan...",
      "Saved": "Tersimpan",
      "Settings Error": "Kesalahan Pengaturan",
      "Success": "Berhasil",
      "General": "Umum",
      "Performance": "Performa",
      "Loading settings from backend...": "Memuat pengaturan dari server...",
      "Application": "Aplikasi",
      "Customize general application behavior.": "Sesuaikan perilaku umum aplikasi.",
      "Application Name": "Nama Aplikasi",
      "Startup & Behavior": "Startup & Perilaku",
      "Configure how MultiStreams behaves.": "Atur cara kerja MultiStreams.",
      "Launch at Startup": "Jalankan saat Komputer Dinyalakan",
      "Automatically start MultiStreams when your computer starts.": "Jalankan MultiStreams secara otomatis saat komputer dinyalakan.",
      "Minimize to Tray": "Minimalkan ke Tray",
      "Keep the application running in the system tray when minimized.": "Biarkan aplikasi tetap berjalan di area notifikasi saat diminimalkan.",
      "Notifications": "Notifikasi",
      "Show notifications when streaming events occur.": "Tampilkan notifikasi saat terjadi aktivitas streaming.",
      "Performance Optimization": "Optimalisasi Performa",
      "Adjust performance options for streaming.": "Sesuaikan opsi performa untuk streaming.",
      "Hardware Acceleration": "Akselerasi Perangkat Keras",
      "Use supported hardware encoding capabilities.": "Gunakan kemampuan encoding perangkat keras yang didukung.",
      "Low Latency Mode": "Mode Latensi Rendah",
      "Prioritize lower streaming latency.": "Prioritaskan latensi streaming yang lebih rendah.",
      "Automatic Reconnection": "Koneksi Ulang Otomatis",
      "Automatically reconnect when a destination connection is interrupted.": "Hubungkan kembali secara otomatis ketika koneksi tujuan streaming terputus.",
      "Reconnection": "Koneksi Ulang",
      "Configure reconnection behavior.": "Atur perilaku koneksi ulang.",
      "Maximum Reconnection Attempts": "Maksimum Percobaan Koneksi Ulang",
      "Maximum number of reconnection attempts.": "Jumlah maksimum percobaan koneksi ulang.",
      "Backend Storage": "Penyimpanan Backend",
      "Settings are retrieved from and saved to the MultiStreams backend.": "Pengaturan diambil dari dan disimpan ke backend MultiStreams.",
      "Changes will remain stored after refreshing the application.": "Perubahan akan tetap tersimpan setelah aplikasi dimuat ulang.",
      "Reset all settings to their default values?": "Kembalikan semua pengaturan ke nilai bawaan?",
      "Settings saved successfully.": "Pengaturan berhasil disimpan.",
      "Settings reset successfully.": "Pengaturan berhasil dikembalikan ke nilai bawaan.",
      "Failed to load settings from backend.": "Gagal memuat pengaturan dari backend.",
      "Failed to save settings.": "Gagal menyimpan pengaturan.",
      "Failed to reset settings.": "Gagal mengembalikan pengaturan.",
      "Invalid response from MultiStreams backend.": "Respons dari backend MultiStreams tidak valid.",
      "Settings request failed.": "Permintaan pengaturan gagal.",
    };
    return translations[value] || value;
  };
  const localizeError = (message) => {
    if (language !== "id" || typeof message !== "string") return message;
    const known = {
      "Network Error": "Terjadi kesalahan jaringan.",
      "Failed to fetch": "Tidak dapat terhubung ke server.",
      "Unauthorized": "Sesi Anda telah berakhir. Silakan masuk kembali.",
      "Forbidden": "Anda tidak memiliki izin untuk melakukan tindakan ini.",
    };
    return known[message] || tr(message);
  };

  const [settings, setSettings] = useState(defaultSettings);

  const [activeTab, setActiveTab] = useState("general");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [saved, setSaved] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  /* =======================================================
     LOAD SETTINGS FROM BACKEND
     ======================================================= */

  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        setError("");
        setMessage("");

        const result = await requestSettings(
          SETTINGS_API_URL
        );

        setSettings({
          ...defaultSettings,
          ...result.data,
        });
      } catch (err) {
        console.error("Load Settings Error:", err);

        setError(
          err.message ||
            "Failed to load settings from backend."
        );
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  /* =======================================================
     UPDATE SETTINGS
     ======================================================= */

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSaved(false);
    setError("");
    setMessage("");
  };

  /* =======================================================
     SAVE SETTINGS
     ======================================================= */

  const saveSettings = async () => {
    try {
      setSaving(true);
      setSaved(false);
      setError("");
      setMessage("");

      const result = await requestSettings(SETTINGS_API_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      const nextSettings = { ...defaultSettings, ...result.data };
      setSettings(nextSettings);

      setSaved(true);
      setMessage("Settings saved successfully.");
    } catch (err) {
      console.error("Save Settings Error:", err);
      setError(err.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const resetSettings = async () => {
    const confirmed = window.confirm(
      tr("Reset all settings to their default values?")
    );

    if (!confirmed) return;

    try {
      setSaving(true);
      setSaved(false);
      setError("");
      setMessage("");

      const result = await requestSettings(`${SETTINGS_API_URL}/reset`, {
        method: "POST",
      });

      const nextSettings = { ...defaultSettings, ...result.data };
      setSettings(nextSettings);

      setSaved(true);
      setMessage("Settings reset successfully.");
    } catch (err) {
      console.error("Reset Settings Error:", err);
      setError(err.message || "Failed to reset settings.");
    } finally {
      setSaving(false);
    }
  };

  /* =======================================================
     TABS
     ======================================================= */

  const tabs = [
    {
      id: "general",
      label: tr("General"),
      icon: SettingsIcon,
    },
    {
      id: "performance",
      label: tr("Performance"),
      icon: Gauge,
    },
  ];

  /* =======================================================
     LOADING STATE
     ======================================================= */

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="flex items-center gap-3 text-zinc-400">
          <LoaderCircle className="h-5 w-5 animate-spin text-indigo-400" />

          <span className="text-sm">
            {tr("Loading settings from backend...")}
          </span>
        </div>
      </div>
    );
  }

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
            {tr("Settings")}
          </h1>

          <p className="mt-1 text-sm text-zinc-500">
            {tr("Configure application preferences and streaming options.")}
          </p>
        </div>

        <div className="flex gap-2">

          {/* RESET */}

          <button
            type="button"
            onClick={resetSettings}
            disabled={saving || !isAdmin}
            title={!isAdmin ? tr("Administrator access required") : undefined}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#111118] px-4 py-2.5 text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <RotateCcw className="h-4 w-4" />
            )}

            {tr("Reset")}
          </button>

          {/* SAVE */}

          <button
            type="button"
            onClick={saveSettings}
            disabled={saving || !isAdmin}
            title={!isAdmin ? tr("Administrator access required") : undefined}
            className="flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : saved ? (
              <Check className="h-4 w-4" />
            ) : (
              <Save className="h-4 w-4" />
            )}

            {saving
              ? tr("Saving...")
              : saved
              ? tr("Saved")
              : tr("Save Changes")}
          </button>

        </div>
      </div>

      {!isAdmin && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div>
            <p className="text-sm font-medium text-amber-300">
              {tr("Read-only mode")}
            </p>
            <p className="mt-1 text-sm text-amber-200/70">
              {tr("You can view system settings, but only an administrator can make changes.")}
            </p>
          </div>
        </div>
      )}

      {/* ================================================== */}
      {/* STATUS MESSAGE */}
      {/* ================================================== */}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />

          <div>
            <p className="text-sm font-medium text-red-400">
              {tr("Settings Error")}
            </p>

            <p className="mt-1 text-sm text-red-300/80">
              {localizeError(error)}
            </p>
          </div>
        </div>
      )}

      {message && !error && (
        <div className="flex items-start gap-3 rounded-xl border border-green-500/20 bg-green-500/5 p-4">
          <Check className="mt-0.5 h-5 w-5 shrink-0 text-green-400" />

          <div>
            <p className="text-sm font-medium text-green-400">
              {tr("Success")}
            </p>

            <p className="mt-1 text-sm text-green-300/80">
              {message}
            </p>
          </div>
        </div>
      )}

      {/* ================================================== */}
      {/* SETTINGS NAVIGATION */}
      {/* ================================================== */}

      <div className="flex gap-2 overflow-x-auto rounded-2xl border border-white/10 bg-[#111118] p-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition ${
                activeTab === tab.id
                  ? "bg-indigo-500 text-white"
                  : "text-zinc-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />

              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ================================================== */}
      {/* GENERAL SETTINGS */}
      {/* ================================================== */}

      {activeTab === "general" && (
        <div className="space-y-5">

          <SettingsCard>
            <SectionHeader
              title={tr("Application")}
              description={tr("Customize general application behavior.")}
            />

            <div className="space-y-5">

              <InputField
                label={tr("Application Name")}
                value={settings.applicationName}
                onChange={(e) =>
                  updateSetting(
                    "applicationName",
                    e.target.value
                  )
                }
                disabled={!isAdmin}
              />

            </div>
          </SettingsCard>

          <SettingsCard>
            <SectionHeader
              title={tr("Startup & Behavior")}
              description={tr("Configure how MultiStreams behaves.")}
            />

            <div className="divide-y divide-white/5">

              <ToggleSetting
                label={tr("Launch at Startup")}
                description={tr("Automatically start MultiStreams when your computer starts.")}
                checked={settings.startup}
                onChange={(value) =>
                  updateSetting("startup", value)
                }
                disabled={!isAdmin}
              />

              <ToggleSetting
                label={tr("Minimize to Tray")}
                description={tr("Keep the application running in the system tray when minimized.")}
                checked={settings.minimizeToTray}
                onChange={(value) =>
                  updateSetting(
                    "minimizeToTray",
                    value
                  )
                }
                disabled={!isAdmin}
              />

              <ToggleSetting
                label={tr("Notifications")}
                description={tr("Show notifications when streaming events occur.")}
                checked={settings.notifications}
                onChange={(value) =>
                  updateSetting(
                    "notifications",
                    value
                  )
                }
                disabled={!isAdmin}
              />

            </div>
          </SettingsCard>

        </div>
      )}

      {/* ================================================== */}
      {/* PERFORMANCE SETTINGS */}
      {/* ================================================== */}

      {activeTab === "performance" && (
        <div className="space-y-5">

          <SettingsCard>
            <SectionHeader
              title={tr("Performance Optimization")}
              description={tr("Adjust performance options for streaming.")}
            />

            <div className="divide-y divide-white/5">

              <ToggleSetting
                label={tr("Hardware Acceleration")}
                description={tr("Use supported hardware encoding capabilities.")}
                checked={settings.hardwareAcceleration}
                onChange={(value) =>
                  updateSetting(
                    "hardwareAcceleration",
                    value
                  )
                }
                disabled={!isAdmin}
              />

              <ToggleSetting
                label={tr("Low Latency Mode")}
                description={tr("Prioritize lower streaming latency.")}
                checked={settings.lowLatency}
                onChange={(value) =>
                  updateSetting(
                    "lowLatency",
                    value
                  )
                }
                disabled={!isAdmin}
              />

              <ToggleSetting
                label={tr("Automatic Reconnection")}
                description={tr("Automatically reconnect when a destination connection is interrupted.")}
                checked={settings.autoReconnect}
                onChange={(value) =>
                  updateSetting(
                    "autoReconnect",
                    value
                  )
                }
                disabled={!isAdmin}
              />

            </div>
          </SettingsCard>

          <SettingsCard>
            <SectionHeader
              title={tr("Reconnection")}
              description={tr("Configure reconnection behavior.")}
            />

            <InputField
              label={tr("Maximum Reconnection Attempts")}
              description={tr("Maximum number of reconnection attempts.")}
              type="number"
              min="0"
              value={settings.reconnectAttempts}
              onChange={(e) =>
                updateSetting(
                  "reconnectAttempts",
                  e.target.value
                )
              }
              disabled={!isAdmin}
            />

          </SettingsCard>

        </div>
      )}

      {/* ================================================== */}
      {/* BACKEND INFORMATION */}
      {/* ================================================== */}

      <div className="flex items-start gap-3 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-4">

        <Info className="mt-0.5 h-5 w-5 shrink-0 text-indigo-400" />

        <div>
          <p className="text-sm font-medium text-white">
            {tr("Backend Storage")}
          </p>

          <p className="mt-1 text-xs leading-relaxed text-zinc-500">
            {tr("Settings are retrieved from and saved to the MultiStreams backend.")}
            {tr("Changes will remain stored after refreshing the application.")}
          </p>
        </div>

      </div>

    </div>
  );
}