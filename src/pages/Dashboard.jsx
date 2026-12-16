import { useState, useEffect } from "react";

import {
  Radio,
  Activity,
  Wifi,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import StatCard from "../components/StatCard";
import DestinationList from "../components/DestinationList";
import ActivityList from "../components/ActivityList";

import { api } from "../services/api";
import multistreamLogo from "../assets/multistreams-logo.webp";

function formatDuration(totalSeconds, language = "en") {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "—";
  const seconds = Math.floor(totalSeconds);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  const units = language === "id"
    ? { hour: "j", minute: "m", second: "d" }
    : { hour: "h", minute: "m", second: "s" };
  if (hours > 0) return `${hours}${units.hour} ${minutes}${units.minute} ${remainingSeconds}${units.second}`;
  if (minutes > 0) return `${minutes}${units.minute} ${remainingSeconds}${units.second}`;
  return `${remainingSeconds}${units.second}`;
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(1)} ${units[unitIndex]}`;
}

function formatMetric(value, suffix = "") {
  return Number.isFinite(value) ? `${value.toLocaleString(undefined, { maximumFractionDigits: 1 })}${suffix}` : "—";
}

/* =========================================================
   DASHBOARD PAGE
   ========================================================= */

function Dashboard() {
  /* =======================================================
     STATE
     ======================================================= */

  const [backendStatus, setBackendStatus] = useState("checking");

  const [destinations, setDestinations] = useState([]);

  const [forwarders, setForwarders] = useState([]);

  const [uptimeNow, setUptimeNow] = useState(() => Date.now());

  const [qualityEvents, setQualityEvents] = useState([]);

  const [destinationLoading, setDestinationLoading] = useState(true);

  const [forwarderLoading, setForwarderLoading] = useState(true);

  const [destinationError, setDestinationError] = useState(null);

  const [forwarderError, setForwarderError] = useState(null);
  const { t, language } = useLanguage();

  /* =======================================================
     LOCAL UPTIME CLOCK
     Update the display every second without waiting for API polling.
  ======================================================= */

  useEffect(() => {
    const interval = setInterval(() => setUptimeNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const getForwarderUptime = (forwarder) => {
    if (String(forwarder.status || "").toLowerCase() !== "connected") {
      return null;
    }

    const connectedAtMs = forwarder.connectedAt
      ? Date.parse(forwarder.connectedAt)
      : NaN;

    if (!Number.isFinite(connectedAtMs)) return null;

    return Math.max(0, Math.floor((uptimeNow - connectedAtMs) / 1000));
  };

  /* =======================================================
     BACKEND CONNECTION
     ======================================================= */

  useEffect(() => {
    let isMounted = true;

    const checkBackend = async () => {
      try {
        const response = await api.getStatus();

        if (!isMounted) return;

        if (response.success && response.status === "online") {
          setBackendStatus("online");
        } else {
          setBackendStatus("offline");
        }
      } catch {
        if (isMounted) {
          setBackendStatus("offline");
        }
      }
    };

    checkBackend();

    return () => {
      isMounted = false;
    };
  }, []);

  /* =======================================================
     DESTINATION MONITOR
     ======================================================= */

  useEffect(() => {
    let isMounted = true;

    const fetchDestinations = async () => {
      try {
        const response = await api.getDestinations();

        if (!isMounted) return;

        if (response.success) {
          setDestinations(
            Array.isArray(response.data)
              ? response.data
              : []
          );

          setDestinationError(null);
        } else {
          throw new Error(
            response.message || "Failed to fetch destinations"
          );
        }
      } catch (error) {
        if (isMounted) {
          setDestinationError(error.message);
        }
      } finally {
        if (isMounted) {
          setDestinationLoading(false);
        }
      }
    };

    fetchDestinations();

    const interval = setInterval(fetchDestinations, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  /* =======================================================
     FORWARDER STATUS MONITOR
     ======================================================= */

  useEffect(() => {
    let isMounted = true;

    const fetchForwarderStatus = async () => {
      try {
        const response = await api.getForwarderStatuses();

        if (!isMounted) return;

        if (response.success) {
          setForwarders(
            Array.isArray(response.data)
              ? response.data
              : []
          );

          setQualityEvents(
            Array.isArray(response.qualityEvents)
              ? response.qualityEvents
              : []
          );

          setForwarderError(null);
        } else {
          throw new Error(
            response.message || "Failed to fetch forwarder status"
          );
        }
      } catch (error) {
        if (isMounted) {
          setForwarderError(error.message);
        }
      } finally {
        if (isMounted) {
          setForwarderLoading(false);
        }
      }
    };

    fetchForwarderStatus();

    const interval = setInterval(fetchForwarderStatus, 3000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  /* =======================================================
     FORWARDER STATISTICS
     ======================================================= */

  const getForwarderStatus = (item) =>
    String(item.status || "").toLowerCase();

  const connectedForwarders = forwarders.filter(
    (item) => getForwarderStatus(item) === "connected"
  ).length;

  const reconnectingForwarders = forwarders.filter(
    (item) => getForwarderStatus(item) === "reconnecting"
  ).length;

  const failedForwarders = forwarders.filter(
    (item) => getForwarderStatus(item) === "failed"
  ).length;

  const visibleForwarders = forwarders.filter(
    (item) => getForwarderStatus(item) !== "stopped"
  );

  const stoppedForwarders = forwarders
    .filter((item) => getForwarderStatus(item) === "stopped")
    .sort(
      (a, b) =>
        new Date(b.stoppedAt || b.updatedAt || 0).getTime() -
        new Date(a.stoppedAt || a.updatedAt || 0).getTime()
    )
    .slice(0, 5);

  /* =======================================================
     DESTINATION STATISTICS
     ======================================================= */

  const totalDestinations = destinations.length;

  // Only enabled destinations are included in the connection-rate denominator.
  // "connected" here means enabled in destination configuration, not platform-live.
  const enabledDestinations = destinations.filter(
    (destination) =>
      String(destination.status || "").toLowerCase() === "connected"
  ).length;

  const connectedDestinationCount = new Set(
    forwarders
      .filter((item) => getForwarderStatus(item) === "connected")
      .map((item) => String(item.destinationId))
      .filter((id) => id && id !== "undefined")
  ).size;

  const connectionPercentage =
    enabledDestinations > 0
      ? Math.min(
          100,
          Math.round(
            (connectedDestinationCount / enabledDestinations) * 100
          )
        )
      : 0;

  /* =======================================================
     DASHBOARD STATISTICS
     ======================================================= */

  const dashboardStats = [
    {
      title: t("destinations"),
      value: totalDestinations,
      description: t("totalConfiguredDestinations"),
      trend: `${enabledDestinations} ${t("destinationCountEnabled")}`,
      trendType: enabledDestinations > 0 ? "positive" : "neutral",
      icon: Radio,
      accent: "violet",
      footer: t("destinationStatsFooter"),
    },

    {
      title: t("connected"),
      value: connectedForwarders,
      description: t("connectedStatsDescription"),
      trend: `${connectionPercentage}% ${t("enabledDestinationsPercent")}`,
      trendType: connectedForwarders > 0 ? "positive" : "neutral",
      icon: Radio,
      accent: "emerald",
      footer: t("connectedStatsFooter"),
    },

    {
      title: t("reconnecting"),
      value: reconnectingForwarders,
      description: t("reconnectingStatsDescription"),
      trend:
        reconnectingForwarders > 0
          ? t("automaticRetryScheduled")
          : t("noRetryScheduled"),
      trendType: reconnectingForwarders > 0 ? "warning" : "neutral",
      icon: Activity,
      accent: "amber",
      footer: t("reconnectingStatsFooter"),
    },

    {
      title: t("failed"),
      value: failedForwarders,
      description: t("failedStatsDescription"),
      trend:
        failedForwarders > 0
          ? t("requiresAttention")
          : t("noFailedForwarders"),
      trendType: failedForwarders > 0 ? "warning" : "positive",
      icon: Activity,
      accent: "red",
      footer: t("failedStatsFooter"),
    },
  ];

  /* =======================================================
     RENDER
     ======================================================= */

  return (
    <div className="space-y-6">

      {/* ===================================================
          PAGE HEADER
      =================================================== */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <div className="flex flex-wrap items-center gap-3">
            <img
              src={multistreamLogo}
              alt="Multistreams.id"
              className="h-14 w-14 shrink-0 rounded-lg object-contain"
            />

            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-white">
                {t("dashboardPageTitle")}
              </h1>

              <span className="rounded-md border border-violet-500/20 bg-violet-500/10 px-2 py-1 text-[10px] font-medium text-violet-400">
                {t("dashboardOverview")}
              </span>
            </div>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            {t("dashboardDescription")}
          </p>
        </div>

      </div>

      {/* ===================================================
          STATISTICS CARDS
      =================================================== */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {dashboardStats.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            description={stat.description}
            trend={stat.trend}
            trendType={stat.trendType}
            icon={stat.icon}
            accent={stat.accent}
            footer={stat.footer}
          />
        ))}

      </div>

      {/* ===================================================
          FORWARDER MONITORING
      =================================================== */}

      <div className="rounded-xl border border-white/[0.06] bg-[#12151C] p-5">

        {/* Header */}

        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="text-sm font-semibold text-white">
              {t("forwarderMonitoring")}
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {t("forwarderDescription")}
            </p>
          </div>

          {/* Status Summary */}

          <div className="flex flex-wrap gap-2">

            <span className="rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-400">
              {connectedForwarders} {t("forwarderConnectedCount")}
            </span>

            {reconnectingForwarders > 0 && (
              <span className="rounded-lg bg-amber-500/10 px-3 py-1.5 text-xs text-amber-400">
                {reconnectingForwarders} {t("forwarderReconnectingCount")}
              </span>
            )}

            {failedForwarders > 0 && (
              <span className="rounded-lg bg-red-500/10 px-3 py-1.5 text-xs text-red-400">
                {failedForwarders} {t("forwarderFailedCount")}
              </span>
            )}

          </div>

        </div>

        {/* Loading */}

        {forwarderLoading ? (

          <div className="py-8 text-center text-sm text-gray-500">
            {t("loadingForwarder")}
          </div>

        ) : forwarderError ? (

          /* Error */

          <div className="rounded-lg border border-red-500/10 bg-red-500/[0.04] p-4">

            <p className="text-sm text-red-400">
              {t("forwarderErrorTitle")}
            </p>

            <p className="mt-1 text-xs text-gray-500">
              {forwarderError}
            </p>

          </div>

        ) : visibleForwarders.length === 0 ? (

          /* Empty State */

          <div className="rounded-lg border border-white/[0.04] bg-white/[0.02] p-6 text-center">

            <Activity className="mx-auto mb-3 h-8 w-8 text-gray-600" />

            <p className="text-sm text-gray-400">
              {t("noActiveForwarders")}
            </p>

            <p className="mt-1 text-xs text-gray-600">
              {t("startObs")}
            </p>

          </div>

        ) : (

          /* Forwarder List */

          <div className="space-y-3">

            {visibleForwarders.map((forwarder) => {

              const status = forwarder.status?.toLowerCase();

              const statusConfig = {
                connected: {
                  label: t("connectedStatus"),
                  color: "text-emerald-400",
                  background: "bg-emerald-500/10",
                  dot: "bg-emerald-400",
                },

                reconnecting: {
                  label: t("reconnectingStatus"),
                  color: "text-amber-400",
                  background: "bg-amber-500/10",
                  dot: "bg-amber-400 animate-pulse",
                },

                connecting: {
                  label: t("connectingStatus"),
                  color: "text-blue-400",
                  background: "bg-blue-500/10",
                  dot: "bg-blue-400 animate-pulse",
                },

                stopping: {
                  label: t("stoppingStatus"),
                  color: "text-gray-400",
                  background: "bg-gray-500/10",
                  dot: "bg-gray-400 animate-pulse",
                },

                failed: {
                  label: t("failedStatus"),
                  color: "text-red-400",
                  background: "bg-red-500/10",
                  dot: "bg-red-400",
                },

                stopped: {
                  label: t("stoppedStatus"),
                  color: "text-gray-400",
                  background: "bg-gray-500/10",
                  dot: "bg-gray-500",
                },

                starting: {
                  label: t("startingStatus"),
                  color: "text-blue-400",
                  background: "bg-blue-500/10",
                  dot: "bg-blue-400 animate-pulse",
                },
              };

              const config = statusConfig[status] || {
                label: status?.toUpperCase() || t("unknownStatus"),
                color: "text-gray-400",
                background: "bg-gray-500/10",
                dot: "bg-gray-500",
              };

              return (
                <div
                  key={`${forwarder.streamId || "stream"}_${forwarder.destinationId || forwarder.platform || "destination"}`}
                  className="flex flex-col gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between"
                >

                  {/* Destination Information */}

                  <div className="flex items-center gap-3">

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10">
                      <Radio className="h-5 w-5 text-red-400" />
                    </div>

                    <div>

                      <p className="text-sm font-medium text-white">
                        {forwarder.destinationName || forwarder.platform}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {forwarder.platform?.toUpperCase() || "PLATFORM"}
                      </p>

                    </div>

                  </div>

                  {/* Status */}

                  <div className="flex flex-wrap items-center gap-3">

                    <div
                      className={`flex items-center gap-2 rounded-lg px-3 py-1.5 ${config.background}`}
                    >

                      <span
                        className={`h-2 w-2 rounded-full ${config.dot}`}
                      />

                      <span className={`text-xs font-semibold ${config.color}`}>
                        {config.label}
                      </span>

                    </div>

                    {/* Error */}

                    {status === "reconnecting" && (
                      <div className="text-xs text-amber-400">
                        <p>
                          {t("retryLabel")} {forwarder.retryAttempt || 0}/
                          {forwarder.maxRetries || 3}
                        </p>
                        {forwarder.nextRetryAt && (
                          <p className="mt-0.5 text-gray-500">
                            {t("nextAttemptLabel")}{" "}
                            {new Date(forwarder.nextRetryAt).toLocaleTimeString(language === "id" ? "id-ID" : "en-US")}
                          </p>
                        )}
                      </div>
                    )}

                    {forwarder.lastError &&
                      ["failed", "reconnecting"].includes(status) && (
                        <p
                          className={`max-w-xs truncate text-xs ${
                            status === "failed"
                              ? "text-red-400"
                              : "text-amber-400"
                          }`}
                          title={forwarder.lastError}
                        >
                          {forwarder.lastError}
                        </p>
                      )}

                  </div>

                  {/* FFmpeg output metrics */}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg border border-white/[0.04] bg-black/10 px-3 py-2 text-xs sm:min-w-[290px] sm:grid-cols-3">
                    <div>
                      <p className="text-[10px] text-gray-600">FPS</p>
                      <p className="mt-0.5 font-medium text-gray-300">
                        {formatMetric(forwarder.fps, "", language)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-600">{t("outputBitrateLabel")}</p>
                      <p className="mt-0.5 font-medium text-gray-300">
                        {forwarder.bitrate !== null && forwarder.bitrate !== undefined
                          ? `${formatMetric(forwarder.bitrate, "", language)} ${forwarder.bitrateUnit || ""}`.trim()
                          : "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-600">{t("uptimeLabel")}</p>
                      <p className="mt-0.5 font-medium text-gray-300">
                        {status === "connected"
                          ? formatDuration(getForwarderUptime(forwarder), language)
                          : "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-600">{t("framesLabel")}</p>
                      <p className="mt-0.5 font-medium text-gray-300">
                        {formatMetric(forwarder.frame, "", language)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-600">{t("outputSizeLabel")}</p>
                      <p className="mt-0.5 font-medium text-gray-300">
                        {formatBytes(forwarder.totalSizeBytes)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-600">{t("ffmpegSpeedLabel")}</p>
                      <p className="mt-0.5 font-medium text-gray-300">
                        {forwarder.speed || "—"}
                      </p>
                    </div>
                  </div>

                  {/* Per-destination stream quality */}
                  {forwarder.quality && forwarder.quality.status !== "unknown" && (
                    <div className="rounded-lg border border-white/[0.05] bg-black/10 px-3 py-2 sm:min-w-[210px]">
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <p className="text-[10px] uppercase tracking-wide text-gray-500">{t("streamQualityLabel")}</p>
                        <span className={`text-[10px] font-semibold ${
                          forwarder.quality.status === "critical"
                            ? "text-red-400"
                            : forwarder.quality.status === "degraded"
                              ? "text-amber-400"
                              : "text-emerald-400"
                        }`}>
                          {forwarder.quality.status.toUpperCase()}
                        </span>
                      </div>
                      {Array.isArray(forwarder.quality.issues) && forwarder.quality.issues.length > 0 ? (
                        <ul className="space-y-1">
                          {forwarder.quality.issues.map((issue) => (
                            <li key={issue.code} className="text-[10px] text-amber-300">
                              {issue.message}
                              {issue.code === "low_fps" && Number.isFinite(issue.value)
                                ? ` (${issue.value.toFixed(1)} FPS)`
                                : ""}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-[10px] text-gray-500">{t("noQualityIssues")}</p>
                      )}
                    </div>
                  )}

                </div>
              );
            })}

          </div>

        )}

        {stoppedForwarders.length > 0 && (
          <div className="mt-5 border-t border-white/[0.05] pt-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-medium text-gray-400">
                {t("recentlyStopped")}
              </p>
              <span className="text-[10px] text-gray-600">
                {t("showingRecords")} {stoppedForwarders.length} {t("records")}
              </span>
            </div>

            <div className="space-y-2">
              {stoppedForwarders.map((forwarder) => (
                <div
                  key={`${forwarder.streamId || "stream"}_${forwarder.destinationId || "destination"}_stopped`}
                  className="flex items-center justify-between gap-3 rounded-lg bg-white/[0.02] px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs text-gray-400">
                      {forwarder.destinationName || forwarder.platform || "Destination"}
                    </p>
                    <p className="mt-0.5 text-[10px] text-gray-600">
                      {forwarder.platform?.toUpperCase() || "PLATFORM"}
                    </p>
                  </div>
                  <span className="shrink-0 text-[10px] text-gray-500">
                    STOPPED
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Monitoring Footer */}

        <div className="mt-4 flex items-center justify-between border-t border-white/[0.05] pt-3">

          <p className="text-[10px] text-gray-500">
            {t("refreshEvery")}
          </p>

          <span className="flex items-center gap-1.5 text-[10px] text-emerald-400">

            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />

            {t("processMonitoring")}

          </span>

        </div>

      </div>

      {/* ===================================================
          QUALITY INCIDENT HISTORY
      =================================================== */}

      <div className="rounded-xl border border-white/[0.06] bg-[#12151C] p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">
              {t("qualityAlerts")}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {t("qualitySubtitle")}
            </p>
          </div>
          <span className="rounded-lg bg-white/[0.04] px-3 py-1.5 text-xs text-gray-400">
            {qualityEvents.length} {t("recentEvents")}
          </span>
        </div>

        {qualityEvents.length === 0 ? (
          <div className="rounded-lg border border-white/[0.04] bg-white/[0.02] p-5 text-center">
            <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-emerald-400" />
            <p className="text-sm text-gray-300">{t("noIncidents")}</p>
            <p className="mt-1 text-xs text-gray-600">
              {t("qualityAlertInfo")}
            </p>
          </div>
        ) : (
          <div className="max-h-[360px] space-y-2 overflow-y-auto pr-1">
            {qualityEvents.map((event) => {
              const isRecovery = event.type === "recovery";
              const isCritical = event.toStatus === "critical";

              return (
                <div
                  key={event.id}
                  className="flex flex-col gap-3 rounded-lg border border-white/[0.05] bg-white/[0.02] p-3 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="flex min-w-0 gap-3">
                    <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      isRecovery
                        ? "bg-emerald-500/10"
                        : isCritical
                          ? "bg-red-500/10"
                          : "bg-amber-500/10"
                    }`}>
                      {isRecovery ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <AlertTriangle className={`h-4 w-4 ${isCritical ? "text-red-400" : "text-amber-400"}`} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-xs font-semibold text-white">
                          {event.destinationName || event.platform || "Destination"}
                        </p>
                        <span className={`rounded px-1.5 py-0.5 text-[9px] font-semibold ${
                          isRecovery
                            ? "bg-emerald-500/10 text-emerald-400"
                            : isCritical
                              ? "bg-red-500/10 text-red-400"
                              : "bg-amber-500/10 text-amber-400"
                        }`}>
                          {isRecovery ? t("recovered") : event.toStatus?.toUpperCase() || t("qualityAlert")}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-gray-400">{event.message}</p>
                      <p className="mt-1 text-[10px] text-gray-600">
                        {event.platform?.toUpperCase() || "PLATFORM"} · {event.fromStatus || "unknown"} → {event.toStatus}
                      </p>
                    </div>
                  </div>

                  <time className="shrink-0 text-[10px] text-gray-500">
                    {event.occurredAt
                      ? new Date(event.occurredAt).toLocaleString(language === "id" ? "id-ID" : "en-US")
                      : t("eventTimeUnavailable")}
                  </time>
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-3 border-t border-white/[0.05] pt-3 text-[10px] text-gray-600">
          Riwayat insiden tersimpan di backend dan tetap tersedia setelah restart.
          Stop OBS secara sengaja tidak menghasilkan alert gangguan kualitas.
        </p>
      </div>

      {/* ===================================================
          MAIN DASHBOARD CONTENT
      =================================================== */}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        {/* Streaming Destinations */}

        <div>
          <DestinationList />
        </div>

        {/* Activity Log */}

        <div>
          <ActivityList />
        </div>

      </div>

      {/* ===================================================
          SYSTEM INFORMATION
      =================================================== */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

        {/* Streaming Architecture */}

        <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#12151C] p-4">

          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10">

            <Radio className="h-4 w-4 text-violet-400" />

          </div>

          <div>

            <p className="text-xs font-medium text-gray-300">
              Streaming Architecture
            </p>

            <p className="mt-0.5 text-[10px] text-gray-500">
              Single input · Multi-output
            </p>

          </div>

        </div>

        {/* Network Connection */}

        <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#12151C] p-4">

          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10">

            <Wifi className="h-4 w-4 text-blue-400" />

          </div>

          <div>

            <p className="text-xs font-medium text-gray-300">
              Network Connection
            </p>

            <p className="mt-0.5 text-[10px] text-gray-500">
              Connection status monitored
            </p>

          </div>

        </div>

        {/* System Health */}

        <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#12151C] p-4">

          <div
            className={`flex h-9 w-9 items-center justify-center rounded-lg ${
              backendStatus === "online"
                ? "bg-emerald-500/10"
                : backendStatus === "offline"
                  ? "bg-red-500/10"
                  : "bg-gray-500/10"
            }`}
          >

            <ShieldCheck
              className={`h-4 w-4 ${
                backendStatus === "online"
                  ? "text-emerald-400"
                  : backendStatus === "offline"
                    ? "text-red-400"
                    : "text-gray-400"
              }`}
            />

          </div>

          <div>

            <p className="text-xs font-medium text-gray-300">
              System Health
            </p>

            <p className="mt-0.5 text-[10px] text-gray-500">
              {backendStatus === "checking"
                ? t("checkingBackend")
                : backendStatus === "online"
                  ? t("backendConnected")
                  : t("backendUnavailable")}
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

/* =========================================================
   EXPORT
   ========================================================= */

export default Dashboard;