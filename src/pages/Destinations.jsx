
import { useState, useEffect, useRef } from "react";

import {
  Plus,
  Radio,
  Globe,
  Pencil,
  Trash2,
  Power,
  CheckCircle2,
  AlertCircle,
  X,
  Eye,
  EyeOff,
  Search,
  Copy,
  RefreshCw,
  Settings,
  Signal,
  Activity,
  Server,
  ShieldCheck,
} from "lucide-react";

import {
  FaYoutube,
  FaTwitch,
  FaFacebook,
  FaInstagram,
  FaTiktok,
} from "react-icons/fa";

import { api } from "../services/api";

/* =====================================================
   PLATFORM CONFIGURATION
===================================================== */

const platformConfig = {
  youtube: {
    name: "YouTube",
    color: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/20",
    icon: FaYoutube,
    serverUrl: "rtmp://a.rtmp.youtube.com/live2",
    serverPlaceholder: "rtmp://a.rtmp.youtube.com/live2",
    manualHelp: "Gunakan Server URL dan Stream Key dari YouTube Studio > Go Live.",
  },

  facebook: {
    name: "Facebook Live",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
    icon: FaFacebook,
    serverUrl: "rtmps://live-api-s.facebook.com:443/rtmp",
    serverPlaceholder: "rtmps://live-api-s.facebook.com:443/rtmp",
    manualHelp: "Ambil Server URL dan Stream Key dari Facebook Live Producer. Jika Facebook memberikan URL khusus, gunakan URL tersebut.",
  },

  instagram: {
    name: "Instagram",
    color: "text-pink-400",
    bg: "bg-pink-500/10",
    border: "border-pink-500/20",
    icon: FaInstagram,
    serverUrl: "",
    serverPlaceholder: "Paste Instagram Live Server URL",
    manualHelp: "Masukkan Server URL dan Stream Key yang diberikan Instagram Live Producer. Ketersediaan RTMP bergantung pada akun dan fitur Live yang tersedia.",
  },

  tiktok: {
    name: "TikTok",
    color: "text-white",
    bg: "bg-white/5",
    border: "border-white/10",
    icon: FaTiktok,
    serverUrl: "",
    serverPlaceholder: "Paste TikTok Live Server URL",
    manualHelp: "Masukkan Server URL dan Stream Key dari TikTok LIVE Center atau fitur LIVE yang tersedia pada akun Anda. Jangan gunakan data dari akun lain.",
  },

  custom: {
    name: "Custom RTMP",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    icon: Globe,
    serverUrl: "",
    serverPlaceholder: "rtmp://server-address/app",
    manualHelp: "Masukkan URL ingest RTMP/RTMPS dan stream key dari layanan streaming tujuan.",
  },
};

/* =====================================================
   DATA MAPPING
   BACKEND DATA -> FRONTEND DATA
===================================================== */

const mapDestination = (destination) => {
  const serverUrl = destination.streamUrl || "";
  const hasStreamKey = Boolean(
    destination.hasStreamKey ??
    (typeof destination.streamKey === "string" && destination.streamKey.trim())
  );

  const enabled = destination.status !== "disabled";

  const ready =
    serverUrl.trim() !== "" &&
    hasStreamKey &&
    destination.status === "connected";

  return {
    id: destination.id,
    name: destination.name,
    platform: destination.platform,
    connectionMethod: destination.connectionMethod || "manual",
    serverUrl,
    hasStreamKey,
    enabled,
    ready,
    status: destination.status,
    createdAt: destination.createdAt,
  };
};

/* =====================================================
   STATUS BADGE
===================================================== */

