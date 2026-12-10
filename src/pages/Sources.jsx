import { api } from "../services/api";
import { useEffect, useRef, useState } from "react";

import { useLanguage } from "../contexts/LanguageContext";
import {
  Video,
  FileVideo,
  Mic,
  Radio,
  Plus,
  Settings2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Power,
  X,
  Activity,
  Search,
  Play,
  Square,
  RefreshCw,
} from "lucide-react";

  // =====================================================
  // ACTIVITY LOG HELPER  <-- TARUH DI SINI
  // =====================================================

  async function logSourceActivity({
    type = "info",
    title,
    description,
    source = null,
    metadata = {},
  }) {
    try {
      await api.createActivityLog({
        type,
        category: "source",
        title,
        description,
        destination: source?.name || "Source Manager",
        metadata: {
          sourceId: source?.id ?? null,
          sourceType: source?.type ?? null,
          ...metadata,
        },
      });
    } catch (error) {
      console.error(
        "Failed to create source activity log:",
        error
      );
    }
  }
/* =========================================================
   SOURCE TYPES
========================================================= */

const sourceTypes = {
  camera: {
    label: "Camera",
    icon: Video,
    color: "text-blue-400",
    background: "bg-blue-500/10",
  },

  video: {
    label: "Video File",
    icon: FileVideo,
    color: "text-amber-400",
    background: "bg-amber-500/10",
  },

  audio: {
    label: "Audio Input",
    icon: Mic,
    color: "text-emerald-400",
    background: "bg-emerald-500/10",
  },

  rtmp: {
    label: "RTMP Input",
    icon: Radio,
    color: "text-rose-400",
    background: "bg-rose-500/10",
  },
};

/* =========================================================
   STATUS BADGE
========================================================= */

