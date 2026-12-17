import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, Clock3, RefreshCw, Search, ShieldCheck, Trash2, Users, Wifi, WifiOff, X } from "lucide-react";
import { api } from "../services/api";

const formatDate = (value) => {
  if (!value) return "Belum pernah online sejak monitoring aktif";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#11141C] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">{label}</p>
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-semibold text-white tabular-nums">{value}</p>
    </div>
  );
}

export default function AdminUserMonitoring() {
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState({ total: 0, online: 0, offline: 0 });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [checkedAt, setCheckedAt] = useState(null);
  const [deletingUserId, setDeletingUserId] = useState(null);
  const [notice, setNotice] = useState("");
  const [selectedDeleteUser, setSelectedDeleteUser] = useState(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");

  const loadUsers = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError("");

    try {
      const response = await api.getAdminUsers();
      const data = response?.data || {};
      setUsers(Array.isArray(data.users) ? data.users : []);
      setSummary(data.summary || { total: 0, online: 0, offline: 0 });
      setCheckedAt(data.checkedAt || new Date().toISOString());
    } catch (loadError) {
      setError(loadError.message || "Gagal memuat data pengguna.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
    const timer = window.setInterval(() => loadUsers(true), 10000);
    return () => window.clearInterval(timer);
  }, [loadUsers]);

  const openDeleteDialog = (user) => {
    if (!user?.id || String(user.role).toLowerCase() === "admin") return;
    setSelectedDeleteUser(user);
    setDeleteConfirmation("");
    setError("");
    setNotice("");
  };

  const closeDeleteDialog = () => {
    if (deletingUserId) return;
    setSelectedDeleteUser(null);
    setDeleteConfirmation("");
  };

  const confirmDeleteUser = async () => {
    const user = selectedDeleteUser;
    if (!user?.id || deleteConfirmation.trim() !== "HAPUS") return;

    setDeletingUserId(String(user.id));
    setError("");
    setNotice("");

    try {
      const response = await api.deleteAdminUser(user.id);
      setSelectedDeleteUser(null);
      setDeleteConfirmation("");
      setNotice(response?.message || `Akun ${user.email} berhasil dihapus permanen.`);
      await loadUsers(true);
    } catch (deleteError) {
      setError(deleteError.message || "Gagal menghapus akun pengguna.");
    } finally {
      setDeletingUserId(null);
    }
  };

  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return users.filter((user) => {
      const matchesSearch =
        !keyword ||
        [user.name, user.email, user.id].some((value) =>
          String(value || "").toLowerCase().includes(keyword)
        );
      const matchesFilter = filter === "all" || user.presence === filter;
      return matchesSearch && matchesFilter;
    });
  }, [users, search, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-gray-400">Administration</p>
          <h2 className="mt-1 text-2xl font-semibold text-white">User Monitoring</h2>
          <p className="mt-1 text-sm text-gray-500">
            Pantau aktivitas login pengguna dan status koneksi secara berkala.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadUsers(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-gray-200 transition hover:bg-white/5 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Users" value={summary.total} icon={Users} tone="bg-violet-500/10 text-violet-300" />
        <StatCard label="Online Now" value={summary.online} icon={Wifi} tone="bg-emerald-500/10 text-emerald-300" />
        <StatCard label="Offline" value={summary.offline} icon={WifiOff} tone="bg-gray-500/10 text-gray-300" />
      </div>

      <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#11141C]">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-semibold text-white">Daftar Pengguna</h3>
            <p className="mt-1 text-xs text-gray-500">
              Pembaruan otomatis setiap 10 detik
              {checkedAt ? ` · Terakhir diperiksa ${formatDate(checkedAt)}` : ""}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari nama, email, ID..."
                className="w-full rounded-xl border border-white/10 bg-[#0B0D12] py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-violet-500 sm:w-64"
              />
            </div>
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-xl border border-white/10 bg-[#0B0D12] px-3 py-2.5 text-sm text-gray-200 outline-none focus:border-violet-500"
            >
              <option value="all">Semua status</option>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="m-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        )}
        {notice && (
          <div className="m-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-300">
            {notice}
          </div>
        )}

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-400">Memuat data pengguna...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">Tidak ada pengguna yang cocok.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-white/[0.02] text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Pengguna</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 font-medium">Status Akun</th>
                  <th className="px-5 py-3 font-medium">Presence</th>
                  <th className="px-5 py-3 font-medium">Terakhir Aktif</th>
                  <th className="px-5 py-3 font-medium">Bergabung</th>
                  <th className="px-5 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {filteredUsers.map((user) => {
                  const online = user.presence === "online";
                  return (
                    <tr key={user.id} className="transition hover:bg-white/[0.02]">
                      <td className="px-5 py-4">
                        <p className="font-medium text-white">{user.name || "—"}</p>
                        <p className="mt-1 text-xs text-gray-500">{user.email}</p>
                      </td>
                      <td className="px-5 py-4 capitalize text-gray-300">{user.role || "user"}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs ${user.status === "active" ? "bg-emerald-500/10 text-emerald-300" : "bg-red-500/10 text-red-300"}`}>
                          {user.status || "unknown"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs ${online ? "bg-emerald-500/10 text-emerald-300" : "bg-gray-500/10 text-gray-400"}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${online ? "bg-emerald-400" : "bg-gray-500"}`} />
                          {online ? "Online" : "Offline"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-gray-400">
                        <span className="inline-flex items-center gap-2">
                          <Clock3 className="h-3.5 w-3.5 text-gray-600" />
                          {formatDate(user.lastSeenAt)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-gray-400">{formatDate(user.createdAt)}</td>
                      <td className="px-5 py-4 text-right">
                        {user.role === "admin" ? (
                          <span className="text-xs text-gray-600">Protected</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openDeleteDialog(user)}
                            disabled={deletingUserId !== null}
                            className="inline-flex items-center gap-2 rounded-lg border border-red-500/25 px-3 py-2 text-xs font-medium text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                            title={`Delete ${user.email || user.name || "user"}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {deletingUserId === String(user.id) ? "Deleting..." : "Delete"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <p className="flex items-start gap-2 text-xs leading-5 text-gray-500">
        <Activity className="mt-0.5 h-4 w-4 shrink-0" />
        Status Online ditentukan dari heartbeat sesi aktif. Pengguna akan dianggap Offline jika tidak ada heartbeat selama 75 detik.
      </p>

      {selectedDeleteUser && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDeleteDialog();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-user-title"
            aria-describedby="delete-user-description"
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#151923] shadow-2xl shadow-black/50"
          >
            <div className="flex items-start gap-4 border-b border-white/[0.07] p-5 sm:p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-500/10 text-red-400">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 id="delete-user-title" className="text-lg font-semibold text-white">
                  Hapus akun secara permanen?
                </h3>
                <p id="delete-user-description" className="mt-1 text-sm leading-6 text-gray-400">
                  Tindakan ini tidak dapat dibatalkan. Pastikan akun yang dipilih sudah benar.
                </p>
              </div>
              <button
                type="button"
                onClick={closeDeleteDialog}
                disabled={Boolean(deletingUserId)}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-white/5 hover:text-white disabled:opacity-40"
                aria-label="Tutup dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div className="rounded-xl border border-white/[0.08] bg-black/20 p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-gray-500">Akun yang akan dihapus</p>
                <p className="mt-2 break-words font-semibold text-white">
                  {selectedDeleteUser.name || "Tanpa nama"}
                </p>
                <p className="mt-1 break-all text-sm text-gray-400">
                  {selectedDeleteUser.email || "Email tidak tersedia"}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-xs text-gray-300">
                    Role: {selectedDeleteUser.role || "user"}
                  </span>
                  <span className={`rounded-full px-2.5 py-1 text-xs ${
                    selectedDeleteUser.presence === "online"
                      ? "bg-emerald-500/10 text-emerald-300"
                      : "bg-gray-500/10 text-gray-400"
                  }`}>
                    {selectedDeleteUser.presence === "online" ? "Online" : "Offline"}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/[0.06] p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                  Data yang tetap dipertahankan
                </div>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-5 text-gray-400">
                  <li>Riwayat transaksi dan invoice pembayaran.</li>
                  <li>Activity log dan catatan audit.</li>
                  <li>Riwayat grant serta permintaan channel limit.</li>
                </ul>
              </div>

              <div className="rounded-xl border border-red-500/15 bg-red-500/[0.06] p-4">
                <p className="text-sm font-medium text-red-300">Data yang akan dihapus</p>
                <p className="mt-1 text-sm leading-5 text-gray-400">
                  Akun login, sesi aktif, kredensial OAuth, OBS stream key, source, dan konfigurasi destination RTMP milik pengguna.
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="delete-user-confirmation" className="block text-sm font-medium text-gray-300">
                  Ketik <span className="font-bold text-red-300">HAPUS</span> untuk mengaktifkan penghapusan.
                </label>
                <input
                  id="delete-user-confirmation"
                  type="text"
                  autoComplete="off"
                  value={deleteConfirmation}
                  onChange={(event) => setDeleteConfirmation(event.target.value)}
                  placeholder="Ketik HAPUS"
                  disabled={Boolean(deletingUserId)}
                  className="w-full rounded-xl border border-white/10 bg-[#0B0D12] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-red-400/60 disabled:opacity-50"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-white/[0.07] bg-black/10 p-5 sm:flex-row sm:justify-end sm:p-6">
              <button
                type="button"
                onClick={closeDeleteDialog}
                disabled={Boolean(deletingUserId)}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/5 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDeleteUser}
                disabled={deleteConfirmation.trim() !== "HAPUS" || Boolean(deletingUserId)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" />
                {deletingUserId ? "Menghapus akun..." : "Hapus permanen"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