const StatusBadge = ({ destination }) => {
  let label = "Not Configured";
  let badgeClass =
    "bg-gray-100 text-gray-600 border border-gray-200";

  if (!destination.enabled) {
    label = "Disabled";
    badgeClass =
      "bg-gray-100 text-gray-500 border border-gray-200";
  } else if (destination.ready) {
    label = "Ready";
    badgeClass =
      "bg-green-100 text-green-700 border border-green-200";
  } else if (destination.status === "pending") {
    label = "Pending";
    badgeClass =
      "bg-yellow-100 text-yellow-700 border border-yellow-200";
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${badgeClass}`}
    >
      {label}
    </span>
  );
};

/* =====================================================
   DESTINATION CARD
===================================================== */

function DestinationCard({
  destination,
  onToggle,
  onEdit,
  onDelete,
}) {
  const config =
    platformConfig[destination.platform] ||
    platformConfig.custom;

  const Icon = config.icon;

  return (
    <div className="rounded-xl border border-white/10 bg-[#17171f] p-4 transition hover:border-white/20">

      {/* HEADER */}

      <div className="flex items-start justify-between">

        <div className="flex items-center gap-3">

          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl border ${config.bg} ${config.border}`}
          >
            <Icon className={`h-5 w-5 ${config.color}`} />
          </div>

          <div>
            <h3 className="font-semibold text-white">
              {destination.name}
            </h3>

            <p className="mt-0.5 text-xs text-zinc-500">
              {config.name}
            </p>
          </div>

        </div>

        <button
          onClick={() => onEdit(destination)}
          className="rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-white"
          title="Edit destination"
        >
          <Pencil className="h-4 w-4" />
        </button>

      </div>

      {/* STATUS */}

      <div className="mt-4">
        <StatusBadge destination={destination} />
      </div>

      {/* SERVER URL */}

      <div className="mt-4">

        <label className="mb-1.5 block text-xs text-zinc-500">
          Server URL
        </label>

        <div className="rounded-lg border border-white/5 bg-black/20 px-3 py-2.5">

          <p className="truncate text-xs text-zinc-400">
            {destination.serverUrl || "Not configured"}
          </p>

        </div>

      </div>

      {/* STREAM KEY */}

      <div className="mt-3">

        <label className="mb-1.5 block text-xs text-zinc-500">
          Stream Key
        </label>

        <div className="rounded-lg border border-white/5 bg-black/20 px-3 py-2.5">

          <p className="text-xs text-zinc-400">
            {destination.hasStreamKey
              ? "••••••••••••••••••••••"
              : "Not configured"}
          </p>

        </div>

      </div>

      {/* FOOTER */}

      <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-4">

        <button
          onClick={() => onToggle(destination)}
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition ${
            destination.enabled
              ? "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
              : "bg-white/5 text-zinc-400 hover:bg-white/10"
          }`}
        >
          <Power className="h-4 w-4" />

          {destination.enabled ? "Enabled" : "Disabled"}
        </button>

        <div className="flex items-center gap-1">

          <button
            onClick={() => onEdit(destination)}
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white"
            title="Edit"
          >
            <Pencil className="h-4 w-4" />
          </button>

          <button
            onClick={() => onDelete(destination.id)}
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>

        </div>

      </div>

    </div>
  );
}

/* =====================================================
   ADD / EDIT DESTINATION MODAL
===================================================== */

function DestinationModal({
  destination,
  onClose,
  onSave,
  onAutomatic,
  saving,
}) {
  const [name, setName] = useState(
    destination?.name || ""
  );

  const [platform, setPlatform] = useState(
    destination?.platform || "youtube"
  );

  const [serverUrl, setServerUrl] = useState(
    destination?.serverUrl ||
      destination?.streamUrl ||
      platformConfig[destination?.platform || "youtube"]?.serverUrl ||
      ""
  );

  // Secret keys are intentionally not returned by the API.
  // Leave this field empty to retain the existing key while editing.
  const [streamKey, setStreamKey] = useState("");

  const [showKey, setShowKey] = useState(false);

  const [facebookTargetType, setFacebookTargetType] = useState(
    destination?.facebookTargetType || "page"
  );

  const [connectionMethod, setConnectionMethod] = useState(
    ["instagram", "tiktok"].includes(destination?.platform)
      ? "manual"
      : destination?.connectionMethod || "manual"
  );

  const [error, setError] = useState("");

  /* =====================================================
     CHANGE PLATFORM
  ===================================================== */

  const handlePlatformChange = (value) => {
    setPlatform(value);
    setConnectionMethod("manual");
    setServerUrl(platformConfig[value]?.serverUrl || "");
    setStreamKey("");
    setError("");
  };

  /* =====================================================
     VALIDATE RTMP URL
  ===================================================== */

  const isValidRtmpUrl = (value) => {
    try {
      const url = new URL(value);

      return (
        ["rtmp:", "rtmps:"].includes(url.protocol) &&
        Boolean(url.hostname)
      );
    } catch {
      return false;
    }
  };

  /* =====================================================
     AUTOMATIC CONNECTION
  ===================================================== */

  const handleAutomatic = () => {
    setError("");

    if (platform === "tiktok") {
      setConnectionMethod("manual");
      setError(
        "TikTok automatic publishing is not integrated yet. Switch to Manual and enter the Server URL and Stream Key provided by TikTok LIVE."
      );
      return;
    }

    if (platform !== "youtube" && platform !== "facebook") {
      setError(
        "Automatic connection is currently available for YouTube and Facebook only."
      );
      return;
    }

    onAutomatic?.(platform);
  };

  /* =====================================================
     SUBMIT
  ===================================================== */

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    const trimmedName = name.trim();
    const trimmedServerUrl = serverUrl.trim();
    const trimmedStreamKey = streamKey.trim();

    /* NAME VALIDATION */

    if (!trimmedName) {
      setError("Destination name is required.");
      return;
    }

    /* AUTOMATIC VALIDATION */

    if (connectionMethod === "automatic") {
      if (platform !== "youtube" && platform !== "facebook") {
        setError(
          "Automatic connection is currently available for YouTube and Facebook only."
        );

        return;
      }

      handleAutomatic();
      return;
    }

    /* SERVER URL VALIDATION */

    if (!trimmedServerUrl) {
      setError("Server URL is required.");
      return;
    }

    if (!isValidRtmpUrl(trimmedServerUrl)) {
      setError(
        "Please enter a valid RTMP or RTMPS server URL."
      );

      return;
    }

    /* STREAM KEY VALIDATION */

    const canKeepExistingKey = Boolean(
      destination?.hasStreamKey &&
      destination.platform === platform
    );

    if (!trimmedStreamKey && !canKeepExistingKey) {
      setError("Stream key is required.");
      return;
    }

    /* DESTINATION DATA */

    const destinationData = {
      name: trimmedName,
      platform,
      connectionMethod: "manual",
      streamUrl: trimmedServerUrl,
      ...(trimmedStreamKey
        ? { streamKey: trimmedStreamKey }
        : {}),
      status: "connected",
      ...(platform === "facebook"
        ? { metadata: { facebookTargetType } }
        : {}),
    };

    try {
      await onSave(destinationData);
    } catch (saveError) {
      setError(
        saveError?.message ||
          "Failed to save destination. Please try again."
      );
    }
  };

  /* =====================================================
     PLATFORM CONFIG
  ===================================================== */

  const currentPlatformConfig =
    platformConfig[platform] || platformConfig.custom;

  const isAutomaticAvailable =
    platform === "youtube" || platform === "facebook";

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#15151d] shadow-2xl">

        {/* HEADER */}

        <div className="flex items-center justify-between border-b border-white/10 p-5">

          <div>
            <h2 className="text-lg font-semibold text-white">
              {destination
                ? "Edit Destination"
                : "Add Destination"}
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              Configure your streaming platform
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>

        </div>

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="space-y-5 p-5"
        >

          {/* NAME */}

          <div>

            <label className="mb-2 block text-sm text-zinc-300">
              Destination Name
            </label>

            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              placeholder="Example: YouTube Gaming"
              required
              disabled={saving}
              maxLength={100}
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 disabled:opacity-50"
            />

          </div>

          {/* PLATFORM */}

          <div>

            <label className="mb-2 block text-sm text-zinc-300">
              Platform
            </label>

            <select
              value={platform}
              onChange={(e) =>
                handlePlatformChange(e.target.value)
              }
              disabled={saving}
              className="w-full rounded-xl border border-white/10 bg-[#1c1c26] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 disabled:opacity-50"
            >
              <option value="youtube">YouTube</option>
              <option value="facebook">Facebook Live</option>
              <option value="instagram">Instagram</option>
              <option value="tiktok">TikTok</option>
              <option value="custom">Custom RTMP</option>
            </select>

          </div>

          {/* FACEBOOK TARGET TYPE */}

          {platform === "facebook" && connectionMethod === "manual" && (
            <div>
              <label className="mb-2 block text-sm text-zinc-300">
                Facebook Destination Type
              </label>
              <select
                value={facebookTargetType}
                onChange={(e) => setFacebookTargetType(e.target.value)}
                disabled={saving}
                className="w-full rounded-xl border border-white/10 bg-[#1c1c26] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 disabled:opacity-50"
              >
                <option value="page">Facebook Page</option>
                <option value="profile">Personal Profile</option>
              </select>
              <p className="mt-2 text-xs leading-5 text-zinc-500">
                Use the RTMP server and stream key provided by Facebook Live Producer for the selected destination.
              </p>
            </div>
          )}

          {/* CONNECTION METHOD */}

          <div>

            <label className="mb-2 block text-sm text-zinc-300">
              Connection Method
            </label>

            {(platform === "youtube" ||
              platform === "facebook" ||
              platform === "tiktok") ? (

              <div className="grid grid-cols-2 gap-3">

                {/* AUTOMATIC */}

                <button
                  type="button"
                  disabled={saving}
                  onClick={handleAutomatic}
                  className={`rounded-xl border p-4 text-left transition ${
                    isAutomaticAvailable
                      ? "border-indigo-500/40 bg-indigo-500/10 hover:bg-indigo-500/15"
                      : "border-white/10 bg-white/[0.02] hover:bg-white/5"
                  }`}
                >

                  <div className="flex items-center gap-2">

                    <ShieldCheck
                      className={`h-5 w-5 ${
                        isAutomaticAvailable
                          ? "text-indigo-400"
                          : "text-zinc-500"
                      }`}
                    />

                    <span className="text-sm font-medium text-white">
                      Automatic
                    </span>

                  </div>

                  <p className="mt-2 text-xs text-zinc-500">
                    {platform === "youtube"
                      ? "YouTube Integration"
                      : platform === "facebook"
                        ? "Facebook Integration"
                        : "TikTok publishing integration"}
                  </p>

                  <span
                    className={`mt-3 inline-block rounded-full px-2 py-1 text-[10px] ${
                      isAutomaticAvailable
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-amber-500/10 text-amber-300"
                    }`}
                  >
                    {isAutomaticAvailable
                      ? "Available"
                      : "Not integrated"}
                  </span>

                </button>

                {/* MANUAL */}

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setConnectionMethod("manual");
                    setError("");
                  }}
                  className={`rounded-xl border p-4 text-left transition ${
                    connectionMethod === "manual"
                      ? "border-indigo-500/40 bg-indigo-500/10"
                      : "border-white/10 bg-white/[0.02] hover:bg-white/5"
                  }`}
                >

                  <div className="flex items-center gap-2">

                    <Server
                      className={`h-5 w-5 ${
                        connectionMethod === "manual"
                          ? "text-indigo-400"
                          : "text-zinc-400"
                      }`}
                    />

                    <span className="text-sm font-medium text-white">
                      Manual
                    </span>

                  </div>

                  <p className="mt-2 text-xs text-zinc-500">
                    RTMP Configuration
                  </p>

                  <span className="mt-3 inline-block rounded-full bg-indigo-500/10 px-2 py-1 text-[10px] text-indigo-400">
                    Available
                  </span>

                </button>

              </div>

            ) : (

              /* MANUAL-ONLY PLATFORMS */

              <div className="rounded-xl border border-indigo-500/40 bg-indigo-500/10 p-4">

                <div className="flex items-center gap-2">

                  <Server className="h-5 w-5 text-indigo-400" />

                  <span className="text-sm font-medium text-white">
                    Manual RTMP
                  </span>

                </div>

                <p className="mt-2 text-xs text-zinc-500">
                  Configure your server URL and stream key.
                </p>

                <span className="mt-3 inline-block rounded-full bg-indigo-500/10 px-2 py-1 text-[10px] text-indigo-400">
                  Available
                </span>

              </div>

            )}

          </div>

          {/* SERVER URL */}

          <div>

            <label className="mb-2 block text-sm text-zinc-300">
              Server URL
            </label>

            <input
              value={serverUrl}
              onChange={(e) => {
                setServerUrl(e.target.value);
                setError("");
              }}
              placeholder={currentPlatformConfig.serverPlaceholder || "rtmp://server-address/app"}
              required
              disabled={saving}
              autoComplete="off"
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 disabled:opacity-50"
            />

            <p className="mt-2 text-xs leading-5 text-zinc-500">
              {currentPlatformConfig.manualHelp ||
                `${currentPlatformConfig.name} RTMP ingestion server.`}
            </p>

          </div>

          {/* STREAM KEY */}

          <div>

            <label className="mb-2 block text-sm text-zinc-300">
              Stream Key
            </label>

            <div className="relative">

              <input
                value={streamKey}
                onChange={(e) => {
                  setStreamKey(e.target.value);
                  setError("");
                }}
                type={showKey ? "text" : "password"}
                placeholder={
                  destination?.hasStreamKey && destination.platform === platform
                    ? "Leave blank to keep the saved key"
                    : "Enter your stream key"
                }
                required={
                  !(
                    destination?.hasStreamKey &&
                    destination.platform === platform
                  )
                }
                disabled={saving}
                autoComplete="off"
                className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 pr-12 text-sm text-white outline-none transition focus:border-indigo-500/50 disabled:opacity-50"
              />

              <button
                type="button"
                onClick={() => setShowKey((previous) => !previous)}
                disabled={saving}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 transition hover:text-white disabled:opacity-50"
              >
                {showKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>

            </div>

            <p className="mt-2 text-xs leading-5 text-zinc-500">
              {destination?.hasStreamKey && destination.platform === platform
                ? "Stream key tersimpan secara aman. Kosongkan kolom ini jika tidak ingin menggantinya."
                : "Stream key bersifat rahasia. Jangan membagikannya atau menampilkannya di log/screenshot."}
            </p>

          </div>

          {/* ERROR */}

          {error && (

            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3">

              <p className="text-sm text-red-400">
                {error}
              </p>

            </div>

          )}

          {/* ACTIONS */}

          <div className="flex justify-end gap-3 border-t border-white/10 pt-5">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-400 transition hover:bg-white/5 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : destination
                  ? "Update Destination"
                  : "Save Destination"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}
/* =====================================================
   CREATE YOUTUBE LIVE MODAL
===================================================== */

function YouTubeLiveModal({ onClose, onCreate, creating }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [privacyStatus, setPrivacyStatus] = useState("unlisted");
  const [resolution, setResolution] = useState("1080p");
  const [fps, setFps] = useState("30fps");

  const handleSubmit = (event) => {
    event.preventDefault();

    // Open the loading tab directly from the user interaction
    // to prevent the browser from blocking the popup.
    const studioTab = window.open(
      `${window.location.origin}/?youtube-live-creating=1`,
      "_blank"
    );

    if (!studioTab) {
      window.alert(
        "Popup blocked. Please allow popups for MultiStream and try again."
      );
      return;
    }

    // Send the configuration to the parent only once.
    onCreate(
      {
        title: title.trim(),
        description,
        privacyStatus,
        resolution,
        fps,
      },
      studioTab
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!creating) onClose();
      }}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#11111a] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10">
              <FaYoutube className="h-5 w-5 text-red-500" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white">
                Create YouTube Live
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Configure your live stream
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={creating}
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          {/* TITLE */}
          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Stream Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter your live stream title"
              required
              disabled={creating}
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 disabled:opacity-50"
            />
          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Description
            </label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe your live stream..."
              rows={4}
              disabled={creating}
              className="w-full resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 disabled:opacity-50"
            />
          </div>

          {/* PRIVACY */}
          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Privacy
            </label>
            <select
              value={privacyStatus}
              onChange={(event) => setPrivacyStatus(event.target.value)}
              disabled={creating}
              className="w-full rounded-xl border border-white/10 bg-[#1c1c26] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 disabled:opacity-50"
            >
              <option value="public">Public</option>
              <option value="unlisted">Unlisted</option>
              <option value="private">Private</option>
            </select>
            <p className="mt-2 text-xs text-zinc-500">
              Choose who can watch your live stream.
            </p>
          </div>

          {/* VIDEO CONFIGURATION */}
          <div className="grid grid-cols-2 gap-4">
            {/* RESOLUTION */}
            <div>
              <label className="mb-2 block text-sm text-zinc-300">
                Resolution
              </label>
              <select
                value={resolution}
                onChange={(event) => setResolution(event.target.value)}
                disabled={creating}
                className="w-full rounded-xl border border-white/10 bg-[#1c1c26] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 disabled:opacity-50"
              >
                <option value="720p">720p</option>
                <option value="1080p">1080p</option>
                <option value="1440p">1440p</option>
                <option value="2160p">2160p (4K)</option>
              </select>
            </div>

            {/* FPS */}
            <div>
              <label className="mb-2 block text-sm text-zinc-300">
                Frame Rate
              </label>
              <select
                value={fps}
                onChange={(event) => setFps(event.target.value)}
                disabled={creating}
                className="w-full rounded-xl border border-white/10 bg-[#1c1c26] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 disabled:opacity-50"
              >
                <option value="30fps">30 FPS</option>
                <option value="60fps">60 FPS</option>
              </select>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={creating}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={creating || !title.trim()}
              className="flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FaYoutube className="h-4 w-4" />
              {creating ? "Creating Live..." : "Create Live"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* =====================================================
   CREATE FACEBOOK LIVE MODAL
===================================================== */

function FacebookLiveModal({
  account,
  onClose,
  onCreate,
  creating,
}) {
  const [targetType, setTargetType] = useState("page");
  const [pages, setPages] = useState([]);
  const [selectedPageId, setSelectedPageId] = useState("");
  const [loadingPages, setLoadingPages] = useState(true);
  const [pagesError, setPagesError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("LIVE_NOW");

  const loadPages = async () => {
    try {
      setLoadingPages(true);
      setPagesError("");

      const result = await api.getFacebookPages();
      const pageList = Array.isArray(result.pages) ? result.pages : [];

      setPages(pageList);

      if (pageList.length > 0) {
        setSelectedPageId(String(pageList[0].id));
      } else {
        setSelectedPageId("");
      }
    } catch (err) {
      console.error("Failed to fetch Facebook Pages:", err);
      setPagesError(
        err.message || "Failed to load Facebook Pages."
      );
      setPages([]);
    } finally {
      setLoadingPages(false);
    }
  };

  useEffect(() => {
    loadPages();
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (targetType === "page" && !selectedPageId) {
      setPagesError("Please select a Facebook Page first.");
      return;
    }

    const producerTab = window.open(
      `${window.location.origin}/?facebook-live-creating=1`,
      "_blank"
    );

    if (!producerTab) {
      window.alert(
        "Popup blocked. Please allow popups for MultiStream and try again."
      );
      return;
    }

    onCreate(
      {
        title: title.trim(),
        description,
        targetType,
        pageId: targetType === "page" ? selectedPageId : undefined,
        status,
      },
      producerTab
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!creating) onClose();
      }}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#11111a] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10">
              <FaFacebook className="h-5 w-5 text-blue-500" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white">
                Create Facebook Live
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                {account?.name
                  ? `Connected as ${account.name}`
                  : "Configure your Facebook Live stream"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={creating}
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          {/* TARGET TYPE */}
          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Broadcast Target
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={creating}
                onClick={() => setTargetType("page")}
                className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                  targetType === "page"
                    ? "border-blue-500/50 bg-blue-500/15 text-blue-400"
                    : "border-white/10 bg-white/[0.02] text-zinc-400 hover:bg-white/5"
                }`}
              >
                Facebook Page
              </button>
              <button
                type="button"
                disabled={creating}
                onClick={() => setTargetType("profile")}
                className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                  targetType === "profile"
                    ? "border-blue-500/50 bg-blue-500/15 text-blue-400"
                    : "border-white/10 bg-white/[0.02] text-zinc-400 hover:bg-white/5"
                }`}
              >
                Personal Profile
              </button>
            </div>
          </div>

          {/* FACEBOOK PAGE SELECTOR */}
          {targetType === "page" && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm text-zinc-300">
                  Select Facebook Page
                </label>
                <button
                  type="button"
                  onClick={loadPages}
                  disabled={loadingPages || creating}
                  className="text-xs text-blue-400 hover:text-blue-300 disabled:opacity-50"
                >
                  {loadingPages ? "Loading..." : "Refresh Pages"}
                </button>
              </div>

              {loadingPages ? (
                <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-zinc-400">
                  Loading Facebook Pages...
                </div>
              ) : pages.length > 0 ? (
                <select
                  value={selectedPageId}
                  onChange={(event) => {
                    setSelectedPageId(event.target.value);
                    setPagesError("");
                  }}
                  disabled={creating}
                  className="w-full rounded-xl border border-white/10 bg-[#1c1c26] px-4 py-3 text-sm text-white outline-none transition focus:border-blue-500/50 disabled:opacity-50"
                >
                  {pages.map((page) => (
                    <option key={page.id} value={page.id}>
                      {page.name} ({page.id})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-300">
                  Tidak ada Facebook Page ditemukan pada akun ini. Pastikan akun Anda mengelola Page atau pilih <strong>Personal Profile</strong>.
                </div>
              )}

              {pagesError && (
                <p className="mt-2 text-xs text-red-400">
                  {pagesError}
                </p>
              )}
            </div>
          )}

          {/* TITLE */}
          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Stream Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter your Facebook Live title"
              required
              disabled={creating}
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-500/50 disabled:opacity-50"
            />
          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Description
            </label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe your Facebook live stream..."
              rows={3}
              disabled={creating}
              className="w-full resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-500/50 disabled:opacity-50"
            />
          </div>

          {/* PUBLISH STATUS */}
          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Publish Mode
            </label>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              disabled={creating}
              className="w-full rounded-xl border border-white/10 bg-[#1c1c26] px-4 py-3 text-sm text-white outline-none transition focus:border-blue-500/50 disabled:opacity-50"
            >
              <option value="LIVE_NOW">
                Go Live Immediately (LIVE_NOW)
              </option>
              <option value="UNPUBLISHED">
                Unpublished / Test Preview (UNPUBLISHED)
              </option>
            </select>
            <p className="mt-2 text-xs text-zinc-500">
              LIVE_NOW akan langsung menayangkan siaran saat encoder mulai mengirim stream.
            </p>
          </div>

          {/* ACTIONS */}
          <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={creating}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                creating ||
                !title.trim() ||
                (targetType === "page" && !selectedPageId)
              }
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FaFacebook className="h-4 w-4" />
              {creating ? "Creating Live..." : "Create Live"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* =====================================================
   DESTINATIONS PAGE
===================================================== */

 export default function Destinations() {
  const [destinations, setDestinations] = useState([]);
  const [rtmpSources, setRtmpSources] = useState([]);
  const [selectedRtmpSourceId, setSelectedRtmpSourceId] = useState("");
  const [rtmpSourcesLoading, setRtmpSourcesLoading] = useState(true);
  const [rtmpSourcesError, setRtmpSourcesError] = useState("");
/* CHANNEL LIMIT */
  const [channelLimit, setChannelLimit] = useState(null);
  const [channelLimitLoading, setChannelLimitLoading] = useState(true);
  const [channelLimitError, setChannelLimitError] = useState("");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);

  const [editingDestination, setEditingDestination] =
    useState(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  /* YOUTUBE OAUTH CONNECTION */
  const [youtubeConnected, setYoutubeConnected] = useState(false);
  const [youtubeConnectionLoading, setYoutubeConnectionLoading] = useState(true);
  const [youtubeActionLoading, setYoutubeActionLoading] = useState(false);
  const oauthPopupRef = useRef(null);
  const [youtubeLiveModalOpen, setYoutubeLiveModalOpen] = useState(false);
  const [creatingYoutubeLive, setCreatingYoutubeLive] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [successLink, setSuccessLink] = useState("");
  const [successLinkLabel, setSuccessLinkLabel] = useState(
    "Buka YouTube Live Control Room"
  );

  /* FACEBOOK OAUTH CONNECTION */
  const [facebookConnected, setFacebookConnected] = useState(false);
  const [facebookExpired, setFacebookExpired] = useState(false);
  const [facebookAccount, setFacebookAccount] = useState(null);
  const [facebookConnectionLoading, setFacebookConnectionLoading] = useState(true);
  const [facebookActionLoading, setFacebookActionLoading] = useState(false);
  const facebookOauthPopupRef = useRef(null);
  const [facebookLiveModalOpen, setFacebookLiveModalOpen] = useState(false);
  const [creatingFacebookLive, setCreatingFacebookLive] = useState(false);

  /* ENCODER CONFIGURATION */

  const [encoderUrl, setEncoderUrl] = useState(() => {
    const configuredUrl = import.meta.env.VITE_RTMP_SERVER_URL?.trim();

    if (configuredUrl) {
      return configuredUrl.replace(/\/$/, "");
    }

    // Local development uses loopback; production follows the website hostname.
    const ingestHost = import.meta.env.DEV
      ? "localhost"
      : "rtmp.multistreams.id";

    return `rtmp://${ingestHost}:1935/live`;
  });

  const [showEncoderKey, setShowEncoderKey] = useState(false);
  const [accountEncoderKey, setAccountEncoderKey] = useState("");
  const [resettingEncoderKey, setResettingEncoderKey] = useState(false);

  const selectedRtmpSource = rtmpSources.find(
    (source) => String(source.id) === String(selectedRtmpSourceId)
  ) || null;

  const encoderKey = accountEncoderKey || selectedRtmpSource?.settings?.inputStreamKey || "";

  const [copied, setCopied] = useState("");
  /* =====================================================
   FETCH CHANNEL LIMIT USAGE
===================================================== */

