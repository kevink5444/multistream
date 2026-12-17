import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, Clock3, RefreshCw, Search, Users, Wifi, WifiOff } from "lucide-react";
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

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-400">Memuat data pengguna...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">Tidak ada pengguna yang cocok.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-white/[0.02] text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Pengguna</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 font-medium">Status Akun</th>
                  <th className="px-5 py-3 font-medium">Presence</th>
                  <th className="px-5 py-3 font-medium">Terakhir Aktif</th>
                  <th className="px-5 py-3 font-medium">Bergabung</th>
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
    </div>
  );
}
