import { useEffect, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { api } from "../services/api";
import {
  Layers3,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  XCircle,
  Info,
  Send,
  History,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
// =====================================
// TRANSLATION HELPER
// =====================================
const tx = (language, en, id) => language === "id" ? id : en;

// =====================================
// ADMIN WHATSAPP CONFIGURATION
// =====================================

const ADMIN_WHATSAPP_NUMBER = "818478463";
// =====================================
// DATA NORMALIZER
// =====================================

function getResponseData(response) {
  return response?.data ?? response;
}

function normalizeRequest(request) {
  return {
    id: request.id || request._id || Date.now(),
    currentLimit:
      Number(request.currentLimit ?? request.current_limit ?? 2),
    requestedLimit:
      Number(request.requestedLimit ?? request.requested_limit ?? 0),
    reason: request.reason || "",
    status: String(request.status || "pending").toLowerCase(),
    createdAt:
      request.createdAt ||
      request.created_at ||
      new Date().toISOString(),
    adminNote:
      request.adminNote ||
      request.admin_note ||
      "",
    reviewedAt:
      request.reviewedAt ||
      request.reviewed_at ||
      null,
  };
}

// =====================================
// CHANNEL LIMIT REQUEST PAGE
// =====================================

function ChannelLimitRequest() {
  const { language } = useLanguage();
  // =====================================
  // STATE
  // =====================================

  const [currentLimit, setCurrentLimit] = useState(3);
  const [usedChannels, setUsedChannels] = useState(0);
  const [channelLimitUsage, setChannelLimitUsage] = useState(null);
  const [activeGrants, setActiveGrants] = useState([]);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [requestedLimit, setRequestedLimit] = useState(3);
  const [reason, setReason] = useState("");

  const [requests, setRequests] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [whatsappLink, setWhatsappLink] = useState("");

  // =====================================
  // REQUEST STATUS
  // =====================================

  const hasPendingRequest = requests.some(
    (request) => request.status === "pending"
  );

  const latestRequest = requests[0] || null;

  // =====================================
  // LOAD DATA
  // =====================================

  const loadData = async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      // ---------------------------------
      // LOAD CHANNEL LIMIT STATUS
      // ---------------------------------

      const statusResponse = await api.getChannelLimitStatus();
      const statusData = getResponseData(statusResponse);

      // Mendukung response yang dibungkus dalam properti data.
      const channelLimitData =
      statusData?.data ?? statusData;

      const grants = Array.isArray(channelLimitData?.activeGrants)
      ? channelLimitData.activeGrants
      : [];

      setActiveGrants(grants);

      // Channel usage comes from the same endpoint used by Destinations.
      const usageResponse = await api.getChannelLimitUsage();
      const usageData = getResponseData(usageResponse);

      if (!usageData) {
        throw new Error("Channel limit usage data is unavailable.");
      }
      const accountLimit = Number(
      usageData.effectiveLimit ??
      channelLimitData.channelLimit ??
      channelLimitData.currentLimit ??
      channelLimitData.current_limit ??
      channelLimitData.limit ??
      3
      );

      const actualUsedChannels = Number(
        usageData.channelsInUse ?? 0
      );

      setChannelLimitUsage(usageData);
      setCurrentLimit(accountLimit);
      setUsedChannels(actualUsedChannels);

      // ---------------------------------
      // LOAD REQUEST HISTORY
      // ---------------------------------

      const historyResponse = await api.getMyChannelLimitRequests();

      const historyData = getResponseData(historyResponse);

      let requestList = [];

      if (Array.isArray(historyData)) {
        requestList = historyData;
      } else if (Array.isArray(historyData.requests)) {
        requestList = historyData.requests;
      } else if (Array.isArray(historyData.data)) {
        requestList = historyData.data;
      }

      const normalizedRequests = requestList
        .map(normalizeRequest)
        .sort(
          (a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );

      setRequests(normalizedRequests);

      // ---------------------------------
      // UPDATE REQUESTED LIMIT
      // ---------------------------------

      const pendingRequest = normalizedRequests.find(
        (request) => request.status === "pending"
      );

      if (pendingRequest) {
        setRequestedLimit(
          pendingRequest.requestedLimit
        );

        setReason(pendingRequest.reason);
      } else {
        setRequestedLimit(accountLimit + 1);
        setReason("");
      }
    } catch (error) {
      console.error(
        "Channel Limit Request Load Error:",
        error
      );

      setErrorMessage(
        error.message ||
          tx(language, "Failed to load channel limit information.", "Gagal memuat informasi batas kanal.")
      );
    } finally {
      setIsLoading(false);
    }
  };

  // =====================================
  // INITIAL LOAD
  // =====================================

  useEffect(() => {
  loadData();

  const timer = setInterval(() => {
    setCurrentTime(Date.now());
  }, 60000);

  return () => clearInterval(timer);
}, []);

  
const handleSubmit = async (event) => {
  event.preventDefault();

  setErrorMessage("");
  setSuccessMessage("");
  setSubmitted(false);
  setWhatsappLink("");

  // ---------------------------------
  // VALIDATION
  // ---------------------------------

  if (requestedLimit <= currentLimit) {
    setErrorMessage(
      `Requested limit must be greater than your current limit (${currentLimit}).`
    );
    return;
  }

  if (!reason.trim()) {
    setErrorMessage("Please provide a reason for your request.");
    return;
  }

  if (reason.trim().length < 10) {
    setErrorMessage(
      "Please provide a more detailed reason (minimum 10 characters)."
    );
    return;
  }

  if (hasPendingRequest) {
    setErrorMessage("You already have a pending request.");
    return;
  }

  // ---------------------------------
  // SUBMIT TO BACKEND
  // ---------------------------------

  setIsSubmitting(true);

  try {
    const response = await api.createChannelLimitRequest({
      requestedLimit: Number(requestedLimit),
      reason: reason.trim(),
    });

    // ---------------------------------
    // SUBMISSION SUCCESS
    // ---------------------------------

    setSubmitted(true);
    setSuccessMessage(
      response?.message ||
        "Your request has been submitted successfully."
    );

    // ---------------------------------
    // GENERATE WHATSAPP LINK
    // ---------------------------------

    const whatsappMessage = [
      "MULTISTREAMS - CHANNEL LIMIT REQUEST",
      "",
      `Current Limit: ${currentLimit} Channels`,
      `Requested Limit: ${Number(requestedLimit)} Channels`,
      "",
      "Reason:",
      reason.trim(),
      "",
      "Status: Pending Approval",
      "Please review this request in the MultiStreams Admin Dashboard.",
    ].join("\n");

    let whatsappNumber = String(
      ADMIN_WHATSAPP_NUMBER || ""
    ).replace(/\D/g, "");

    if (whatsappNumber.startsWith("0")) {
      whatsappNumber = "62" + whatsappNumber.slice(1);
    } else if (whatsappNumber.startsWith("8")) {
      whatsappNumber = "62" + whatsappNumber;
    } else if (whatsappNumber.startsWith("620")) {
      whatsappNumber = "62" + whatsappNumber.slice(3);
    }

    if (whatsappNumber) {
      const whatsappUrl =
        `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
          whatsappMessage
        )}`;

      setWhatsappLink(whatsappUrl);
    } else {
      setWhatsappLink("");
      console.warn(
        "Admin WhatsApp number is not configured."
      );
    }

    // ---------------------------------
    // RESET FORM & RELOAD DATA
    // ---------------------------------

    setReason("");
    await loadData();

  } catch (error) {
    console.error(
      "Submit Channel Limit Request Error:",
      error
    );

    setErrorMessage(
      error.message || tx(language, "Failed to submit your request.", "Gagal mengirim pengajuan.")
    );

  } finally {
    setIsSubmitting(false);
  }
};


  // =====================================
  // STATUS CONFIGURATION
  // =====================================

  const getStatus = (status) => {
    switch (status) {
      case "approved":
        return {
          label: tx(language, "Approved", "Disetujui"),
          icon: CheckCircle2,
          className:
            "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
        };

      case "rejected":
        return {
          label: tx(language, "Rejected", "Ditolak"),
          icon: XCircle,
          className:
            "border-red-500/20 bg-red-500/10 text-red-400",
        };

      default:
        return {
          label: tx(language, "Pending Review", "Menunggu Tinjauan"),
          icon: Clock3,
          className:
            "border-amber-500/20 bg-amber-500/10 text-amber-400",
        };
    }
  };

  // =====================================
  // FORMAT DATE
  // =====================================

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString(language === "id" ? "id-ID" : "en-US", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // =====================================
  // PAGE
  // =====================================

  return (
    <div className="space-y-6">

      {/* =====================================
          PAGE HEADER
      ===================================== */}

      <div>
        <div className="flex items-center gap-2">
          <Layers3 className="h-5 w-5 text-violet-400" />

          <h2 className="text-xl font-semibold text-white">
            {tx(language, "Channel Limit Request", "Permintaan Batas Kanal")}
          </h2>
        </div>

        <p className="mt-2 max-w-2xl text-sm text-gray-400">
          {tx(language, "Request additional streaming channels to expand your simultaneous streaming capacity.", "Ajukan penambahan kanal streaming untuk meningkatkan kapasitas siaran secara bersamaan.")}
        </p>
      </div>

      {/* =====================================
          LOADING
      ===================================== */}

      {isLoading && (
        <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#11141B] p-4">
          <RefreshCw className="h-5 w-5 animate-spin text-violet-400" />

          <p className="text-sm text-gray-400">
            {tx(language, "Loading channel limit information...", "Memuat informasi batas kanal...")}
          </p>
        </div>
      )}

      {/* =====================================
          ERROR MESSAGE
      ===================================== */}

      {errorMessage && (
        <div className="flex gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.05] p-4">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />

          <div className="flex-1">
            <p className="text-sm font-medium text-red-400">
              {tx(language, "Something went wrong", "Terjadi kesalahan")}
            </p>

            <p className="mt-1 text-sm text-gray-400">
              {errorMessage}
            </p>
          </div>

          <button
            type="button"
            onClick={loadData}
            className="flex items-center gap-2 rounded-lg border border-white/[0.08] px-3 py-2 text-xs text-gray-300 transition hover:bg-white/[0.05]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {tx(language, "Retry", "Coba Lagi")}
          </button>
        </div>
      )}

      {/* =====================================
          LIMIT OVERVIEW
      ===================================== */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

        {/* CURRENT LIMIT */}

        <div className="rounded-2xl border border-white/[0.06] bg-[#11141B] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">
              {tx(language, "Current Channel Limit", "Batas Kanal Saat Ini")}
            </p>

            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10">
              <Layers3 className="h-4 w-4 text-violet-400" />
            </div>
          </div>

          <div className="mt-4 flex items-end gap-2">
            <h3 className="text-3xl font-bold text-white">
              {currentLimit}
            </h3>

            <span className="mb-1 text-sm text-gray-500">
              {tx(language, "channels", "kanal")}
            </span>
          </div>

          <p className="mt-2 text-xs text-gray-500">
            {tx(language, "Maximum simultaneous destinations", "Jumlah maksimum tujuan streaming secara bersamaan")}
          </p>
        </div>

        {/* USED CHANNELS */}

        <div className="rounded-2xl border border-white/[0.06] bg-[#11141B] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">
              {tx(language, "Channels in Use", "Kanal yang Digunakan")}
            </p>

            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10">
              <ArrowUpRight className="h-4 w-4 text-blue-400" />
            </div>
          </div>

          <div className="mt-4 flex items-end gap-2">
            <h3 className="text-3xl font-bold text-white">
              {usedChannels}
            </h3>

            <span className="mb-1 text-sm text-gray-500">
              / {channelLimitUsage?.unlimited ? "∞" : currentLimit}
            </span>
          </div>

          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500 transition-all"
              style={{
                width: `${
                  channelLimitUsage?.unlimited
                    ? 0
                    : Math.min(
                        (usedChannels / Math.max(currentLimit, 1)) * 100,
                        100
                      )
                }%`,
              }}
            />
          </div>

          <p className="mt-2 text-xs text-gray-500">
            {channelLimitUsage?.unlimited
              ? tx(language, "Unlimited channel capacity is available.", "Kapasitas kanal tidak terbatas tersedia.")
              : usedChannels >= currentLimit
              ? tx(language, "All available channels are currently used.", "Semua kanal yang tersedia sedang digunakan.")
              : `${currentLimit - usedChannels} ${tx(language, "channel(s) available.", "kanal tersedia.")}`}
          </p>

          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-gray-500">{tx(language, "Remaining Channels", "Sisa Kanal")}</span>
            <span className={`font-medium ${
              channelLimitUsage?.unlimited
                ? "text-emerald-400"
                : usedChannels >= currentLimit
                ? "text-amber-400"
                : "text-emerald-400"
            }`}>
              {channelLimitUsage?.unlimited
                ? tx(language, "Unlimited", "Tidak Terbatas")
                : Math.max(currentLimit - usedChannels, 0)}
            </span>
          </div>

          {channelLimitUsage?.unlimited && (
            <p className="mt-2 text-xs text-emerald-400">
              {tx(language, "Unlimited channel capacity", "Kapasitas kanal tidak terbatas")}
            </p>
          )}
        </div>

        {/* REQUEST STATUS */}

        <div className="rounded-2xl border border-white/[0.06] bg-[#11141B] p-5 sm:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">
              {tx(language, "Request Status", "Status Pengajuan")}
            </p>

            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10">
              <Clock3 className="h-4 w-4 text-amber-400" />
            </div>
          </div>

          <div className="mt-4">
            <h3 className="text-2xl font-bold capitalize text-white">
              {hasPendingRequest
                ? tx(language, "Pending", "Menunggu")
                : latestRequest
                ? getStatus(latestRequest.status).label
                : tx(language, "No Request", "Belum Ada Pengajuan")}
            </h3>
          </div>

          <p className="mt-2 text-xs text-gray-500">
            {hasPendingRequest
              ? tx(language, "Your request is awaiting administrator review.", "Pengajuan Anda sedang menunggu peninjauan administrator.")
              : latestRequest
              ? tx(language, `Your latest request was ${latestRequest.status}.`, `Pengajuan terakhir Anda berstatus ${latestRequest.status === "approved" ? "disetujui" : latestRequest.status === "rejected" ? "ditolak" : "menunggu"}.`)
              : tx(language, "You currently have no active request.", "Saat ini Anda tidak memiliki pengajuan aktif.")}
          </p>
        </div>
      </div>
             {/* =====================================
          ADDITIONAL CHANNEL ACCESS
      ===================================== */}

      <div className="rounded-2xl border border-white/[0.06] bg-[#11141B] p-5">

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-violet-400" />

            <h3 className="font-semibold text-white">
              {tx(language, "Additional Channel Access", "Akses Kanal Tambahan")}
            </h3>
          </div>

          <span className="text-xs text-gray-500">
            {tx(language, "Your approved channel grants", "Hak akses kanal yang telah disetujui")}
          </span>
        </div>

        {activeGrants.length === 0 ? (
          <div className="mt-5 rounded-xl border border-white/[0.06] bg-[#0B0D12] p-5 text-center">

            <Clock3 className="mx-auto h-7 w-7 text-gray-500" />

            <p className="mt-3 text-sm font-medium text-gray-300">
              {tx(language, "No Active Additional Channels", "Tidak Ada Kanal Tambahan Aktif")}
            </p>

            <p className="mt-1 text-xs text-gray-500">
              {tx(language, "Approved additional channel access will appear here.", "Akses kanal tambahan yang disetujui akan ditampilkan di sini.")}
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-4">

            {activeGrants.map((grant) => {
              const expirationTime = grant.expiresAt
                ? new Date(grant.expiresAt).getTime()
                : null;

              const remainingMs =
                expirationTime !== null
                  ? expirationTime - currentTime
                  : null;

              const remainingDays =
                remainingMs !== null
                  ? Math.max(
                      Math.ceil(
                        remainingMs / (1000 * 60 * 60 * 24)
                      ),
                      0
                    )
                  : null;

              const isUnlimited = !grant.expiresAt;

              const isExpiringSoon =
                remainingDays !== null &&
                remainingDays <= 7;

              const durationLabels = {
                "7_days": tx(language, "7 Days", "7 Hari"),
                "30_days": tx(language, "30 Days", "30 Hari"),
                "90_days": tx(language, "90 Days", "90 Hari"),
                "180_days": tx(language, "180 Days", "180 Hari"),
                "365_days": tx(language, "365 Days", "365 Hari"),
                custom: `${grant.durationDays || "Custom"} Days`,
                unlimited: tx(language, "Unlimited Duration", "Durasi Tidak Terbatas"),
              };

              const durationLabel =
                durationLabels[grant.duration] ||
                (grant.durationDays
                  ? `${grant.durationDays} Days`
                  : tx(language, "Not specified", "Tidak ditentukan"));

              return (
                <div
                  key={grant.id}
                  className="rounded-xl border border-white/[0.06] bg-[#0B0D12] p-4"
                >

                  {/* GRANT HEADER */}

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                    <div>
                      <p className="text-sm font-semibold text-white">
                        +{grant.additionalChannels || 0} {tx(language, "Additional Channels", "Kanal Tambahan")}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Grant ID: {grant.id || "-"}
                      </p>
                    </div>

                    <span className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                      isExpiringSoon
                        ? "border-amber-500/20 bg-amber-500/10 text-amber-400"
                        : "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                    }`}>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {tx(language, "Active", "Aktif")}
                    </span>
                  </div>

                  {/* GRANT DETAILS */}

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                    <div>
                      <p className="text-xs text-gray-500">
                        {tx(language, "Approved Date", "Tanggal Persetujuan")}
                      </p>

                      <p className="mt-1 text-sm text-gray-300">
                        {formatDate(grant.approvedAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        {tx(language, "Grant Duration", "Durasi Hak Akses")}
                      </p>

                      <p className="mt-1 text-sm text-gray-300">
                        {durationLabel}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        {tx(language, "Expiration Date", "Tanggal Kedaluwarsa")}
                      </p>

                      <p className="mt-1 text-sm text-gray-300">
                        {isUnlimited
                          ? tx(language, "No expiration", "Tidak ada masa kedaluwarsa")
                          : formatDate(grant.expiresAt)}
                      </p>
                    </div>
                  </div>

                  {/* REMAINING TIME */}

                  <div className={`mt-4 rounded-lg border p-3 ${
                    isUnlimited
                      ? "border-emerald-500/20 bg-emerald-500/[0.05]"
                      : isExpiringSoon
                      ? "border-amber-500/20 bg-amber-500/[0.05]"
                      : "border-white/[0.06] bg-white/[0.02]"
                  }`}>

                    <div className="flex items-center gap-2">

                      {isExpiringSoon && !isUnlimited ? (
                        <AlertCircle className="h-4 w-4 text-amber-400" />
                      ) : (
                        <Clock3 className="h-4 w-4 text-emerald-400" />
                      )}

                      <p className={`text-sm font-medium ${
                        isUnlimited
                          ? "text-emerald-400"
                          : isExpiringSoon
                          ? "text-amber-400"
                          : "text-gray-300"
                      }`}>
                        {isUnlimited
                          ? tx(language, "No expiration date", "Tidak ada tanggal kedaluwarsa")
                          : remainingDays === 0
                          ? tx(language, "Expiration is being processed", "Masa berlaku sedang diproses")
                          : remainingDays === 1
                          ? tx(language, "Expires in 1 day", "Berakhir dalam 1 hari")
                          : tx(language, `${remainingDays} days remaining`, `${remainingDays} hari tersisa`)}
                      </p>
                    </div>

                    {!isUnlimited && isExpiringSoon && (
                      <p className="mt-2 text-xs leading-5 text-gray-400">
                        {tx(
                          language,
                          "Your additional channel access is approaching its expiration date. Please submit a new request if you still need these channels.",
                          "Akses kanal tambahan Anda akan segera berakhir. Silakan ajukan permohonan baru jika Anda masih membutuhkan kanal tersebut."
                        )}
                      </p>
                    )}

                    {isUnlimited && (
                      <p className="mt-2 text-xs text-gray-500">
                        {tx(language, "This grant does not have an expiration date.", "Hak akses ini tidak memiliki tanggal kedaluwarsa.")}
                      </p>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>         
      {/* =====================================
          INFORMATION
      ===================================== */}

      <div className="flex gap-3 rounded-xl border border-blue-500/20 bg-blue-500/[0.05] p-4">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" />

        <div>
          <h3 className="text-sm font-medium text-blue-300">
            {tx(language, "How channel limit requests work", "Cara Kerja Pengajuan Batas Kanal")}
          </h3>

          <p className="mt-1 text-sm leading-6 text-gray-400">
            {tx(language, "Submit your request with the desired channel limit and explain why you need additional capacity. Your request will be reviewed by the administrator. Your channel limit will remain unchanged until the request is approved.", "Kirim pengajuan dengan jumlah kanal yang diinginkan dan jelaskan alasan Anda membutuhkan kapasitas tambahan. Pengajuan akan ditinjau oleh administrator. Batas kanal Anda tidak akan berubah sebelum pengajuan disetujui.")}
          </p>
        </div>
      </div>

      {/* =====================================
          REQUEST FORM
      ===================================== */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_360px]">

        {/* FORM */}

        <div className="rounded-2xl border border-white/[0.06] bg-[#11141B]">

          <div className="border-b border-white/[0.06] p-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-violet-400" />

              <h3 className="font-semibold text-white">
                {tx(language, "Request Additional Channels", "Ajukan Penambahan Kanal")}
              </h3>
            </div>

            <p className="mt-1 text-sm text-gray-500">
              {tx(language, "Fill in the details below to submit your request.", "Lengkapi informasi berikut untuk mengirim pengajuan.")}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5 p-5"
          >

            {/* CURRENT LIMIT */}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                {tx(language, "Current Channel Limit", "Batas Kanal Saat Ini")}
              </label>

              <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0B0D12] px-4 py-3">
                <span className="text-sm text-gray-400">
                  {tx(language, "Current account limit", "Batas kanal akun saat ini")}
                </span>

                <span className="font-semibold text-white">
                  {currentLimit} {tx(language, "Channels", "Kanal")}
                </span>
              </div>
            </div>

            {/* REQUESTED LIMIT */}

            <div>
              <label
                htmlFor="requestedLimit"
                className="mb-2 block text-sm font-medium text-gray-300"
              >
                {tx(language, "Requested Channel Limit", "Jumlah Kanal yang Diminta")}
              </label>

              <input
                id="requestedLimit"
                type="number"
                min={currentLimit + 1}
                max={100}
                value={requestedLimit}
                onChange={(event) =>
                  setRequestedLimit(
                    Number(event.target.value)
                  )
                }
                required
                disabled={hasPendingRequest || isSubmitting}
                className="
                  w-full rounded-xl border border-white/[0.08]
                  bg-[#0B0D12] px-4 py-3
                  text-white outline-none transition
                  focus:border-violet-500/50
                  focus:ring-2 focus:ring-violet-500/10
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              />

              <p className="mt-2 text-xs text-gray-500">
                {tx(language, "Enter the total number of channels you want. Minimum:", "Masukkan jumlah total kanal yang Anda inginkan. Minimum:")} {currentLimit + 1}.
              </p>
            </div>

            {/* REASON */}

            <div>
              <label
                htmlFor="requestReason"
                className="mb-2 block text-sm font-medium text-gray-300"
              >
                {tx(language, "Reason for Request", "Alasan Pengajuan")}
              </label>

              <textarea
                id="requestReason"
                rows={5}
                value={reason}
                onChange={(event) =>
                  setReason(event.target.value)
                }
                placeholder={tx(language, "Explain why you need additional streaming channels...", "Jelaskan alasan Anda membutuhkan kanal streaming tambahan...")}
                required
                disabled={hasPendingRequest || isSubmitting}
                maxLength={1000}
                className="
                  w-full resize-none rounded-xl
                  border border-white/[0.08]
                  bg-[#0B0D12] px-4 py-3
                  text-sm text-white outline-none
                  placeholder:text-gray-600
                  focus:border-violet-500/50
                  focus:ring-2 focus:ring-violet-500/10
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              />

              <div className="mt-2 flex justify-end">
                <span className="text-xs text-gray-600">
                  {reason.length}/1000
                </span>
              </div>
            </div>

            {/* SUCCESS MESSAGE */}

            {submitted && successMessage && (
              <div className="flex gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.05] p-4">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />

                <div>
                  <p className="text-sm font-medium text-emerald-400">
                    {tx(language, "Request submitted successfully", "Pengajuan berhasil dikirim")}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {successMessage}
                  </p>

                  {whatsappLink && (
                    <a
                      href={whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="
                        mt-3 inline-flex items-center justify-center
                        gap-2 rounded-lg bg-emerald-600
                        px-4 py-2 text-sm font-medium text-white
                        transition hover:bg-emerald-500
                      "
                    >
                      <Send className="h-4 w-4" />
                      {tx(language, "Send to WhatsApp Admin", "Kirim ke WhatsApp Admin")}
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* ERROR MESSAGE */}

            {errorMessage && (
              <div className="flex gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.05] p-4">
                <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />

                <div>
                  <p className="text-sm font-medium text-red-400">
                    {tx(language, "Request failed", "Pengajuan gagal")}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {errorMessage}
                  </p>
                </div>
              </div>
            )}

            {/* PENDING MESSAGE */}

            {hasPendingRequest && (
              <div className="flex gap-3 rounded-xl border border-amber-500/20 bg-amber-500/[0.05] p-4">
                <Clock3 className="h-5 w-5 shrink-0 text-amber-400" />

                <div>
                  <p className="text-sm font-medium text-amber-400">
                    {tx(language, "Request under review", "Pengajuan sedang ditinjau")}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-gray-400">
                    You already have a pending request.
                    Please wait for the administrator's
                    decision before submitting another request.
                  </p>
                </div>
              </div>
            )}

            {/* SUBMIT */}

            <button
              type="submit"
              disabled={
                isLoading ||
                isSubmitting ||
                hasPendingRequest ||
                requestedLimit <= currentLimit ||
                !reason.trim()
              }
              className="
                flex w-full items-center justify-center
                gap-2 rounded-xl
                bg-gradient-to-r from-violet-600 to-blue-600
                px-4 py-3
                text-sm font-semibold text-white
                shadow-lg shadow-violet-500/10
                transition hover:brightness-110
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  {tx(language, "Submitting Request...", "Mengirim Pengajuan...")}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />

                  {hasPendingRequest
                    ? tx(language, "Request Pending", "Pengajuan Menunggu")
                    : tx(language, "Submit Request", "Kirim Pengajuan")}
                </>
              )}
            </button>

          </form>
        </div>

        {/* REQUEST GUIDELINES */}

        <div className="space-y-4">

          <div className="rounded-2xl border border-white/[0.06] bg-[#11141B] p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />

              <h3 className="font-semibold text-white">
                {tx(language, "Request Guidelines", "Panduan Pengajuan")}
              </h3>
            </div>

            <div className="mt-4 space-y-4">

              <div className="flex gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-xs font-semibold text-violet-400">
                  1
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-300">
                    {tx(language, "Specify your needs", "Tentukan kebutuhan Anda")}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    {tx(language, "Request the number of channels you actually need.", "Ajukan jumlah kanal sesuai kebutuhan Anda.")}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-xs font-semibold text-violet-400">
                  2
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-300">
                    {tx(language, "Provide a clear reason", "Berikan alasan yang jelas")}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    {tx(language, "Explain your streaming use case and why additional channels are needed.", "Jelaskan kebutuhan streaming Anda dan alasan kanal tambahan diperlukan.")}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-xs font-semibold text-violet-400">
                  3
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-300">
                    {tx(language, "Wait for approval", "Tunggu Persetujuan")}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    {tx(language, "Your request will be reviewed by the administrator.", "Pengajuan Anda akan ditinjau oleh administrator.")}
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* PROCESS */}

          <div className="rounded-2xl border border-white/[0.06] bg-[#11141B] p-5">
            <h3 className="font-semibold text-white">
              {tx(language, "Approval Process", "Proses Persetujuan")}
            </h3>

            <div className="mt-4 space-y-3">

              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/10">
                  <Send className="h-4 w-4 text-violet-400" />
                </div>

                <div>
                  <p className="text-sm text-gray-300">
                    {tx(language, "Request Submitted", "Pengajuan Dikirim")}
                  </p>

                  <p className="text-xs text-gray-500">
                    {tx(language, "Your request is received", "Pengajuan Anda telah diterima")}
                  </p>
                </div>
              </div>

              <div className="ml-4 h-5 border-l border-dashed border-white/10" />

              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/10">
                  <Clock3 className="h-4 w-4 text-amber-400" />
                </div>

                <div>
                  <p className="text-sm text-gray-300">
                    {tx(language, "Administrator Review", "Peninjauan Administrator")}
                  </p>

                  <p className="text-xs text-gray-500">
                    {tx(language, "Pending approval", "Menunggu persetujuan")}
                  </p>
                </div>
              </div>

              <div className="ml-4 h-5 border-l border-dashed border-white/10" />

              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/10">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                </div>

                <div>
                  <p className="text-sm text-gray-300">
                    {tx(language, "Limit Updated", "Batas Diperbarui")}
                  </p>

                  <p className="text-xs text-gray-500">
                    {tx(language, "Only after approval", "Setelah disetujui")}
                  </p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* =====================================
          REQUEST HISTORY
      ===================================== */}

      <div className="rounded-2xl border border-white/[0.06] bg-[#11141B]">

        <div className="flex items-center justify-between border-b border-white/[0.06] p-5">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-gray-400" />

            <h3 className="font-semibold text-white">
              {tx(language, "Request History", "Riwayat Pengajuan")}
            </h3>
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={isLoading}
            className="flex items-center gap-2 rounded-lg border border-white/[0.08] px-3 py-2 text-xs text-gray-400 transition hover:bg-white/[0.05] hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                isLoading ? "animate-spin" : ""
              }`}
            />

            Refresh
          </button>
        </div>

        {isLoading ? (
          <div className="px-5 py-12 text-center">
            <RefreshCw className="mx-auto h-6 w-6 animate-spin text-violet-400" />

            <p className="mt-3 text-sm text-gray-500">
              {tx(language, "Loading request history...", "Memuat riwayat pengajuan...")}
            </p>
          </div>
        ) : requests.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.03]">
              <History className="h-5 w-5 text-gray-500" />
            </div>

            <h4 className="mt-4 text-sm font-medium text-gray-300">
              {tx(language, "No request history", "Belum Ada Riwayat Pengajuan")}
            </h4>

            <p className="mt-1 text-sm text-gray-500">
              {tx(language, "Your submitted channel limit requests will appear here.", "Pengajuan penambahan batas kanal yang Anda kirim akan muncul di sini.")}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {requests.map((request) => {
              const status = getStatus(request.status);
              const StatusIcon = status.icon;

              return (
                <div
                  key={request.id}
                  className="p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-medium text-white">
                          {request.currentLimit} →{" "}
                          {request.requestedLimit} {tx(language, "Channels", "Kanal")}
                        </h4>

                        <span
                          className={`
                            inline-flex items-center gap-1.5
                            rounded-full border px-2.5 py-1
                            text-xs font-medium
                            ${status.className}
                          `}
                        >
                          <StatusIcon className="h-3.5 w-3.5" />

                          {status.label}
                        </span>
                      </div>

                      <p className="mt-2 text-sm leading-6 text-gray-400">
                        {request.reason}
                      </p>

                      <p className="mt-3 text-xs text-gray-500">
                        {tx(language, "Submitted", "Dikirim")} {formatDate(request.createdAt)}
                      </p>

                      {request.adminNote && (
                        <div className="mt-3 rounded-lg border border-white/[0.06] bg-[#0B0D12] p-3">
                          <p className="text-xs font-medium text-gray-300">
                            {tx(language, "Administrator Note", "Catatan Administrator")}
                          </p>

                          <p className="mt-1 text-sm text-gray-400">
                            {request.adminNote}
                          </p>
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

    </div>
  );
}

export default ChannelLimitRequest;