const fetchChannelLimitUsage = async () => {
  try {
    setChannelLimitLoading(true);
    setChannelLimitError("");

    const response = await api.getChannelLimitUsage();

    const usage = response?.data;

    if (!usage) {
      throw new Error("Channel limit data is unavailable.");
    }

    setChannelLimit(usage);

    return usage;
  } catch (error) {
    console.error("Failed to fetch channel limit:", error);

    setChannelLimitError(
      error.message || "Failed to load channel limit."
    );

    setChannelLimit(null);

    return null;
  } finally {
    setChannelLimitLoading(false);
  }
};
  /* =====================================================
     FETCH RTMP SOURCES
  ===================================================== */

  const fetchRtmpSources = async () => {
    try {
      setRtmpSourcesLoading(true);
      setRtmpSourcesError("");
      const response = await api.getSources();
      const keyResponse = await api.getAccountStreamKey();
      setAccountEncoderKey(keyResponse?.data?.streamKey || "");
      if (keyResponse?.data?.serverUrl) setEncoderUrl(keyResponse.data.serverUrl);
      const availableSources = (response?.data || []).filter(
        (source) => String(source.type).toLowerCase() === "rtmp" &&
          typeof source.settings?.inputStreamKey === "string" &&
          source.settings.inputStreamKey.trim() !== ""
      );
      setRtmpSources(availableSources);
      setSelectedRtmpSourceId((currentId) => {
        const stillAvailable = availableSources.some(
          (source) => String(source.id) === String(currentId)
        );
        return stillAvailable ? currentId : String(availableSources[0]?.id || "");
      });
      return availableSources;
    } catch (fetchError) {
      console.error("Failed to fetch RTMP sources:", fetchError);
      setRtmpSourcesError(fetchError.message || "Failed to load RTMP input sources.");
      setRtmpSources([]);
      setSelectedRtmpSourceId("");
      return [];
    } finally {
      setRtmpSourcesLoading(false);
    }
  };

  const handleResetAccountStreamKey = async () => {
    const confirmed = window.confirm("Reset Stream Key akun? Key lama akan langsung tidak berlaku dan OBS harus diperbarui.");
    if (!confirmed) return;
    try {
      setResettingEncoderKey(true);
      const response = await api.resetAccountStreamKey();
      setAccountEncoderKey(response?.data?.streamKey || "");
      setShowEncoderKey(false);
      await fetchRtmpSources();
      window.alert("Stream Key akun berhasil direset. Perbarui konfigurasi OBS.");
    } catch (error) {
      window.alert(error.message || "Gagal mereset Stream Key akun.");
    } finally {
      setResettingEncoderKey(false);
    }
  };

  /* =====================================================
     FETCH DESTINATIONS
  ===================================================== */

  const fetchDestinations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.getDestinations();

      const mappedDestinations = response.data.map(
      mapDestination
      );

      setDestinations(mappedDestinations);

      await fetchChannelLimitUsage();
    } catch (error) {
      console.error(
        "Failed to fetch destinations:",
        error
      );

      setError(
        error.message ||
          "Failed to connect to destination API"
      );
    } finally {
      setLoading(false);
    }
  };
  /* =====================================================
   CHECK CHANNEL CREATION PERMISSION
===================================================== */

