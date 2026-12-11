import { useCallback, useEffect, useMemo, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { api } from "../services/api";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Filter,
  Mail,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";

const tx = (language, english, indonesian) =>
  language === "id" ? indonesian : english;

/* =========================================================
   DURATION OPTIONS
   ========================================================= */

const DURATION_OPTIONS = [
  { value: "7_days", label: "7 Days" },
  { value: "30_days", label: "30 Days" },
  { value: "90_days", label: "90 Days" },
  { value: "180_days", label: "180 Days" },
  { value: "365_days", label: "365 Days" },
  { value: "custom", label: "Custom Duration" },
  { value: "unlimited", label: "Unlimited" },
];

/* =========================================================
   RESPONSE NORMALIZER
   ========================================================= */

function unwrapRequestList(response) {
  const payload = response?.data ?? response;

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.requests)) return payload.requests;
  if (Array.isArray(payload?.data)) return payload.data;

  return [];
}

/* =========================================================
   FORMAT DATE
   ========================================================= */

function formatDate(value, language = "en") {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString(language === "id" ? "id-ID" : "en-US", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/* =========================================================
   STATUS BADGE
   ========================================================= */

function StatusBadge({ status, language }) {
  const config = {
    pending: {
      label: tx(language, "Pending", "Menunggu"),
      icon: Clock3,
      classes:
        "border-amber-500/20 bg-amber-500/10 text-amber-400",
    },

    approved: {
      label: tx(language, tx(language, "Approved", "Disetujui"), "Disetujui"),
      icon: CheckCircle2,
      classes:
        "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    },

    rejected: {
      label: tx(language, tx(language, "Rejected", "Ditolak"), "Ditolak"),
      icon: XCircle,
      classes:
        "border-red-500/20 bg-red-500/10 text-red-400",
    },

    cancelled: {
      label: tx(language, "Cancelled", "Dibatalkan"),
      icon: X,
      classes:
        "border-gray-500/20 bg-gray-500/10 text-gray-400",
    },
  };

  const item =
    config[String(status || "pending").toLowerCase()] ||
    config.pending;

  const Icon = item.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${item.classes}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {item.label}
    </span>
  );
}

/* =========================================================
   ADMIN CHANNEL LIMIT REQUESTS
   ========================================================= */

export default function AdminChannelLimitRequests() {
  const { language } = useLanguage();
  /* =======================================================
     STATE
     ======================================================= */

  const [requests, setRequests] = useState([]);

  const [isLoading, setIsLoading] = useState(true);

  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [processingId, setProcessingId] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Approval
  const [approvalRequest, setApprovalRequest] = useState(null);
  const [duration, setDuration] = useState("30_days");
  const [durationDays, setDurationDays] = useState("30");

  // Rejection
  const [rejectionRequest, setRejectionRequest] = useState(null);
  const [adminNote, setAdminNote] = useState("");

  /* =======================================================
     LOAD ALL REQUESTS
     ======================================================= */

  const loadRequests = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");

    try {
      const response = await api.getAllChannelLimitRequests();

      const list = unwrapRequestList(response);

      const normalized = list
        .filter(
          (item) => item && typeof item === "object"
        )
        .map((item, index) => ({
          ...item,

          id:
            item.id ||
            item._id ||
            `request-${index}`,

          userName:
            item.userName ||
            item.name ||
            tx(language, "Unknown User", "Pengguna Tidak Dikenal"),

          userEmail:
            item.userEmail ||
            item.email ||
            "—",

          currentLimit: Number(
            item.currentLimit ??
            item.current_limit ??
            0
          ),

          requestedLimit: Number(
            item.requestedLimit ??
            item.requested_limit ??
            0
          ),

          status: String(
            item.status || "pending"
          ).toLowerCase(),

          reason:
            item.reason ||
            tx(language, "No reason provided.", "Tidak ada alasan yang diberikan."),
        }))
        .sort(
          (a, b) =>
            new Date(b.createdAt || 0) -
            new Date(a.createdAt || 0)
        );

      setRequests(normalized);
    } catch (error) {
      console.error(
        "Admin Channel Limit Requests Load Error:",
        error
      );

      setLoadError(
        error.message ||
        tx(language, "Failed to load channel limit requests.", "Gagal memuat permintaan batas channel.")
      );
    } finally {
      setIsLoading(false);
    }
  }, [language]);

  /* =======================================================
     INITIAL LOAD
     ======================================================= */

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  /* =======================================================
     FILTER REQUESTS
     ======================================================= */

  const filteredRequests = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return requests.filter((request) => {
      const matchesStatus =
        statusFilter === "all" ||
        request.status === statusFilter;

      const matchesSearch =
        !query ||
        [
          request.userName,
          request.userEmail,
          request.reason,
          request.id,
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(query)
        );

      return matchesStatus && matchesSearch;
    });
  }, [requests, searchTerm, statusFilter]);

  /* =======================================================
     REQUEST STATISTICS
     ======================================================= */

  const counts = useMemo(
    () => ({
      all: requests.length,

      pending: requests.filter(
        (item) => item.status === "pending"
      ).length,

      approved: requests.filter(
        (item) => item.status === "approved"
      ).length,

      rejected: requests.filter(
        (item) => item.status === "rejected"
      ).length,
    }),
    [requests]
  );

  /* =======================================================
     OPEN APPROVAL MODAL
     ======================================================= */

  const openApproval = (request) => {
    setActionError("");
    setApprovalRequest(request);

    setDuration("30_days");
    setDurationDays("30");
  };

  /* =======================================================
     APPROVE REQUEST
     ======================================================= */

  const handleApprove = async (event) => {
    event.preventDefault();

    if (!approvalRequest) return;

    const customDays = Number(durationDays);

    if (
      duration === "custom" &&
      (
        !Number.isInteger(customDays) ||
        customDays < 1
      )
    ) {
      setActionError(
        tx(language, "Custom duration must be a whole number of at least 1 day.", "Durasi khusus harus berupa bilangan bulat minimal 1 hari.")
      );

      return;
    }

    setProcessingId(approvalRequest.id);
    setActionError("");
    setSuccessMessage("");

    try {
      await api.approveChannelLimitRequest(
        approvalRequest.id,
        {
          duration,

          ...(duration === "custom"
            ? { durationDays: customDays }
            : {}),
        }
      );

      setApprovalRequest(null);

      setSuccessMessage(
        tx(language, `Request from ${approvalRequest.userName} approved successfully.`, `Permintaan dari ${approvalRequest.userName} berhasil disetujui.`)
      );

      await loadRequests();
    } catch (error) {
      console.error(
        "Approve Channel Limit Request Error:",
        error
      );

      setActionError(
        error.message ||
        tx(language, "Failed to approve this request.", "Gagal menyetujui permintaan ini.")
      );
    } finally {
      setProcessingId("");
    }
  };

  /* =======================================================
     OPEN REJECTION MODAL
     ======================================================= */

  const openRejection = (request) => {
    setActionError("");
    setAdminNote("");
    setRejectionRequest(request);
  };

  /* =======================================================
     REJECT REQUEST
     ======================================================= */

  const handleReject = async (event) => {
    event.preventDefault();

    if (!rejectionRequest) return;

    if (adminNote.trim().length > 1000) {
      setActionError(
        tx(language, "Admin note cannot exceed 1000 characters.", "Catatan admin tidak boleh lebih dari 1000 karakter.")
      );

      return;
    }

    setProcessingId(rejectionRequest.id);
    setActionError("");
    setSuccessMessage("");

    try {
      await api.rejectChannelLimitRequest(
        rejectionRequest.id,
        adminNote.trim()
      );

      setRejectionRequest(null);
      setAdminNote("");

      setSuccessMessage(
        tx(language, `Request from ${rejectionRequest.userName} rejected.`, `Permintaan dari ${rejectionRequest.userName} ditolak.`)
      );

      await loadRequests();
    } catch (error) {
      console.error(
        "Reject Channel Limit Request Error:",
        error
      );

      setActionError(
        error.message ||
        tx(language, "Failed to reject this request.", "Gagal menolak permintaan ini.")
      );
    } finally {
      setProcessingId("");
    }
  };

  /* =======================================================
     PAGE
     ======================================================= */

  return (
    <div className="space-y-6">

      {/* =================================================
          PAGE HEADER
      ================================================= */}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-violet-400" />

            <h2 className="text-xl font-semibold text-white">
              {tx(language, "Channel Limit Requests", "Permintaan Batas Kanal")}
            </h2>
          </div>

          <p className="mt-2 text-sm text-gray-400">
            {tx(language, "Review and manage channel limit increase", "Tinjau dan kelola permintaan penambahan batas kanal")}
            requests submitted by users.
          </p>
        </div>

        <button
          type="button"
          onClick={loadRequests}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/[0.08] px-3 py-2 text-sm text-gray-300 transition hover:bg-white/[0.05] disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${
              isLoading ? "animate-spin" : ""
            }`}
          />

          Refresh
        </button>
      </div>

      {/* =================================================
          LOAD ERROR
      ================================================= */}

      {loadError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.05] p-4 text-sm text-red-300">

          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

          <div className="flex-1">
            {loadError}
          </div>

          <button
            type="button"
            onClick={loadRequests}
            className="font-medium underline"
          >
            {tx(language, "Retry", "Coba Lagi")}
          </button>
        </div>
      )}

      {/* =================================================
          ACTION ERROR
      ================================================= */}

      {actionError &&
        !approvalRequest &&
        !rejectionRequest && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/[0.05] p-3 text-sm text-red-300">
            {actionError}
          </div>
        )}

      {/* =================================================
          SUCCESS MESSAGE
      ================================================= */}

      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.05] p-3 text-sm text-emerald-300">

          <CheckCircle2 className="h-4 w-4" />

          {successMessage}
        </div>
      )}

      {/* =================================================
          STATISTICS
      ================================================= */}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">

        {[
          {
            label: tx(language, "Total Requests", "Total Permintaan"),
            value: counts.all,
            color: "text-white",
          },
          {
            label: tx(language, "Pending Review", "Menunggu Tinjauan"),
            value: counts.pending,
            color: "text-amber-400",
          },
          {
            label: tx(language, tx(language, "Approved", "Disetujui"), "Disetujui"),
            value: counts.approved,
            color: "text-emerald-400",
          },
          {
            label: tx(language, tx(language, "Rejected", "Ditolak"), "Ditolak"),
            value: counts.rejected,
            color: "text-red-400",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-white/[0.06] bg-[#11141B] p-4"
          >
            <p className="text-xs text-gray-500">
              {item.label}
            </p>

            <p
              className={`mt-2 text-2xl font-bold ${item.color}`}
            >
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* =================================================
          SEARCH AND FILTER
      ================================================= */}

      <div className="flex flex-col gap-3 rounded-xl border border-white/[0.06] bg-[#11141B] p-4 md:flex-row">

        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />

          <input
            type="search"
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
            placeholder={tx(language, "Search by user, email, reason, or request ID...", "Cari berdasarkan pengguna, email, alasan, atau ID permintaan...")}
            className="w-full rounded-lg border border-white/[0.08] bg-[#0B0D12] py-2.5 pl-9 pr-3 text-sm text-white outline-none focus:border-violet-500/50"
          />
        </div>

        <div className="flex items-center gap-2 md:w-52">
          <Filter className="h-4 w-4 shrink-0 text-gray-500" />

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            className="w-full rounded-lg border border-white/[0.08] bg-[#0B0D12] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500/50"
          >
            <option value="all">{tx(language, "All statuses", "Semua Status")}</option>
            <option value="pending">{tx(language, "Pending", "Menunggu")}</option>
            <option value="approved">{tx(language, "Approved", "Disetujui")}</option>
            <option value="rejected">{tx(language, "Rejected", "Ditolak")}</option>
            <option value="cancelled">{tx(language, "Cancelled", "Dibatalkan")}</option>
          </select>
        </div>
      </div>

      {/* =================================================
          REQUEST LIST
      ================================================= */}

      <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#11141B]">

        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">

          <div>
            <h3 className="font-semibold text-white">
              {tx(language, "Submitted Requests", "Permintaan Masuk")}
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              {tx(language, "Showing", "Menampilkan")} {filteredRequests.length} {tx(language, "of", "dari")} {requests.length} {tx(language, "requests", "permintaan")}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="px-5 py-14 text-center">

            <RefreshCw className="mx-auto h-6 w-6 animate-spin text-violet-400" />

            <p className="mt-3 text-sm text-gray-500">
              {tx(language, "Loading requests...", "Memuat permintaan...")}
            </p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="px-5 py-14 text-center">

            <ShieldCheck className="mx-auto h-8 w-8 text-gray-600" />

            <p className="mt-3 text-sm font-medium text-gray-300">
              {tx(language, "No channel limit requests found", "Tidak ada permintaan batas channel")}
            </p>

            <p className="mt-1 text-xs text-gray-500">
              {tx(language, "Requests submitted by users will appear here.", "Permintaan yang diajukan pengguna akan muncul di sini.")}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">

            {filteredRequests.map((request) => {
              const isPending =
                request.status === "pending";

              return (
                <article
                  key={request.id}
                  className="space-y-4 p-5"
                >

                  {/* USER INFORMATION */}

                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">

                    <div className="min-w-0 flex-1">

                      <div className="flex flex-wrap items-center gap-2">

                        <h4 className="font-semibold text-white">
                          {request.userName}
                        </h4>

                        <StatusBadge status={request.status} language={language} />
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">

                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5" />

                          {request.userEmail}
                        </span>

                        <span>
                          {tx(language, "Diajukan:", "Diajukan:")}{" "}
                          {formatDate(request.createdAt, language)}
                        </span>
                      </div>
                    </div>

                    {/* CHANNEL LIMIT */}

                    <div className="rounded-lg border border-violet-500/15 bg-violet-500/[0.05] px-4 py-3 lg:min-w-48">

                      <p className="text-xs text-gray-500">
                        Requested channel limit
                      </p>

                      <p className="mt-1 text-lg font-semibold text-white">

                        {request.currentLimit}

                        <span className="text-gray-500">
                          {" "}→{" "}
                        </span>

                        <span className="text-violet-300">
                          {request.requestedLimit}
                        </span>
                      </p>

                      <p className="text-xs text-gray-500">
                        +
                        {Math.max(
                          request.requestedLimit -
                          request.currentLimit,
                          0
                        )}{" "}
                        {tx(language, "additional channels", "channel tambahan")}
                      </p>
                    </div>
                  </div>

                  {/* USER REASON */}

                  <div className="rounded-xl border border-white/[0.06] bg-[#0B0D12] p-4">

                    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                      User's reason
                    </p>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-300">
                      {request.reason}
                    </p>
                  </div>

                  {/* ADMIN NOTE */}

                  {request.adminNote && (
                    <div className="rounded-xl border border-red-500/10 bg-red-500/[0.04] p-3">

                      <p className="text-xs font-medium text-gray-400">
                        Admin note
                      </p>

                      <p className="mt-1 whitespace-pre-wrap text-sm text-gray-300">
                        {request.adminNote}
                      </p>
                    </div>
                  )}

                  {/* APPROVAL DETAILS */}

                  {request.status === "approved" && (
                    <div className="text-xs text-gray-500">

                      {tx(language, "Grant:", "Pemberian:")}{" "}
                      {request.grantDuration || "—"}

                      {request.grantDurationDays
                        ? ` (${request.grantDurationDays} ${tx(language, "days", "hari")})`
                        : ""}

                      {request.grantExpiresAt
                        ? ` · ${tx(language, "Expires:", "Kedaluwarsa:")} ${formatDate(
                            request.grantExpiresAt,
                            language
                          )}`
                        : request.grantDuration === "unlimited"
                        ? tx(language, " · No expiration", " · Tidak kedaluwarsa")
                        : ""}
                    </div>
                  )}

                  {/* ACTION BUTTONS */}

                  {isPending && (
                    <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">

                      <button
                        type="button"
                        onClick={() =>
                          openRejection(request)
                        }
                        disabled={Boolean(processingId)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/20 px-4 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
                      >
                        <XCircle className="h-4 w-4" />

                        {tx(language, "Reject Request", "Tolak Permintaan")}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          openApproval(request)
                        }
                        disabled={Boolean(processingId)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-4 w-4" />

                        {tx(language, "Approve Request", "Setujui Permintaan")}
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* =================================================
          APPROVAL MODAL
      ================================================= */}

      {approvalRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="approve-title"
            className="my-auto w-full max-w-md rounded-2xl border border-white/10 bg-[#11141B] p-5 shadow-2xl"
          >

            <div className="flex items-start justify-between gap-3">

              <div>
                <h3
                  id="approve-title"
                  className="text-lg font-semibold text-white"
                >
                  {tx(language, "Approve Channel Limit", "Setujui Batas Kanal")}
                </h3>

                <p className="mt-1 text-sm text-gray-400">
                  {tx(language, "Approve request from", "Setujui permintaan dari")}{" "}
                  {approvalRequest.userName}.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setApprovalRequest(null)}
                disabled={Boolean(processingId)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-white/5 hover:text-white"
                aria-label={tx(language, "Close", "Tutup")}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-lg bg-[#0B0D12] p-3 text-sm text-gray-300">

              {tx(language, "Channel limit:", "Batas channel:")}{" "}

              <strong className="text-white">
                {approvalRequest.currentLimit}
                {" → "}
                {approvalRequest.requestedLimit}
              </strong>
            </div>

            <form
              onSubmit={handleApprove}
              className="mt-4 space-y-4"
            >

              {/* DURATION */}

              <div>
                <label
                  htmlFor="grant-duration"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  Grant duration
                </label>

                <select
                  id="grant-duration"
                  value={duration}
                  onChange={(event) =>
                    setDuration(event.target.value)
                  }
                  className="w-full rounded-lg border border-white/[0.08] bg-[#0B0D12] px-3 py-3 text-sm text-white outline-none focus:border-violet-500/50"
                >
                  {DURATION_OPTIONS.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {tx(language, option.label, option.value === "7_days" ? "7 Hari" : option.value === "30_days" ? "30 Hari" : option.value === "90_days" ? "90 Hari" : option.value === "180_days" ? "180 Hari" : option.value === "365_days" ? "365 Hari" : option.value === "custom" ? "Durasi Khusus" : "Tanpa Batas")}
                    </option>
                  ))}
                </select>
              </div>

              {/* CUSTOM DURATION */}

              {duration === "custom" && (
                <div>
                  <label
                    htmlFor="custom-duration-days"
                    className="mb-2 block text-sm font-medium text-gray-300"
                  >
                    Custom duration (days)
                  </label>

                  <input
                    id="custom-duration-days"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={durationDays}
                    onChange={(event) =>
                      setDurationDays(event.target.value)
                    }
                    className="w-full rounded-lg border border-white/[0.08] bg-[#0B0D12] px-3 py-3 text-sm text-white outline-none focus:border-violet-500/50"
                  />
                </div>
              )}

              {actionError && (
                <p className="text-sm text-red-400">
                  {actionError}
                </p>
              )}

              {/* MODAL ACTIONS */}

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">

                <button
                  type="button"
                  onClick={() => setApprovalRequest(null)}
                  disabled={Boolean(processingId)}
                  className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-300 hover:bg-white/5 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={Boolean(processingId)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50"
                >
                  {processingId ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}

                  {processingId
                    ? tx(language, "Approving...", "Menyetujui...")
                    : tx(language, "Confirm Approval", "Konfirmasi Persetujuan")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================
          REJECTION MODAL
      ================================================= */}

      {rejectionRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-title"
            className="my-auto w-full max-w-md rounded-2xl border border-white/10 bg-[#11141B] p-5 shadow-2xl"
          >

            <div className="flex items-start justify-between gap-3">

              <div>
                <h3
                  id="reject-title"
                  className="text-lg font-semibold text-white"
                >
                  {tx(language, "Reject Channel Limit Request", "Tolak Permintaan Batas Kanal")}
                </h3>

                <p className="mt-1 text-sm text-gray-400">
                  {tx(language, "Reject request from", "Tolak permintaan dari")}{" "}
                  {rejectionRequest.userName}.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setRejectionRequest(null)}
                disabled={Boolean(processingId)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-white/5 hover:text-white"
                aria-label={tx(language, "Close", "Tutup")}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleReject}
              className="mt-4 space-y-4"
            >

              {/* ADMIN NOTE */}

              <div>
                <label
                  htmlFor="admin-rejection-note"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  Note for user{" "}
                  <span className="font-normal text-gray-500">
                    ({tx(language, "optional", "opsional")})
                  </span>
                </label>

                <textarea
                  id="admin-rejection-note"
                  rows={4}
                  maxLength={1000}
                  value={adminNote}
                  onChange={(event) =>
                    setAdminNote(event.target.value)
                  }
                  placeholder={tx(language, "Explain why this request is being rejected...", "Jelaskan alasan permintaan ini ditolak...")}
                  className="w-full resize-y rounded-lg border border-white/[0.08] bg-[#0B0D12] px-3 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-violet-500/50"
                />

                <p className="mt-1 text-right text-xs text-gray-500">
                  {adminNote.length}/1000
                </p>
              </div>

              {actionError && (
                <p className="text-sm text-red-400">
                  {actionError}
                </p>
              )}

              {/* MODAL ACTIONS */}

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">

                <button
                  type="button"
                  onClick={() => setRejectionRequest(null)}
                  disabled={Boolean(processingId)}
                  className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-300 hover:bg-white/5 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={Boolean(processingId)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-500 disabled:opacity-50"
                >
                  {processingId ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}

                  {processingId
                    ? tx(language, "Rejecting...", "Menolak...")
                    : tx(language, "Confirm Rejection", "Konfirmasi Penolakan")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}