function SourceStatusBadge({ status }) {
  const active = status === "active";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
        active
          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
          : "border-slate-500/20 bg-slate-500/10 text-slate-400"
      }`}
    >
      {active ? (
        <CheckCircle2 size={13} />
    ) : (
      <AlertCircle size={13} />
    )}

    {active ? "Active" : "Inactive"}
  </span>
  );
}
/* =========================================================
   SOURCE CARD
========================================================= */

function SourceCard({
  source,
  onToggle,
  onSettings,
  onDelete,
}) {
  const config = sourceTypes[source.type];
  const Icon = config.icon;

  return (
    <div className="group rounded-xl border border-white/5 bg-[#15151e] p-4 transition hover:border-white/10 hover:bg-[#191923]">

      <div className="flex items-start justify-between gap-3">

        <div className="flex items-center gap-3">

          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${config.background}`}
          >
            <Icon size={21} className={config.color} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">
              {source.name}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              {config.label}
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={() => onSettings(source)}
          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white/5 hover:text-white"
          aria-label={`Settings for ${source.name}`}
        >
          <Settings2 size={17} />
        </button>

      </div>

      <div className="mt-4 flex items-center justify-between">
        <SourceStatusBadge status={source.status} />

        {source.status === "active" && (
          <span className="flex items-center gap-1.5 text-xs text-emerald-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Running
          </span>
        )}
      </div>

      <div className="mt-4 space-y-3 border-t border-white/5 pt-4">

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            Input
          </span>

          <span className="truncate text-xs font-medium text-slate-300">
            {source.device || "Not configured"}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Resolution
          </span>

          <span className="text-xs font-medium text-slate-300">
            {source.resolution || "-"}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Frame Rate
          </span>

          <span className="text-xs font-medium text-slate-300">
            {source.fps || "-"}
          </span>
        </div>

      </div>

      <div className="mt-4 flex gap-2">

        <button
          type="button"
          onClick={() => onToggle(source.id)}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
            source.status === "active"
              ? "border-white/5 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07] hover:text-white"
              : "border-emerald-500/10 bg-emerald-500/5 text-emerald-400 hover:bg-emerald-500/10"
          }`}
        >
          <Power size={14} />

          {source.status === "active"
            ? "Disable"
            : "Enable"}
        </button>

        <button
          type="button"
          onClick={() => onDelete(source.id)}
          className="flex items-center justify-center rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2 text-slate-500 transition hover:border-red-500/10 hover:bg-red-500/5 hover:text-red-400"
          aria-label={`Remove ${source.name}`}
        >
          <Trash2 size={14} />
        </button>

      </div>

    </div>
  );
}

/* =========================================================
   ADD SOURCE MODAL
========================================================= */

function AddSourceModal({ onClose, onAdd }) {
  const [sourceType, setSourceType] = useState("camera");
  const [sourceName, setSourceName] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const config = sourceTypes[sourceType];

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");
    setIsSubmitting(true);

    const newSource = {
      id: Date.now(),
      name:
        sourceName.trim() ||
        `${config.label} ${Date.now().toString().slice(-4)}`,
      type: sourceType,
      device: "",
      resolution: "-",
      fps: "-",
      status: "inactive",
      settings: {},
    };

    try {
      await onAdd(newSource);
      onClose();
    } catch (error) {
      setSubmitError(error.message || "Failed to add source.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#15151e] shadow-2xl">

        <div className="flex items-center justify-between border-b border-white/5 p-5">

          <div>
            <h2 className="text-base font-semibold text-white">
              Add Source
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Add a new input to your streaming setup
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <X size={18} />
          </button>

        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">

          <div>
            <label className="mb-2 block text-xs font-medium text-slate-400">
              Source Type
            </label>

            <select
              value={sourceType}
              onChange={(event) => setSourceType(event.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#1c1c27] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500/50"
            >
              <option value="camera">Camera</option>
              <option value="video">Video File</option>
              <option value="audio">Audio Input</option>
              <option value="rtmp">RTMP Input</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-slate-400">
              Source Name
            </label>

            <input
              type="text"
              value={sourceName}
              onChange={(event) => setSourceName(event.target.value)}
              placeholder="Enter source name"
              className="w-full rounded-lg border border-white/10 bg-[#1c1c27] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-violet-500/50"
            />
          </div>

          <div className="rounded-lg border border-violet-500/10 bg-violet-500/5 p-3">
            <p className="text-xs leading-relaxed text-slate-400">
              Configure the input device, file, or RTMP connection
              after creating this source.
            </p>
          </div>

          {submitError && (
            <div className="rounded-lg border border-red-500/10 bg-red-500/5 p-3">
              <p className="text-xs leading-relaxed text-red-400">
                {submitError}
              </p>
            </div>
          )}

          <div className="flex gap-2 pt-2">

            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-slate-300 transition hover:bg-white/[0.07]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? (
                <RefreshCw size={14} className="animate-spin" />
              ) : (
                <Plus size={14} />
              )}
              {isSubmitting ? "Creating..." : "Add Source"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

/* =========================================================
   SOURCE SETTINGS MODAL
========================================================= */

function SourceSettingsModal({
  source,
  onClose,
  onSave,
  onStart,
  onStop,
  onLog,
}) {
  const [devices, setDevices] = useState([]);
  const [sourceName, setSourceName] = useState(source.name || "");
  const [deviceId, setDeviceId] = useState(
    source.settings?.deviceId || ""
  );

  const [file, setFile] = useState(source.settings?.file || null);
  const [rtmpUrl, setRtmpUrl] = useState(
    source.settings?.rtmpUrl || ""
  );

  const [error, setError] = useState("");
  const [loadingDevices, setLoadingDevices] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const videoRef = useRef(null);
  const audioRef = useRef(null);

  const config = sourceTypes[source.type];
  const Icon = config.icon;

  useEffect(() => {
    if (
      source.type === "camera" ||
      source.type === "audio"
    ) {
      loadDevices();
    }
  }, [source.type]);

  async function loadDevices() {
    setLoadingDevices(true);
    setError("");

    try {
      if (!navigator.mediaDevices?.enumerateDevices) {
        throw new Error(
          "Device detection is not supported by this browser."
        );
      }

      const availableDevices =
        await navigator.mediaDevices.enumerateDevices();

      const filteredDevices = availableDevices.filter((device) => {
        if (source.type === "camera") {
          return device.kind === "videoinput";
        }

        return device.kind === "audioinput";
      });

      setDevices(filteredDevices);

      if (!deviceId && filteredDevices.length > 0) {
        setDeviceId(filteredDevices[0].deviceId);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingDevices(false);
    }
  }

  async function handleSave() {
    setError("");
    setSaveMessage("");

    const trimmedSourceName = sourceName.trim();

    if (!trimmedSourceName) {
      setError("Source name cannot be empty.");
      return;
    }

    try {
      await onSave(source.id, {
        name: trimmedSourceName,
        deviceId,
        file,
        rtmpUrl,
        device:
          source.type === "camera" || source.type === "audio"
            ? devices.find((device) => device.deviceId === deviceId)?.label || "Selected device"
            : source.type === "video"
              ? file?.name || source.settings?.fileName || "No video selected"
              : rtmpUrl || "RTMP Input",
      });

      setSaveMessage("Settings saved successfully.");
    } catch (err) {
      setError(err.message || "Failed to save settings.");
    }
  }

  async function handlePreview() {
  setError("");

  try {
    if (source.type === "camera") {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          deviceId: deviceId
            ? { exact: deviceId }
            : undefined,
        },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      onStart(source.id, stream);
    }

    if (source.type === "audio") {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          deviceId: deviceId
            ? { exact: deviceId }
            : undefined,
        },
        video: false,
      });

      if (audioRef.current) {
        audioRef.current.srcObject = stream;
      }

      onStart(source.id, stream);
    }

    if (source.type === "video") {
      if (!file) {
        throw new Error("Please select a video file first.");
      }

      if (videoRef.current) {
        videoRef.current.src = URL.createObjectURL(file);
        await videoRef.current.play();
      }

      onStart(source.id, null);
    }

    if (source.type === "rtmp") {
      if (!rtmpUrl.trim()) {
        throw new Error("Please enter an RTMP URL.");
      }

      await handleSave();

      setError(
        "RTMP configuration saved. RTMP ingestion is not yet connected to the media engine."
      );
    }
  } catch (err) {
    const errorMessage =
      err.message || "Unable to start source.";

    setError(errorMessage);

    onLog?.({
      type: "error",
      title: "Source Preview Failed",
      description: `${source.name}: ${errorMessage}`,
      source,
      metadata: {
        action: "preview_failed",
        errorName: err.name || "UnknownError",
      },
    });
  }
}

  function handleStopPreview() {
  // Stop seluruh track video/audio
  const videoStream = videoRef.current?.srcObject;

  if (videoStream) {
    videoStream.getTracks().forEach((track) => {
      track.stop();
    });

    videoRef.current.srcObject = null;
  }

  // Bersihkan preview video
  if (videoRef.current) {
    videoRef.current.pause();
    videoRef.current.removeAttribute("src");
    videoRef.current.load();
  }

  // Stop audio stream
  const audioStream = audioRef.current?.srcObject;

  if (audioStream) {
    audioStream.getTracks().forEach((track) => {
      track.stop();
    });

    audioRef.current.srcObject = null;
  }

  // Update status Source di parent
  onStop(source.id);
}
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-[#15151e] shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/5 p-5">

          <div className="flex items-center gap-3">

            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${config.background}`}>
              <Icon size={20} className={config.color} />
            </div>

            <div>
              <h2 className="text-base font-semibold text-white">
                Source Settings
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {source.name}
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <X size={18} />
          </button>

        </div>

        <div className="space-y-5 p-5">

          {/* Source Name */}
          <div>
            <label className="mb-2 block text-xs font-medium text-slate-400">
              Source Name
            </label>

            <input
              type="text"
              value={sourceName}
              onChange={(event) => setSourceName(event.target.value)}
              placeholder="Enter source name"
              maxLength={100}
              className="w-full rounded-lg border border-white/10 bg-[#1c1c27] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-violet-500/50"
            />
          </div>

          {/* Status */}
          <div className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] p-3">
            <span className="text-xs text-slate-400">
              Source Status
            </span>

            <SourceStatusBadge status={source.status} />
          </div>

          {/* Camera */}
          {source.type === "camera" && (
            <>
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-400">
                  Camera Device
                </label>

                <select
                  value={deviceId}
                  onChange={(event) => setDeviceId(event.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#1c1c27] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500/50"
                >
                  {devices.map((device, index) => (
                    <option
                      key={device.deviceId}
                      value={device.deviceId}
                    >
                      {device.label || `Camera ${index + 1}`}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={loadDevices}
                  className="mt-2 flex items-center gap-2 text-xs text-violet-400 hover:text-violet-300"
                >
                  <RefreshCw size={13} />
                  Refresh Devices
                </button>
              </div>

              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="aspect-video w-full rounded-lg bg-black object-contain"
              />
            </>
          )}

          {/* Video */}
          {source.type === "video" && (
            <>
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-400">
                  Video File
                </label>

                <input
                  type="file"
                  accept="video/*"
                  onChange={(event) =>
                    setFile(event.target.files?.[0] || null)
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#1c1c27] p-2 text-xs text-slate-300 file:mr-3 file:rounded-md file:border-0 file:bg-violet-600 file:px-3 file:py-2 file:text-xs file:text-white"
                />

                {file && (
                  <p className="mt-2 truncate text-xs text-emerald-400">
                    Selected: {file.name}
                  </p>
                )}
              </div>

              <video
                ref={videoRef}
                controls
                playsInline
                className="aspect-video w-full rounded-lg bg-black object-contain"
              />
            </>
          )}

          {/* Audio */}
          {source.type === "audio" && (
            <>
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-400">
                  Microphone / Audio Device
                </label>

                <select
                  value={deviceId}
                  onChange={(event) => setDeviceId(event.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#1c1c27] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500/50"
                >
                  {devices.map((device, index) => (
                    <option
                      key={device.deviceId}
                      value={device.deviceId}
                    >
                      {device.label || `Audio Device ${index + 1}`}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={loadDevices}
                  className="mt-2 flex items-center gap-2 text-xs text-violet-400 hover:text-violet-300"
                >
                  <RefreshCw size={13} />
                  Refresh Devices
                </button>
              </div>

              <audio ref={audioRef} autoPlay controls className="w-full" />

              <div className="rounded-lg border border-white/5 bg-white/[0.02] p-3">
                <p className="text-xs text-slate-400">
                  Audio capture is available for browser preview.
                  Streaming-engine integration will be added separately.
                </p>
              </div>
            </>
          )}

          {/* RTMP */}
          {source.type === "rtmp" && (
            <>
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-400">
                  RTMP Input URL
                </label>

                <input
                  type="text"
                  value={rtmpUrl}
                  onChange={(event) => setRtmpUrl(event.target.value)}
                  placeholder={
                    import.meta.env.VITE_RTMP_SERVER_URL ||
                    (import.meta.env.DEV
                      ? "rtmp://localhost:1935/live/<stream-key>"
                      : `rtmp://rtmp.multistreams.id:${import.meta.env.VITE_RTMP_PORT || "1935"}/live/<stream-key>`)
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#1c1c27] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-violet-500/50"
                />
              </div>

              <div className="rounded-lg border border-rose-500/10 bg-rose-500/5 p-3">
                <p className="text-xs leading-relaxed text-slate-400">
                  This RTMP source receives your MultiStreams input. Your account Stream Key is persistent and can be reset only by the account owner.
                </p>
              </div>
            </>
          )}

          {loadingDevices && (
            <p className="text-xs text-slate-500">
              Detecting devices...
            </p>
          )}

          {error && (
            <div className="rounded-lg border border-amber-500/10 bg-amber-500/5 p-3">
              <p className="text-xs leading-relaxed text-amber-400">
                {error}
              </p>
            </div>
          )}
          {saveMessage && (
            <div className="rounded-lg border border-emerald-500/10 bg-emerald-500/5 p-3">
               <p className="text-xs text-emerald-400">
                 ✓ {saveMessage}
               </p>
              </div>
          )}
          {/* Actions */}
          <div className="flex gap-2">

            <button
              type="button"
              onClick={handleSave}
              className="flex-1 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-slate-300 transition hover:bg-white/[0.07]"
            >
              Save Settings
            </button>

            {source.status === "active" ? (
              <button
                type="button"
                onClick={handleStopPreview}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-medium text-white transition hover:bg-red-500"
              >
                <Square size={14} />
                Stop
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePreview}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-medium text-white transition hover:bg-violet-500"
              >
                <Play size={14} />
                Start Preview
              </button>
            )}

          </div>

        </div>

      </div>

    </div>
  );
  
}

/* =========================================================
   MAIN SOURCES COMPONENT
========================================================= */

function Sources() {
  const { language } = useLanguage();
  const tr = (value) => language === "id" ? ({'Stream Sources': 'Sumber Streaming', 'Manage video and audio inputs for your streaming setup.': 'Kelola input video dan audio untuk pengaturan streaming Anda.', 'Checking Limit...': 'Memeriksa Batas...', 'Channel Limit Reached': 'Batas Kanal Tercapai', 'Add Source': 'Tambah Sumber', 'Source Management': 'Pengelolaan Sumber', 'Configure camera, video, audio, and RTMP inputs.': 'Atur input kamera, video, audio, dan RTMP.', 'Browser Input Manager': 'Pengelola Input Browser', 'Channel Capacity': 'Kapasitas Kanal', 'Monitor your available source capacity.': 'Pantau kapasitas sumber yang tersedia.', 'Loading limit...': 'Memuat batas...', 'Limit information unavailable': 'Informasi batas tidak tersedia', 'Unlimited Capacity': 'Kapasitas Tanpa Batas', 'Capacity Reached': 'Kapasitas Tercapai', 'Capacity Available': 'Kapasitas Tersedia', 'Retry': 'Coba Lagi', 'Base Limit': 'Batas Dasar', 'Default account capacity': 'Kapasitas akun bawaan', 'Additional Channels': 'Kanal Tambahan', 'Active channel grants': 'Penambahan kanal aktif', 'Effective Limit': 'Batas Efektif', 'Total available capacity': 'Total kapasitas tersedia', 'Sources Used': 'Sumber Digunakan', 'Loading sources...': 'Memuat sumber...', 'Activity Logs': 'Log Aktivitas', 'Monitor application activities, events, and errors.': 'Pantau aktivitas aplikasi, kejadian, dan kesalahan.', 'Refresh': 'Muat Ulang', 'Export': 'Ekspor', 'Clearing...': 'Menghapus...', 'Clear Logs': 'Hapus Log', 'Search activity logs...': 'Cari log aktivitas...', 'All Categories': 'Semua Kategori', 'No activity logs found': 'Tidak ada log aktivitas', 'No logs available': 'Belum ada log', 'Settings': 'Pengaturan', 'Streaming': 'Streaming', 'Source': 'Sumber', 'Destination': 'Tujuan Streaming', 'System': 'Sistem', 'Success': 'Berhasil', 'Warning': 'Peringatan', 'Error': 'Kesalahan', 'Info': 'Informasi', 'All': 'Semua', 'Loading activity logs...': 'Memuat log aktivitas...', 'Help Center': 'Pusat Bantuan', 'Learn how to use MultiStreams and troubleshoot common problems.': 'Pelajari cara menggunakan MultiStreams dan mengatasi masalah umum.', 'How can we help you?': 'Apa yang dapat kami bantu?', 'Search guides, tutorials, and frequently asked questions.': 'Cari panduan, tutorial, dan pertanyaan yang sering diajukan.', 'Search for help...': 'Cari bantuan...', 'Quick Help': 'Bantuan Cepat', 'Getting Started': 'Memulai', 'Sources': 'Sumber', 'Destinations': 'Tujuan Streaming', 'Live Sessions': 'Sesi Live', 'Search Results': 'Hasil Pencarian', 'Documentation': 'Dokumentasi', 'Browse our guides and tutorials': 'Jelajahi panduan dan tutorial kami', 'No articles found': 'Artikel tidak ditemukan', 'Try searching with different keywords.': 'Coba gunakan kata kunci lain.', 'Frequently Asked Questions': 'Pertanyaan yang Sering Diajukan', 'Answers to common questions.': 'Jawaban untuk pertanyaan umum.', 'Troubleshooting': 'Pemecahan Masalah', 'Need More Help?': 'Butuh Bantuan Lebih Lanjut?', 'More support options will be available in future releases.': 'Pilihan dukungan lainnya akan tersedia pada rilis mendatang.', 'MultiStreams Documentation': 'Dokumentasi MultiStreams', 'Close': 'Tutup', 'General': 'Umum', 'Video': 'Video', 'Audio': 'Audio', 'Performance': 'Performa', 'Save Changes': 'Simpan Perubahan', 'Saving...': 'Menyimpan...', 'Saved successfully': 'Berhasil disimpan', 'Loading settings...': 'Memuat pengaturan...', 'Reset to Default': 'Kembalikan ke Bawaan', 'Application Settings': 'Pengaturan Aplikasi', 'Video Settings': 'Pengaturan Video', 'Audio Settings': 'Pengaturan Audio', 'Performance Settings': 'Pengaturan Performa', 'Resolution': 'Resolusi', 'Frame Rate': 'Frame Rate', 'Video Encoder': 'Encoder Video', 'Bitrate': 'Bitrate', 'Keyframe Interval': 'Interval Keyframe', 'Preset': 'Preset', 'Audio Encoder': 'Encoder Audio', 'Audio Bitrate': 'Bitrate Audio', 'Sample Rate': 'Sample Rate', 'Channels': 'Kanal', 'Enable Notifications': 'Aktifkan Notifikasi', 'Theme': 'Tema', 'Startup': 'Saat Startup', 'Minimize to Tray': 'Minimalkan ke Tray'}[value] || value) : value;

  const [sources, setSources] = useState([]);
  const [loadingSources, setLoadingSources] = useState(true);
  const [sourcesError, setSourcesError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [channelLimitStatus, setChannelLimitStatus] = useState(null);
  const [loadingChannelLimit, setLoadingChannelLimit] = useState(true);
  const [channelLimitError, setChannelLimitError] = useState("");

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedSource, setSelectedSource] = useState(null);

  const streamsRef = useRef({});
  const autoReconnectAttemptedRef = useRef(false);
  const deviceChangeHandlersRef = useRef({});
  const trackHandlersRef = useRef({});
  const sourceHealthRef = useRef({});

  /* =====================================================
     LOAD SOURCES FROM BACKEND
  ===================================================== */

  async function loadSources() {
    try {
      setLoadingSources(true);
      setSourcesError("");

      const response = await api.getSources();
      if (!response?.success) {
        throw new Error(response?.message || "Failed to load sources.");
      }

      setSources((response.data || []).map((source) => ({
        ...source,
        device: source.settings?.device || "",
        wasActive: false,
        status: "inactive",
      })));
    } catch (error) {
      console.error("[Sources] Failed to load:", error);
      setSourcesError(error.message || "Failed to load sources.");
    } finally {
      setLoadingSources(false);
    }
  }

  /* =====================================================
     LOAD CHANNEL LIMIT STATUS
  ===================================================== */

  async function loadChannelLimitStatus() {
    try {
      setLoadingChannelLimit(true);
      setChannelLimitError("");

      const response = await api.getChannelLimitStatus();

      if (!response?.success || !response?.data) {
        throw new Error(
          response?.message || "Failed to load channel limit information."
        );
      }

      setChannelLimitStatus(response.data);
      return response.data;
    } catch (error) {
      console.error("[Sources] Failed to load channel limit:", error);
      setChannelLimitError(
        error.message || "Failed to load channel limit information."
      );
      return null;
    } finally {
      setLoadingChannelLimit(false);
    }
  }

  useEffect(() => {
    loadSources();
    loadChannelLimitStatus();
  }, []);
  const activeSources = sources.filter(
    (source) => source.status === "active"
  );

  const inactiveSources = sources.filter(
    (source) => source.status !== "active"
  );

  /* =====================================================
     CHANNEL CAPACITY CALCULATIONS
  ===================================================== */

  const sourceCount = sources.length;
  const isUnlimited =
    channelLimitStatus?.unlimited === true ||
    (channelLimitStatus &&
      channelLimitStatus.baseLimit === null &&
      channelLimitStatus.currentLimit === null &&
      channelLimitStatus.effectiveLimit === null);
  const baseLimit = channelLimitStatus?.baseLimit ?? channelLimitStatus?.currentLimit ?? null;
  const additionalChannels = Number(channelLimitStatus?.additionalChannels ?? 0);
  const effectiveLimit = channelLimitStatus?.effectiveLimit ?? channelLimitStatus?.currentLimit ?? null;
  const hasChannelLimit =
    !isUnlimited &&
    effectiveLimit !== null &&
    effectiveLimit !== undefined &&
    Number.isInteger(Number(effectiveLimit)) &&
    Number(effectiveLimit) > 0;
  const remainingChannels = hasChannelLimit
    ? Math.max(Number(effectiveLimit) - sourceCount, 0)
    : null;
  const isChannelLimitReached = hasChannelLimit && sourceCount >= Number(effectiveLimit);
  const channelUsagePercentage = hasChannelLimit && Number(effectiveLimit) > 0
    ? Math.min((sourceCount / Number(effectiveLimit)) * 100, 100)
    : 0;
  // If status loading fails, allow the UI action; backend remains authoritative.
  const canAddSource = !loadingChannelLimit &&
    (channelLimitError || isUnlimited || !isChannelLimitReached);

  const filteredSources = sources.filter((source) =>
    `${source.name} ${source.type} ${source.device}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  /* =====================================================
     ADD SOURCE
  ===================================================== */

  async function handleAddSource(newSource) {
    try {
      const response = await api.createSource({
        name: newSource.name,
        type: newSource.type,
        settings: {},
      });
      if (!response?.success || !response.data) {
        throw new Error(response?.message || "Failed to create source.");
      }

      const createdSource = {
        ...response.data,
        device: response.data.settings?.device || "",
        status: "inactive",
        wasActive: false,
      };
      setSources((previous) => [...previous, createdSource]);
      await loadChannelLimitStatus();

      logSourceActivity({
        type: "success",
        title: "Source Added",
        description: `${createdSource.name} was added to the source manager.`,
        source: createdSource,
        metadata: { action: "source_added" },
      });
      return createdSource;
    } catch (error) {
      console.error("[Sources] Create failed:", error);
      await loadChannelLimitStatus();
      setSourcesError(error.message || "Failed to create source.");
      throw error;
    }
  }

  /* =====================================================
     SAVE SETTINGS
  ===================================================== */

  async function handleSaveSettings(sourceId, settings) {
    const source = sources.find((item) => String(item.id) === String(sourceId));
    if (!source) return;

    // File objects are browser-only; persist only their metadata.
    const persistedSettings = {
      deviceId: settings.deviceId || "",
      rtmpUrl: settings.rtmpUrl || "",
      device: settings.device || "",
      fileName: settings.file?.name || settings.fileName || "",
      fileSize: settings.file?.size || settings.fileSize || 0,
    };

    try {
      const response = await api.updateSource(sourceId, {
        name: settings.name,
        settings: persistedSettings,
      });
      if (!response?.success || !response.data) {
        throw new Error(response?.message || "Failed to save source settings.");
      }

      const updatedSource = {
        ...response.data,
        settings: {
          ...response.data.settings,
          file: settings.file || source.settings?.file || null,
        },
        device: settings.device || response.data.settings?.device || "",
      };

      setSources((previous) => previous.map((item) =>
        String(item.id) === String(sourceId) ? updatedSource : item
      ));
      setSelectedSource((previous) =>
        previous && String(previous.id) === String(sourceId) ? updatedSource : previous
      );

      logSourceActivity({
        type: "info",
        title: "Source Settings Updated",
        description:
          source.name !== updatedSource.name
            ? `Source renamed from "${source.name}" to "${updatedSource.name}".`
            : `Settings for ${updatedSource.name} were updated.`,
        source: updatedSource,
        metadata: {
          action: "settings_updated",
          device: settings.device,
          oldName: source.name,
          newName: updatedSource.name,
        },
      });
    } catch (error) {
      console.error("[Sources] Settings update failed:", error);
      setSourcesError(error.message || "Failed to save source settings.");
      throw error;
    }
  }
 /* =====================================================
   START SOURCE + TRACK HEALTH MONITOR
===================================================== */

function handleStartSource(sourceId, stream) {
  const source = sources.find(
    (item) => item.id === sourceId
  );

  if (stream) {
    streamsRef.current[sourceId] = stream;

    // Bersihkan listener stream sebelumnya
    if (trackHandlersRef.current[sourceId]) {
      trackHandlersRef.current[sourceId].forEach(
        ({ track, event, handler }) => {
          track.removeEventListener(event, handler);
        }
      );

      delete trackHandlersRef.current[sourceId];
    }

    // Reset health state
    sourceHealthRef.current[sourceId] = "healthy";

    const handlers = [];

    const updateSourceStatus = (status) => {
      setSources((previous) =>
        previous.map((item) =>
          item.id === sourceId
            ? {
                ...item,
                status,
                wasActive: status === "active",
              }
            : item
        )
      );

      setSelectedSource((previous) =>
        previous && previous.id === sourceId
          ? {
              ...previous,
              status,
              wasActive: status === "active",
            }
          : previous
      );
    };

    const logSignalLost = (track) => {
      // Jangan membuat log berulang
      if (
        sourceHealthRef.current[sourceId] === "lost"
      ) {
        return;
      }

      sourceHealthRef.current[sourceId] = "lost";

      console.warn("SOURCE SIGNAL LOST", {
        sourceId,
        sourceName: source?.name,
        trackKind: track.kind,
        trackLabel: track.label,
        readyState: track.readyState,
      });

      updateSourceStatus("inactive");

      logSourceActivity({
        type: "warning",
        title: "Source Signal Lost",
        description: `${source?.name || "Source"} input signal is no longer available.`,
        source,
        metadata: {
          action: "source_signal_lost",
          trackKind: track.kind,
          trackState: track.readyState,
        },
      });
    };

    const logSignalRecovered = (track) => {
      if (
        sourceHealthRef.current[sourceId] !== "lost"
      ) {
        return;
      }

      sourceHealthRef.current[sourceId] = "healthy";

      console.info("SOURCE SIGNAL RECOVERED", {
        sourceId,
        sourceName: source?.name,
        trackKind: track.kind,
      });

      updateSourceStatus("active");

      logSourceActivity({
        type: "success",
        title: "Source Signal Recovered",
        description: `${source?.name || "Source"} input signal has recovered.`,
        source,
        metadata: {
          action: "source_signal_recovered",
          trackKind: track.kind,
        },
      });
    };

    stream.getTracks().forEach((track) => {
      // Track ended
      const endedHandler = () => {
        if (streamsRef.current[sourceId] !== stream) {
          return;
        }

        logSignalLost(track);
      };

      // Track mute
      const muteHandler = () => {
        if (streamsRef.current[sourceId] !== stream) {
          return;
        }

        console.warn("SOURCE TRACK MUTED", {
          sourceId,
          kind: track.kind,
          label: track.label,
        });

        logSignalLost(track);
      };

      // Track unmute
      const unmuteHandler = () => {
        if (streamsRef.current[sourceId] !== stream) {
          return;
        }

        logSignalRecovered(track);
      };

      track.addEventListener("ended", endedHandler);
      track.addEventListener("mute", muteHandler);
      track.addEventListener("unmute", unmuteHandler);

      handlers.push(
        {
          track,
          event: "ended",
          handler: endedHandler,
        },
        {
          track,
          event: "mute",
          handler: muteHandler,
        },
        {
          track,
          event: "unmute",
          handler: unmuteHandler,
        }
      );
    });

    trackHandlersRef.current[sourceId] = handlers;

    console.log("SOURCE TRACK MONITOR STARTED", {
      sourceId,
      sourceName: source?.name,
      tracks: stream.getTracks().map((track) => ({
        kind: track.kind,
        label: track.label,
        readyState: track.readyState,
        muted: track.muted,
        deviceId: track.getSettings().deviceId,
      })),
    });
  }

  // Update Source status
  setSources((previous) =>
    previous.map((item) =>
      item.id === sourceId
        ? {
            ...item,
            status: "active",
            wasActive: true,
          }
        : item
    )
  );

  // Update selected Source
  setSelectedSource((previous) =>
    previous && previous.id === sourceId
      ? {
          ...previous,
          status: "active",
          wasActive: true,
        }
      : previous
  );

  // Activity Log Preview Started
  logSourceActivity({
    type: "success",
    title: "Source Preview Started",
    description: `${source?.name || "Source"} preview started successfully.`,
    source,
    metadata: {
      action: "preview_started",
    },
  });
}

  
  /* =====================================================
   AUTO RECONNECT SOURCES
===================================================== */

async function handleAutoReconnect(source) {
  try {
    if (
      source.type !== "camera" &&
      source.type !== "audio"
    ) {
      return;
    }

    const deviceId = source.settings?.deviceId;

    let stream;

    if (source.type === "camera") {
      stream = await navigator.mediaDevices.getUserMedia({
        video: {
          deviceId: deviceId
            ? { exact: deviceId }
            : undefined,
        },
        audio: false,
      });
    }

    if (source.type === "audio") {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          deviceId: deviceId
            ? { exact: deviceId }
            : undefined,
        },
        video: false,
      });
    }

    handleStartSource(source.id, stream);

  } catch (error) {
  console.error(
    `Auto reconnect failed for ${source.name}:`,
    error
  );

  logSourceActivity({
    type: "warning",
    title: "Source Auto-Reconnect Failed",
    description: `Unable to reconnect ${source.name}: ${error.message}`,
    source,
    metadata: {
      action: "auto_reconnect_failed",
      errorName: error.name || "UnknownError",
    },
  });
}
}
 /* =====================================================
   STOP SOURCE
===================================================== */

function handleStopSource(sourceId, shouldLog = true) {
  const source = sources.find(
    (item) => item.id === sourceId
  );

  const stream = streamsRef.current[sourceId];

  // =========================================
  // CLEANUP TRACK MONITOR
  // =========================================

  if (trackHandlersRef.current[sourceId]) {
    trackHandlersRef.current[sourceId].forEach(
      ({ track, event, handler }) => {
        track.removeEventListener(event, handler);
      }
    );

    delete trackHandlersRef.current[sourceId];
  }

  // =========================================
  // CLEANUP DEVICE CHANGE LISTENER
  // =========================================

  if (deviceChangeHandlersRef.current[sourceId]) {
    navigator.mediaDevices?.removeEventListener(
      "devicechange",
      deviceChangeHandlersRef.current[sourceId]
    );

    delete deviceChangeHandlersRef.current[sourceId];
  }

  // =========================================
  // RESET SOURCE HEALTH
  // =========================================

  delete sourceHealthRef.current[sourceId];

  // =========================================
  // STOP MEDIA TRACKS
  // =========================================

  if (stream) {
    stream.getTracks().forEach((track) => {
      track.stop();
    });

    delete streamsRef.current[sourceId];
  }

  // =========================================
  // UPDATE SOURCE STATUS
  // =========================================

  setSources((previous) =>
    previous.map((item) =>
      item.id === sourceId
        ? {
            ...item,
            status: "inactive",
            wasActive: false,
          }
        : item
    )
  );

  // =========================================
  // UPDATE SELECTED SOURCE
  // =========================================

  setSelectedSource((previous) =>
    previous && previous.id === sourceId
      ? {
          ...previous,
          status: "inactive",
          wasActive: false,
        }
      : previous
  );

  // =========================================
  // ACTIVITY LOG
  // =========================================

  if (shouldLog) {
    logSourceActivity({
      type: "info",
      title: "Source Preview Stopped",
      description: `${source?.name || "Source"} preview was stopped.`,
      source,
      metadata: {
        action: "preview_stopped",
      },
    });
  }
}
  /* =====================================================
     TOGGLE SOURCE
  ===================================================== */

  function handleToggleSource(sourceId) {
    const source = sources.find(
      (item) => item.id === sourceId
    );

    if (!source) return;

    if (source.status === "active") {
      handleStopSource(sourceId);
      return;
    }

    setSelectedSource(source);
  }

  /* =====================================================
     DELETE SOURCE
  ===================================================== */

  async function handleDeleteSource(sourceId) {
    const source = sources.find((item) => String(item.id) === String(sourceId));
    if (!source) return;

    try {
      const response = await api.deleteSource(sourceId);
      if (!response?.success) {
        throw new Error(response?.message || "Failed to delete source.");
      }

      handleStopSource(sourceId, false);
      setSources((previous) => previous.filter((item) => String(item.id) !== String(sourceId)));
      if (selectedSource && String(selectedSource.id) === String(sourceId)) {
        setSelectedSource(null);
      }

      logSourceActivity({
        type: "warning",
        title: "Source Deleted",
        description: `${source.name} was removed from the source manager.`,
        source,
        metadata: { action: "source_deleted" },
      });
    } catch (error) {
      console.error("[Sources] Delete failed:", error);
      setSourcesError(error.message || "Failed to delete source.");
    }
  }

/* =====================================================
   AUTO RECONNECT SOURCES
===================================================== */

useEffect(() => {
  if (loadingSources || autoReconnectAttemptedRef.current) return;

  autoReconnectAttemptedRef.current = true;
  // Sources are server records. Runtime preview status is not persisted,
  // so newly loaded sources remain inactive until the user starts preview.
}, [loadingSources]);
 

  /* =====================================================
     UI
  ===================================================== */

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h1 className="text-xl font-semibold text-white">
            Stream Sources
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage video and audio inputs for your streaming setup.
          </p>
        </div>

        <button
          type="button"
          disabled={!canAddSource}
          title={isChannelLimitReached ? "Channel capacity reached" : undefined}
          onClick={() => setAddModalOpen(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-violet-600"
        >
          <Plus size={16} />
          {loadingChannelLimit ? "Checking Limit..." : isChannelLimitReached ? "Channel Limit Reached" : "Add Source"}
        </button>

      </div>

      {/* Status Banner */}
      <div className="flex flex-col gap-3 rounded-xl border border-white/5 bg-[#12151c] p-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10">
            <Activity size={19} className="text-violet-400" />
          </div>

          <div>
            <h3 className="text-sm font-medium text-white">
              Source Management
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Configure camera, video, audio, and RTMP inputs.
            </p>
          </div>

        </div>

        <span className="rounded-lg border border-blue-500/10 bg-blue-500/5 px-3 py-1.5 text-xs text-blue-400">
          Browser Input Manager
        </span>

      </div>

      {/* Channel Capacity */}
      <div className="rounded-2xl border border-white/5 bg-[#111118] p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">{tr('Channel Capacity')}</h2>
            <p className="mt-1 text-xs text-slate-500">{tr('Monitor your available source capacity.')}</p>
          </div>
          {loadingChannelLimit ? (
            <span className="flex items-center gap-2 text-xs text-slate-400"><RefreshCw size={13} className="animate-spin" />{tr('Loading limit...')}</span>
          ) : channelLimitError ? (
            <span className="rounded-lg border border-amber-500/10 bg-amber-500/5 px-3 py-1.5 text-xs text-amber-400">{tr('Limit information unavailable')}</span>
          ) : isUnlimited ? (
            <span className="rounded-lg border border-emerald-500/10 bg-emerald-500/5 px-3 py-1.5 text-xs text-emerald-400">{tr('Unlimited Capacity')}</span>
          ) : isChannelLimitReached ? (
            <span className="rounded-lg border border-amber-500/10 bg-amber-500/5 px-3 py-1.5 text-xs text-amber-400">{tr('Capacity Reached')}</span>
          ) : (
            <span className="rounded-lg border border-emerald-500/10 bg-emerald-500/5 px-3 py-1.5 text-xs text-emerald-400">{tr('Capacity Available')}</span>
          )}
        </div>

        {channelLimitError ? (
          <div className="mt-4 rounded-lg border border-amber-500/10 bg-amber-500/5 p-3">
            <p className="text-xs text-amber-400">{channelLimitError}</p>
            <button type="button" onClick={loadChannelLimitStatus} className="mt-2 flex items-center gap-2 text-xs text-violet-400 hover:text-violet-300"><RefreshCw size={13} />{tr('Retry')}</button>
          </div>
        ) : loadingChannelLimit ? (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[1, 2, 3].map((item) => <div key={item} className="h-20 animate-pulse rounded-xl border border-white/5 bg-white/[0.02]" />)}
          </div>
        ) : (
          <>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/5 bg-[#15151e] p-4"><p className="text-xs text-slate-500">{tr('Base Limit')}</p><p className="mt-2 text-2xl font-semibold text-white">{isUnlimited ? "∞" : baseLimit ?? "—"}</p><p className="mt-1 text-xs text-slate-500">{tr('Default account capacity')}</p></div>
              <div className="rounded-xl border border-white/5 bg-[#15151e] p-4"><p className="text-xs text-slate-500">{tr('Additional Channels')}</p><p className="mt-2 text-2xl font-semibold text-emerald-400">{isUnlimited ? "∞" : `+${additionalChannels}`}</p><p className="mt-1 text-xs text-slate-500">{tr('Active channel grants')}</p></div>
              <div className="rounded-xl border border-white/5 bg-[#15151e] p-4"><p className="text-xs text-slate-500">{tr('Effective Limit')}</p><p className="mt-2 text-2xl font-semibold text-violet-400">{isUnlimited ? "∞" : effectiveLimit ?? "—"}</p><p className="mt-1 text-xs text-slate-500">{tr('Total available capacity')}</p></div>
            </div>
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between gap-3"><span className="text-xs text-slate-400">{tr('Sources Used')}</span><span className="text-xs font-medium text-white">{sourceCount} / {isUnlimited ? "∞" : effectiveLimit ?? "—"}</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-white/5"><div className={`h-full rounded-full transition-all duration-500 ${isChannelLimitReached ? "bg-amber-500" : "bg-violet-500"}`} style={{ width: isUnlimited ? "0%" : `${channelUsagePercentage}%` }} /></div>
              <p className="mt-2 text-xs text-slate-500">{isUnlimited ? "Your account has unlimited source capacity." : !hasChannelLimit ? "Channel limit data is not available." : isChannelLimitReached ? "You have reached your channel capacity." : `${remainingChannels} ${remainingChannels === 1 ? "channel" : "channels"} remaining.`}</p>
            </div>
          </>
        )}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        <div className="rounded-xl border border-white/5 bg-[#12121a] p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Total Sources
            </span>

            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10">
              <Video size={17} className="text-violet-400" />
            </div>
          </div>

          <p className="mt-3 text-2xl font-semibold text-white">
            {sources.length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Configured inputs
          </p>
        </div>

        <div className="rounded-xl border border-white/5 bg-[#12121a] p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Active Sources
            </span>

            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10">
              <CheckCircle2 size={17} className="text-emerald-400" />
            </div>
          </div>

          <p className="mt-3 text-2xl font-semibold text-white">
            {activeSources.length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Currently enabled
          </p>
        </div>

        <div className="rounded-xl border border-white/5 bg-[#12121a] p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Inactive Sources
            </span>

            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-500/10">
              <Power size={17} className="text-slate-400" />
            </div>
          </div>

          <p className="mt-3 text-2xl font-semibold text-white">
            {inactiveSources.length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Disabled inputs
          </p>
        </div>

        <div className="rounded-xl border border-white/5 bg-[#12121a] p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Source Types
            </span>

            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10">
              <Radio size={17} className="text-blue-400" />
            </div>
          </div>

          <p className="mt-3 text-2xl font-semibold text-white">
            {new Set(sources.map((source) => source.type)).size}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Different input types
          </p>
        </div>

      </div>

      {/* Available Source Types */}
      <div className="rounded-2xl border border-white/5 bg-[#111118] p-5">

        <div className="mb-4">
          <h2 className="text-sm font-semibold text-white">
            Available Source Types
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Supported input categories
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

          {Object.entries(sourceTypes).map(([type, config]) => {
            const Icon = config.icon;

            return (
              <button
                key={type}
                type="button"
                disabled={!canAddSource}
                onClick={() => setAddModalOpen(true)}
                className="flex flex-col items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-4 text-center transition hover:border-violet-500/20 hover:bg-violet-500/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${config.background}`}>
                  <Icon size={20} className={config.color} />
                </div>

                <span className="text-xs font-medium text-slate-300">
                  {config.label}
                </span>
              </button>
            );
          })}

        </div>

      </div>

      {/* Source List */}
      <div className="rounded-2xl border border-white/5 bg-[#111118]">

        <div className="flex flex-col gap-4 border-b border-white/5 p-5 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="text-base font-semibold text-white">
              Configured Sources
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Manage all your input sources
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">

            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search sources..."
              className="w-full rounded-lg border border-white/5 bg-white/[0.03] py-2 pl-9 pr-3 text-xs text-white outline-none transition focus:border-violet-500/30"
            />

          </div>

        </div>

        {loadingSources ? (
          <div className="p-12 text-center">
            <RefreshCw size={24} className="mx-auto animate-spin text-violet-400" />
            <p className="mt-3 text-sm text-slate-400">{tr('Loading sources...')}</p>
          </div>
        ) : sourcesError ? (
          <div className="p-8 text-center">
            <AlertCircle size={28} className="mx-auto text-amber-400" />
            <p className="mt-3 text-sm text-amber-300">{sourcesError}</p>
            <button type="button" onClick={loadSources} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-xs text-slate-300 hover:bg-white/5">
              <RefreshCw size={13} /> Retry
            </button>
          </div>
        ) : filteredSources.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">

            {filteredSources.map((source) => (
              <SourceCard
                key={source.id}
                source={source}
                onToggle={handleToggleSource}
                onSettings={setSelectedSource}
                onDelete={handleDeleteSource}
              />
            ))}

          </div>
        ) : (
          <div className="p-12 text-center">

            <Video size={32} className="mx-auto text-slate-600" />

            <h3 className="mt-3 text-sm font-medium text-white">
              {sources.length === 0
                ? "No sources configured"
                : "No sources found"}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              {sources.length === 0
                ? "Add your first input source to get started."
                : "Try a different search."}
            </p>

            {sources.length === 0 && (
              <button
                type="button"
                disabled={!canAddSource}
                onClick={() => setAddModalOpen(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus size={14} />
                Add Source
              </button>
            )}

          </div>
        )}

        <div className="flex items-center justify-between border-t border-white/5 px-5 py-4">

          <p className="text-xs text-slate-500">
            Showing {filteredSources.length} of {sources.length} sources
          </p>

          <span className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
            MultiStreams Input Manager
          </span>

        </div>

      </div>

      {/* Modals */}
      {addModalOpen && (
        <AddSourceModal
          onClose={() => setAddModalOpen(false)}
          onAdd={handleAddSource}
        />
      )}

      {selectedSource && (
        <SourceSettingsModal
          source={selectedSource}
          onClose={() => setSelectedSource(null)}
          onSave={handleSaveSettings}
          onStart={handleStartSource}
          onStop={handleStopSource}
          onLog={logSourceActivity}
        />
      )}

    </div>
  );
}

export default Sources;