const checkChannelCreationPermission = async () => {
  const usage = await fetchChannelLimitUsage();

  if (!usage) {
    setError(
      "Unable to verify channel limit. Please try again."
    );

    return false;
  }

  if (!usage.canCreate) {
    setError(
      `Channel limit reached (${usage.channelsInUse}/${usage.effectiveLimit}). Request additional channels to continue.`
    );

    return false;
  }

  return true;
};

  /* =====================================================
     YOUTUBE OAUTH STATUS & ACTIONS
  ===================================================== */

  const fetchYouTubeConnectionStatus = async () => {
    try {
      const result = await api.getYouTubeStatus();

      if (!result.success) {
        throw new Error(result.message || "Failed to check YouTube connection.");
      }

      setYoutubeConnected(Boolean(result.connected));
      return Boolean(result.connected);
    } catch (error) {
      console.error("YouTube connection status error:", error);
      setYoutubeConnected(false);
      return false;
    } finally {
      setYoutubeConnectionLoading(false);
    }
  };

const connectYouTube = () => {
  setError("");

  const oauthTab = window.open(
    `${window.location.origin}/oauth/youtube/connecting`,
    "_blank"
  );

  if (!oauthTab) {
    setError(
      "Browser blocked the OAuth tab. Please allow popups for MultiStream and try again."
    );
    return;
  }

  oauthPopupRef.current = oauthTab;

  setYoutubeActionLoading(true);
};

  const disconnectYouTube = async () => {
    const confirmed = window.confirm("Disconnect the YouTube account from MultiStream?");
    if (!confirmed) return;

    try {
      setYoutubeActionLoading(true);
      setError("");

      const result = await api.disconnectYouTube();

      if (!result.success) {
        throw new Error(result.message || "Failed to disconnect YouTube.");
      }

      setYoutubeConnected(false);
    } catch (error) {
      console.error("YouTube disconnect error:", error);
      setError(error.message || "Failed to disconnect YouTube.");
    } finally {
      setYoutubeActionLoading(false);
    }
  };

  /* =====================================================
     FACEBOOK OAUTH STATUS & ACTIONS
  ===================================================== */

  const fetchFacebookConnectionStatus = async () => {
    try {
      const result = await api.getFacebookStatus();

      setFacebookConnected(Boolean(result.connected));
      setFacebookExpired(Boolean(result.expired));
      setFacebookAccount(result.account || null);

      return Boolean(result.connected);
    } catch (err) {
      console.error("Facebook connection status error:", err);
      setFacebookConnected(false);
      setFacebookExpired(false);
      setFacebookAccount(null);
      return false;
    } finally {
      setFacebookConnectionLoading(false);
    }
  };

  const connectFacebook = () => {
    setError("");

    const oauthTab = window.open(
      `${window.location.origin}/oauth/facebook/connecting`,
      "_blank"
    );

    if (!oauthTab) {
      setError(
        "Browser blocked the OAuth tab. Please allow popups for MultiStream and try again."
      );
      return;
    }

    facebookOauthPopupRef.current = oauthTab;
    setFacebookActionLoading(true);
  };

  const disconnectFacebook = async () => {
    const confirmed = window.confirm(
      "Disconnect the Facebook account from MultiStream?"
    );
    if (!confirmed) return;

    try {
      setFacebookActionLoading(true);
      setError("");

      await api.disconnectFacebook();

      setFacebookConnected(false);
      setFacebookExpired(false);
      setFacebookAccount(null);
    } catch (err) {
      console.error("Facebook disconnect error:", err);
      setError(err.message || "Failed to disconnect Facebook.");
    } finally {
      setFacebookActionLoading(false);
    }
  };

  /* INITIAL FETCH + OAUTH STATUS CHECK */

  useEffect(() => {
    fetchDestinations();
    fetchRtmpSources();
    fetchYouTubeConnectionStatus();
    fetchFacebookConnectionStatus();
  }, []);

  // Listen for OAuth completion messages from callback popups.
  useEffect(() => {
    const handleOAuthMessage = (event) => {
      if (event.origin !== window.location.origin) return;

      if (event.data?.type === "FACEBOOK_OAUTH_SUCCESS") {
        fetchFacebookConnectionStatus();
        setFacebookActionLoading(false);
        facebookOauthPopupRef.current = null;
      }

      if (event.data?.type === "YOUTUBE_OAUTH_SUCCESS") {
        fetchYouTubeConnectionStatus();
        setYoutubeActionLoading(false);
        oauthPopupRef.current = null;
      }
    };

    window.addEventListener("message", handleOAuthMessage);
    return () => window.removeEventListener("message", handleOAuthMessage);
  }, []);

  // Poll Facebook OAuth status while popup is open.
  useEffect(() => {
    if (!facebookActionLoading || !facebookOauthPopupRef.current) return;

    const intervalId = setInterval(async () => {
      const connected = await fetchFacebookConnectionStatus();

      if (connected) {
        if (
          facebookOauthPopupRef.current &&
          !facebookOauthPopupRef.current.closed
        ) {
          facebookOauthPopupRef.current.close();
        }
        facebookOauthPopupRef.current = null;
        setFacebookActionLoading(false);
      } else if (
        !facebookOauthPopupRef.current ||
        facebookOauthPopupRef.current.closed
      ) {
        facebookOauthPopupRef.current = null;
        setFacebookActionLoading(false);
      }
    }, 2000);

    return () => clearInterval(intervalId);
  }, [facebookActionLoading]);

  // Check status while the OAuth popup is open. The callback currently
  // displays JSON, so the parent page detects successful token storage.
  useEffect(() => {
    if (!youtubeActionLoading || !oauthPopupRef.current) return;

    const intervalId = setInterval(async () => {
      const connected = await fetchYouTubeConnectionStatus();

      if (connected) {
        if (oauthPopupRef.current && !oauthPopupRef.current.closed) {
          oauthPopupRef.current.close();
        }
        oauthPopupRef.current = null;
        setYoutubeActionLoading(false);
      } else if (!oauthPopupRef.current || oauthPopupRef.current.closed) {
        oauthPopupRef.current = null;
        setYoutubeActionLoading(false);
      }
    }, 2000);

    return () => clearInterval(intervalId);
  }, [youtubeActionLoading]);

  /* =====================================================
     CREATE YOUTUBE LIVE + AUTO-SAVE DESTINATION
  ===================================================== */

  const createYouTubeLive = async (configuration, studioTab) => {
  try {
    const allowed = await checkChannelCreationPermission();

    if (!allowed) {
      if (studioTab && !studioTab.closed) {
        studioTab.close();
      }

      return;
    }

    setCreatingYoutubeLive(true);
    setError("");
    setSuccessMessage("");
    setSuccessLink("");

    // Request ke backend untuk membuat YouTube Live
    const result = await api.createYouTubeLive(configuration);

    // Periksa apakah request berhasil
    if (!result.success) {
      throw new Error(
        result.message || "Failed to create YouTube Live configuration."
      );
    }

    // Ambil URL Live Control Room dari broadcast yang baru dibuat
    const liveStudioUrl =
      result.data?.liveStudioUrl ||
      (result.data?.broadcast?.id
        ? `https://studio.youtube.com/video/${result.data.broadcast.id}/livestreaming`
        : "");

    const watchUrl = result.data?.watchUrl || "";

    // Pastikan URL Live Control Room tersedia
    if (!liveStudioUrl) {
      throw new Error(
        "YouTube Live berhasil dibuat, tetapi Live Control Room URL tidak ditemukan."
      );
    }

    // Redirect tab loading ke Live Control Room broadcast baru
    if (studioTab && !studioTab.closed) {
      studioTab.location.replace(liveStudioUrl);
    }

    // Tutup modal setelah proses berhasil
    setYoutubeLiveModalOpen(false);

    // Refresh daftar destination
    await fetchDestinations();

    // Tampilkan pesan sukses
    setSuccessMessage(
      "YouTube Live berhasil dibuat dan destination tersimpan."
    );

    // Simpan link untuk tombol Open Live Control Room
    setSuccessLink(liveStudioUrl || watchUrl);
    setSuccessLinkLabel("Buka YouTube Live Control Room");

  } catch (error) {
    // Jika proses gagal, tutup tab loading
    if (studioTab && !studioTab.closed) {
      studioTab.close();
    }

    console.error("Create YouTube Live error:", error);

    setError(
      error.message || "Failed to create YouTube Live."
    );

  } finally {
    setCreatingYoutubeLive(false);
  }
};

  /* =====================================================
     CREATE FACEBOOK LIVE + AUTO-SAVE DESTINATION
  ===================================================== */

 const createFacebookLive = async (configuration, producerTab) => {
  try {
    const allowed = await checkChannelCreationPermission();

    if (!allowed) {
      if (producerTab && !producerTab.closed) {
        producerTab.close();
      }

      return;
    }

    setCreatingFacebookLive(true);
    setError("");
    setSuccessMessage("");
    setSuccessLink("");

    const result = await api.createFacebookLive(configuration);

      const liveProducerUrl =
        result.data?.liveProducerUrl ||
        result.data?.permalinkUrl ||
        "https://www.facebook.com/live/producer";

      if (producerTab && !producerTab.closed) {
        producerTab.location.replace(liveProducerUrl);
      }

      setFacebookLiveModalOpen(false);
      await fetchDestinations();

      setSuccessMessage(
        `Facebook Live berhasil dibuat (${result.data?.target?.name || "Facebook"}) dan destination tersimpan.`
      );
      setSuccessLink(liveProducerUrl);
      setSuccessLinkLabel("Buka Facebook Live Producer");
    } catch (err) {
      if (producerTab && !producerTab.closed) {
        producerTab.close();
      }

      console.error("Create Facebook Live error:", err);
      setError(err.message || "Failed to create Facebook Live.");
    } finally {
      setCreatingFacebookLive(false);
    }
  };

  /* =====================================================
     COPY TO CLIPBOARD
  ===================================================== */

  const copyToClipboard = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);

      setCopied(label);

      setTimeout(() => {
        setCopied("");
      }, 2000);
    } catch (error) {
      console.error("Copy failed:", error);

      setError("Failed to copy to clipboard.");
    }
  };

  /* =====================================================
     STATISTICS
  ===================================================== */

  const totalCount = destinations.length;

 const activeCount = destinations.filter(
  (item) => item.enabled && item.ready
 ).length;

  const readyCount = destinations.filter(
    (item) => item.enabled && item.ready
  ).length;

  const needsConfigurationCount =
    destinations.filter(
      (item) => item.enabled && !item.ready
    ).length;

  /* SEARCH */

  const filteredDestinations =
    destinations.filter((item) =>
      item.name
        .toLowerCase()
        .includes(search.toLowerCase())
    );

  /* =====================================================
     TOGGLE DESTINATION
  ===================================================== */

  const toggleDestination = async (destination) => {
    try {
      setError("");

      const newEnabled = !destination.enabled;

      const newStatus = newEnabled
      ? destination.serverUrl?.trim() && destination.hasStreamKey
      ? "connected"
      : "pending"
      : "disabled";

      await api.updateDestination(
        destination.id,
        {
          status: newStatus,
        }
      );

      await fetchDestinations();
    } catch (error) {
      console.error(
        "Failed to update destination:",
        error
      );

      setError(
        error.message ||
          "Failed to update destination"
      );
    }
  };

  /* =====================================================
     DELETE DESTINATION
  ===================================================== */

  const deleteDestination = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this destination?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await api.deleteDestination(id);

      await fetchDestinations();
    } catch (error) {
      console.error(
        "Failed to delete destination:",
        error
      );

      setError(
        error.message ||
          "Failed to delete destination"
      );
    }
  };

  /* =====================================================
     SAVE DESTINATION
  ===================================================== */

  const saveDestination = async (data) => {
  try {
    setSaving(true);
    setError("");

    if (!editingDestination) {
      const usage = await fetchChannelLimitUsage();

      if (!usage) {
        throw new Error(
          "Unable to verify channel limit. Please try again."
        );
      }

      if (!usage.canCreate) {
        throw new Error(
          `Channel limit reached (${usage.channelsInUse}/${usage.effectiveLimit}).`
        );
      }
    }

    if (editingDestination) {
      await api.updateDestination(
        editingDestination.id,
        data
      );
    } else {
      await api.createDestination(data);
    }

    await fetchDestinations();

    setModalOpen(false);
    setEditingDestination(null);

  } catch (error) {
    console.error(
      "Failed to save destination:",
      error
    );

    setError(
      error.message ||
        "Failed to save destination"
    );

  } finally {
    setSaving(false);
  }
};
  /* AUTOMATIC FROM DESTINATION MODAL */

  const handleAutomatic = async (selectedPlatform) => {
  setError("");

  const allowed =
    await checkChannelCreationPermission();

  if (!allowed) {
    return;
  }

  setModalOpen(false);
  setEditingDestination(null);

  if (selectedPlatform === "facebook") {
    if (facebookConnected) {
      setFacebookLiveModalOpen(true);
    } else {
      connectFacebook();
    }

    return;
  }

  if (youtubeConnected) {
    setYoutubeLiveModalOpen(true);
  } else {
    connectYouTube();
  }
};

  /* OPEN ADD MODAL */

 const openAddModal = async () => {
  setError("");

  const usage = await fetchChannelLimitUsage();

  if (!usage) {
    setError(
      "Unable to verify channel limit. Please try again."
    );
    return;
  }

  if (!usage.canCreate) {
    setError(
      `Channel limit reached (${usage.channelsInUse}/${usage.effectiveLimit}). Please request additional channels.`
    );
    return;
  }

  setEditingDestination(null);
  setModalOpen(true);
};

  /* OPEN EDIT MODAL */

  const openEditModal = (destination) => {
    setEditingDestination(destination);
    setModalOpen(true);
  };

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="space-y-6">

      {/* =================================================
          PAGE HEADER
      ================================================= */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-2xl font-bold text-white">
            Destinations
          </h1>

          <p className="mt-1 text-sm text-zinc-500">
            Manage your streaming output and connected channels.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-600"
        >
          <Plus className="h-4 w-4" />
          Add Channel
        </button>

      </div>

      {/* =================================================
          YOUTUBE ACCOUNT CONNECTION
      ================================================= */}

      <div className="rounded-2xl border border-white/10 bg-[#111118] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10">
              <FaYoutube className="h-5 w-5 text-red-400" />
            </div>
            <div>
              <h2 className="font-semibold text-white">YouTube Account Connection</h2>
              <p className="mt-1 text-sm text-zinc-500">
                Connect your Google account to prepare YouTube API integration.
              </p>
              <div className="mt-2 flex items-center gap-2 text-xs">
                {youtubeConnectionLoading ? (
                  <span className="text-zinc-400">Checking connection...</span>
                ) : youtubeConnected ? (
                  <span className="inline-flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Account connected
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 text-zinc-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-500" /> Not connected
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {youtubeConnected ? (
              <button
                onClick={disconnectYouTube}
                disabled={youtubeActionLoading}
                className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
              >
                {youtubeActionLoading ? "Please wait..." : "Disconnect YouTube"}
              </button>
            ) : (
              <button
                onClick={connectYouTube}
                disabled={youtubeConnectionLoading || youtubeActionLoading}
                className="flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-600 disabled:opacity-50"
              >
                <FaYoutube className="h-4 w-4" />
                {youtubeActionLoading ? "Waiting for authorization..." : "Connect YouTube"}
              </button>
            )}
            {youtubeConnected && (
              <button
                onClick={async () => {
                const allowed = await checkChannelCreationPermission();
                    if (allowed) {
                                setYoutubeLiveModalOpen(true);
                    }
        }}
                disabled={youtubeActionLoading || creatingYoutubeLive}
                className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
              >
                <FaYoutube className="h-4 w-4" />
                Create YouTube Live
              </button>
            )}

            <button
              onClick={fetchYouTubeConnectionStatus}
              disabled={youtubeConnectionLoading}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
            >
              Refresh Status
            </button>
          </div>
        </div>
      </div>

      {/* =================================================
          FACEBOOK ACCOUNT CONNECTION
      ================================================= */}

      <div className="rounded-2xl border border-white/10 bg-[#111118] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10">
              <FaFacebook className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <h2 className="font-semibold text-white">Facebook Account Connection</h2>
              <p className="mt-1 text-sm text-zinc-500">
                Connect your Facebook account to create Live broadcasts automatically on your Page or Profile.
              </p>
              <div className="mt-2 flex items-center gap-2 text-xs">
                {facebookConnectionLoading ? (
                  <span className="text-zinc-400">Checking connection...</span>
                ) : facebookConnected ? (
                  <span className="inline-flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {facebookAccount?.name
                      ? `Connected as ${facebookAccount.name}`
                      : "Account connected"}
                  </span>
                ) : facebookExpired ? (
                  <span className="inline-flex items-center gap-2 text-amber-400">
                    <AlertCircle className="h-3.5 w-3.5" /> Token expired, please reconnect
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 text-zinc-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-500" /> Not connected
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {facebookConnected ? (
              <button
                onClick={disconnectFacebook}
                disabled={facebookActionLoading}
                className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
              >
                {facebookActionLoading ? "Please wait..." : "Disconnect Facebook"}
              </button>
            ) : (
              <button
                onClick={connectFacebook}
                disabled={facebookConnectionLoading || facebookActionLoading}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                <FaFacebook className="h-4 w-4" />
                {facebookActionLoading
                  ? "Waiting for authorization..."
                  : facebookExpired
                    ? "Reconnect Facebook"
                    : "Connect Facebook"}
              </button>
            )}
            {facebookConnected && (
              <button
                onClick={async () => {
                 const allowed = await 
                          checkChannelCreationPermission();
                    if (allowed) {
                                      setFacebookLiveModalOpen(true);
                  }
            }}
                className="flex items-center gap-2 rounded-xl border border-blue-500/20 bg-blue-500/10 px-4 py-2.5 text-sm font-medium text-blue-400 transition hover:bg-blue-500/20 disabled:opacity-50"
              >
                <FaFacebook className="h-4 w-4" />
                Create Facebook Live
              </button>
            )}

            <button
              onClick={fetchFacebookConnectionStatus}
              disabled={facebookConnectionLoading}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
            >
              Refresh Status
            </button>
          </div>
        </div>
      </div>

      {/* =================================================
          SUCCESS NOTIFICATION
      ================================================= */}

      {successMessage && (
        <div className="mb-4 flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-emerald-400">Berhasil</p>
            <p className="mt-1 text-sm text-emerald-300/80">{successMessage}</p>
            {successLink && (
              <a href={successLink} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-medium text-emerald-300 underline underline-offset-2">
                {successLinkLabel}
              </a>
            )}
          </div>
          <button onClick={() => { setSuccessMessage(""); setSuccessLink(""); }} className="text-emerald-400 hover:text-emerald-300" aria-label="Dismiss success message">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* =================================================
          ERROR
      ================================================= */}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4">

          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />

          <div className="flex-1">
            <p className="text-sm font-medium text-red-400">
              Request Failed
            </p>

            <p className="mt-1 text-sm text-red-300/80">
              {error}
            </p>
          </div>

          <button
            onClick={() => setError("")}
            className="text-red-400 hover:text-red-300"
          >
            <X className="h-4 w-4" />
          </button>

        </div>
      )}
      {/* =================================================
    CHANNEL LIMIT
================================================= */}

<div className="rounded-2xl border border-white/10 bg-[#111118] p-5 sm:p-6">

  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

    <div>
      <h2 className="text-lg font-semibold text-white">
        Channel Limit
      </h2>

      <p className="mt-1 text-sm text-zinc-500">
        Monitor your destination capacity.
      </p>
    </div>

    {channelLimitLoading ? (
      <span className="text-sm text-zinc-400">
        Loading channel limit...
      </span>
    ) : channelLimitError ? (
      <span className="text-sm text-red-400">
        Failed to load channel limit
      </span>
    ) : channelLimit ? (
      <span
        className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
          channelLimit.canCreate
            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
            : "border-red-500/20 bg-red-500/10 text-red-400"
        }`}
      >
        {channelLimit.canCreate
          ? "Capacity Available"
          : "Limit Reached"}
      </span>
    ) : null}

  </div>

  {channelLimit && (
    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">

      {/* CHANNELS IN USE */}

      <div className="rounded-xl border border-white/5 bg-black/20 p-4">

        <p className="text-sm text-zinc-500">
          Channels In Use
        </p>

        <h3 className="mt-2 text-2xl font-bold text-white">
          {channelLimit.channelsInUse}
        </h3>

      </div>

      {/* EFFECTIVE LIMIT */}

      <div className="rounded-xl border border-white/5 bg-black/20 p-4">

        <p className="text-sm text-zinc-500">
          Channel Limit
        </p>

        <h3 className="mt-2 text-2xl font-bold text-white">
          {channelLimit.unlimited
            ? "Unlimited"
            : channelLimit.effectiveLimit}
        </h3>

      </div>

      {/* REMAINING */}

      <div className="rounded-xl border border-white/5 bg-black/20 p-4">

        <p className="text-sm text-zinc-500">
          Remaining Channels
        </p>

        <h3
          className={`mt-2 text-2xl font-bold ${
            channelLimit.canCreate
              ? "text-emerald-400"
              : "text-red-400"
          }`}
        >
          {channelLimit.unlimited
            ? "Unlimited"
            : channelLimit.remainingChannels}
        </h3>

      </div>

    </div>
  )}

  {/* LIMIT PROGRESS */}

  {channelLimit && !channelLimit.unlimited && (
    <div className="mt-5">

      <div className="mb-2 flex items-center justify-between text-xs">

        <span className="text-zinc-500">
          Channel Usage
        </span>

        <span className="text-zinc-400">
          {channelLimit.channelsInUse} / {channelLimit.effectiveLimit}
        </span>

      </div>

      <div className="h-2 overflow-hidden rounded-full bg-white/5">

        <div
          className={`h-full rounded-full transition-all ${
            channelLimit.canCreate
              ? "bg-indigo-500"
              : "bg-red-500"
          }`}
          style={{
            width: `${Math.min(
              100,
              channelLimit.effectiveLimit > 0
                ? (channelLimit.channelsInUse /
                    channelLimit.effectiveLimit) *
                    100
                : 100
            )}%`,
          }}
        />

      </div>

    </div>
  )}

  {!channelLimitLoading &&
    channelLimit &&
    !channelLimit.canCreate && (
      <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">

        <div className="flex items-start gap-3">

          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />

          <div>

            <p className="text-sm font-medium text-amber-400">
              Channel limit reached
            </p>

            <p className="mt-1 text-sm text-zinc-400">
              You have reached your channel capacity.
              Request additional channels to create more destinations.
            </p>

          </div>

        </div>

      </div>
    )}

  {channelLimitError && (
    <button
      onClick={fetchChannelLimitUsage}
      className="mt-4 text-sm text-indigo-400 hover:text-indigo-300"
    >
      Retry loading channel limit
    </button>
  )}

</div>


      {/* =================================================
          STATISTICS
      ================================================= */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {/* TOTAL */}

        <div className="rounded-2xl border border-white/10 bg-[#111118] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-500">
              Total Channels
            </p>

            <Globe className="h-5 w-5 text-indigo-400" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-white">
            {totalCount}
          </h2>
        </div>

        {/* ACTIVE */}

        <div className="rounded-2xl border border-white/10 bg-[#111118] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-500">
              Enabled Channels
            </p>

            <Radio className="h-5 w-5 text-emerald-400" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-white">
            {activeCount}
          </h2>
        </div>

        {/* READY */}

        <div className="rounded-2xl border border-white/10 bg-[#111118] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-500">
              Ready to Stream
            </p>

            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-white">
            {readyCount}
          </h2>
        </div>

        {/* CONFIGURATION */}

        <div className="rounded-2xl border border-white/10 bg-[#111118] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-500">
              Needs Configuration
            </p>

            <AlertCircle className="h-5 w-5 text-yellow-400" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-white">
            {needsConfigurationCount}
          </h2>
        </div>

      </div>

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

        {/* =================================================
            ENCODER CONFIGURATION
        ================================================= */}

        <div className="xl:col-span-2">

          <div className="h-full rounded-2xl border border-white/10 bg-[#111118] p-5 sm:p-6">

            {/* HEADER */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <div className="flex items-center gap-2">

                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/10">
                    <Radio className="h-5 w-5 text-indigo-400" />
                  </div>

                  <h2 className="text-lg font-semibold text-white">
                    Encoder Configuration
                  </h2>

                </div>

                <p className="mt-2 text-sm text-zinc-500">
                  Connect your encoder to MultiStream.
                </p>
              </div>

              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Server Ready
              </span>

            </div>

            {/* RTMP PROTOCOL */}

            <div className="mt-6">
              <div
                className="flex w-full items-center justify-center rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-4 py-3 text-sm font-medium text-indigo-400"
                aria-label="Selected encoder protocol: RTMP"
                aria-current="true"
              >
                RTMP
              </div>
              <p className="mt-3 text-xs text-zinc-500">
                Standard RTMP connection
              </p>
            </div>

            {/* RTMP SOURCE SELECTOR */}

            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between gap-3">
                <label className="text-sm font-medium text-zinc-300">MultiStream Input Source</label>
                <button type="button" onClick={fetchRtmpSources} disabled={rtmpSourcesLoading} className="text-xs text-indigo-400 transition hover:text-indigo-300 disabled:opacity-50">
                  {rtmpSourcesLoading ? "Refreshing..." : "Refresh Sources"}
                </button>
              </div>
              {rtmpSourcesLoading ? (
                <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-zinc-400">Loading RTMP sources...</div>
              ) : rtmpSourcesError ? (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3">
                  <p className="text-xs text-red-300">{rtmpSourcesError}</p>
                  <button type="button" onClick={fetchRtmpSources} className="mt-2 text-xs text-red-200 underline">Try again</button>
                </div>
              ) : rtmpSources.length > 0 ? (
                <select value={selectedRtmpSourceId} onChange={(event) => { setSelectedRtmpSourceId(event.target.value); setShowEncoderKey(false); }} className="w-full rounded-xl border border-white/10 bg-[#1c1c26] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50">
                  {rtmpSources.map((source) => <option key={source.id} value={String(source.id)}>{source.name}</option>)}
                </select>
              ) : (
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3">
                  <p className="text-sm font-medium text-amber-300">RTMP source belum tersedia</p>
                  <p className="mt-1 text-xs leading-5 text-zinc-400">Buka halaman Sources, tambahkan Source baru dengan tipe RTMP, lalu kembali ke sini dan tekan Refresh Sources.</p>
                </div>
              )}
            </div>

            {/* SERVER URL */}

            <div className="mt-6">

              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Server URL
              </label>

              <div className="flex gap-2">

                <div className="flex-1 rounded-xl border border-white/10 bg-black/20 px-4 py-3">

                  <input
                    value={encoderUrl}
                    onChange={(e) =>
                      setEncoderUrl(e.target.value)
                    }
                    className="w-full bg-transparent text-sm text-zinc-300 outline-none"
                  />

                </div>

                <button
                  onClick={() =>
                    copyToClipboard(
                      encoderUrl,
                      "url"
                    )
                  }
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 text-zinc-400 transition hover:bg-white/5 hover:text-white"
                >
                  <Copy className="h-4 w-4" />

                  <span className="hidden sm:inline">
                    {copied === "url"
                      ? "Copied"
                      : "Copy"}
                  </span>
                </button>

              </div>

            </div>

            {/* STREAM KEY */}

            <div className="mt-5">

              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium text-zinc-300">Incoming Stream Key</label>
                <span className="text-[11px] text-zinc-500">Generated by backend</span>
              </div>

              <div className="flex gap-2">

                <div className="relative flex-1 rounded-xl border border-white/10 bg-black/20">

                  <input
                    value={encoderKey}
                    type={
                      showEncoderKey
                        ? "text"
                        : "password"
                    }
                    placeholder="Create an RTMP source to receive a key"
                    readOnly
                    className="w-full bg-transparent px-4 py-3 pr-12 text-sm text-zinc-300 outline-none read-only:cursor-default"
                  />

                  <button
                    onClick={() => setShowEncoderKey((previous) => !previous)}
                    disabled={!encoderKey}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                  >
                    {showEncoderKey ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>

                </div>

                <button
                  onClick={() =>
                    copyToClipboard(
                      encoderKey,
                      "key"
                    )
                  }
                  disabled={!encoderKey}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Copy className="h-4 w-4" />

                  <span className="hidden sm:inline">
                    {copied === "key"
                      ? "Copied"
                      : "Copy"}
                  </span>
                </button>

              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-zinc-500">One persistent Stream Key for all destinations. Reset only when necessary.</p>
                <button type="button" onClick={handleResetAccountStreamKey} disabled={!encoderKey || resettingEncoderKey} className="rounded-lg border border-rose-500/30 px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/10 disabled:opacity-40">
                  {resettingEncoderKey ? "Resetting..." : "Reset Account Stream Key"}
                </button>
              </div>

            </div>

            {/* INFORMATION */}

            <div className="mt-6 rounded-xl border border-indigo-500/10 bg-indigo-500/[0.04] p-4">

              <div className="flex items-start gap-3">

                <Activity className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />

                <div>

                  <p className="text-sm font-medium text-zinc-300">
                    How to connect
                  </p>

                  <p className="mt-1 text-xs leading-5 text-zinc-500">
                    Select an RTMP source above, then copy the Server URL and its backend-generated Incoming Stream Key into OBS Studio. MultiStream validates this key before forwarding the stream to your configured destinations.
                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

        {/* =================================================
            YOUR CHANNELS
        ================================================= */}

        <div className="xl:col-span-1">

          <div className="rounded-2xl border border-white/10 bg-[#111118] p-5">

            {/* HEADER */}

            <div className="flex items-center justify-between">

              <div>

                <h2 className="text-lg font-semibold text-white">
                  Your Channels
                </h2>

                <p className="mt-1 text-sm text-zinc-500">
                  Manage your streaming outputs
                </p>

              </div>

            <button
                type="button"
                onClick={openAddModal}
                title="Add Channel"
                aria-label="Add Channel"
                disabled={
                channelLimitLoading ||
                (channelLimit && !channelLimit.canCreate)
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                <Plus className="h-4 w-4" />
                </button>

            </div>

            {/* SEARCH */}

            <div className="relative mt-5">

              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />

              <input
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search channels..."
                className="w-full rounded-xl border border-white/10 bg-black/20 py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-indigo-500/40"
              />

            </div>

            {/* LOADING */}

            {loading ? (

              <div className="py-12 text-center">

                <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-white/10 border-t-indigo-500" />

                <p className="mt-3 text-sm text-zinc-500">
                  Loading channels...
                </p>

              </div>

            ) : filteredDestinations.length === 0 ? (

              /* EMPTY */

              <div className="py-12 text-center">

                <Globe className="mx-auto h-8 w-8 text-zinc-600" />

                <p className="mt-3 text-sm text-zinc-400">
                  No channels found
                </p>

                <button
                  onClick={openAddModal}
                  className="mt-4 text-sm text-indigo-400 hover:text-indigo-300"
                >
                  Add your first channel
                </button>

              </div>

            ) : (

              /* CHANNEL LIST */

              <div className="mt-4 space-y-3">

                {filteredDestinations.map(
                  (destination) => (
                    <DestinationCard
                      key={destination.id}
                      destination={destination}
                      onToggle={toggleDestination}
                      onEdit={openEditModal}
                      onDelete={deleteDestination}
                    />
                  )
                )}

              </div>

            )}

            {/* ADD CHANNEL BUTTON */}

            <button
              onClick={openAddModal}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 py-3 text-sm text-zinc-400 transition hover:border-indigo-500/30 hover:bg-indigo-500/5 hover:text-indigo-400"
            >
              <Plus className="h-4 w-4" />
              Add Channel
            </button>

          </div>

        </div>

      </div>

      {/* =================================================
          FOOTER INFORMATION
      ================================================= */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

        {/* ENCODING */}

        <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#12151C] p-4">

          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10">
            <Server className="h-4 w-4 text-violet-400" />
          </div>

          <div>
            <p className="text-xs font-medium text-gray-300">
              Encoding Architecture
            </p>

            <p className="mt-0.5 text-[10px] text-gray-500">
              Single encoder · Multi-output
            </p>
          </div>

        </div>

        {/* CONNECTION */}

        <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#12151C] p-4">

          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10">
            <Signal className="h-4 w-4 text-blue-400" />
          </div>

          <div>
            <p className="text-xs font-medium text-gray-300">
              Network Connection
            </p>

            <p className="mt-0.5 text-[10px] text-gray-500">
              Backend connection available
            </p>
          </div>

        </div>

        {/* SYSTEM */}

        <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#12151C] p-4">

          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </div>

          <div>
            <p className="text-xs font-medium text-gray-300">
              System Health
            </p>

            <p className="mt-0.5 text-[10px] text-gray-500">
              Backend connected successfully
            </p>
          </div>

        </div>

      </div>

      {/* =================================================
          MODAL
      ================================================= */}

      {youtubeLiveModalOpen && (
        <YouTubeLiveModal
          onClose={() => {
            if (!creatingYoutubeLive) {
              setYoutubeLiveModalOpen(false);
            }
          }}
          onCreate={createYouTubeLive}
          creating={creatingYoutubeLive}
        />
      )}

      {facebookLiveModalOpen && (
        <FacebookLiveModal
          account={facebookAccount}
          onClose={() => {
            if (!creatingFacebookLive) {
              setFacebookLiveModalOpen(false);
            }
          }}
          onCreate={createFacebookLive}
          creating={creatingFacebookLive}
        />
      )}

      {modalOpen && (
        <DestinationModal
          destination={editingDestination}
          onClose={() => {
            if (!saving) {
              setModalOpen(false);
              setEditingDestination(null);
            }
          }}
          onSave={saveDestination}
          onAutomatic={handleAutomatic}
          saving={saving}
        />
      )}

    </div>
  );
 }