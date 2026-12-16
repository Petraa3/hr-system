import { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  ClipboardCheck,
  Clock,
  RefreshCw,
  ArrowUpRight,
} from "lucide-react";
import { getDataEmployees } from "../services/api";

export default function KepalaDivisiDashboard({
  divisionName = "Engineering",
  onNavigate,
}) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDivisionData() {
    try {
      setError("");
      setLoading(true);
      const data = await getDataEmployees();
      const rows = Array.isArray(data) ? data : [];

      // Filter anggota berdasarkan divisi kepala divisi (jika ada kecocokan)
      const filtered = divisionName
        ? rows.filter(
            (emp) =>
              (emp.division || "").toLowerCase() ===
              divisionName.toLowerCase()
          )
        : rows;

      setMembers(filtered);
    } catch (err) {
      setError(err.message || "Gagal mengambil data anggota divisi");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDivisionData();
  }, [divisionName]);

  const totalMembers = loading ? "..." : members.length;
  const activeMembers = loading
    ? "..."
    : members.filter((m) => (m.status || "Active") === "Active").length;

  return (
    <div
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif',
      }}
      className="space-y-5"
    >
      {/* Top Pill Bar */}
      <div className="rounded-full bg-white/35 backdrop-blur-2xl border border-white/45 px-5 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="px-2.5 py-0.5 rounded-full bg-neutral-900 text-white text-[11px] font-semibold tracking-wide">
            DIVISI {divisionName.toUpperCase()}
          </span>
          <span className="text-xs font-medium text-neutral-800">
            Dashboard Kepala Divisi
          </span>
        </div>

        <div className="flex items-center gap-2">
          {error && (
            <span className="text-xs font-medium text-red-900 bg-red-500/20 border border-white/40 px-3 py-1 rounded-full">
              {error}
            </span>
          )}
          <button
            type="button"
            onClick={loadDivisionData}
            title="Muat ulang data"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/55 hover:bg-white/75 backdrop-blur-xl text-neutral-900 text-xs font-semibold border border-white/50 active:scale-[0.97] transition cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Main Frosted Glass Container */}
      <div className="rounded-[28px] bg-white/38 backdrop-blur-2xl border border-white/50 p-6 md:p-7 space-y-6 shadow-lg">
        {/* Header Editorial */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-white/40 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-700/80">
              Division Overview
            </p>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-neutral-950 mt-0.5">
              Dashboard Divisi {divisionName}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => onNavigate?.("pengajuan_karyawan")}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto px-4 py-2 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold active:scale-[0.97] transition cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Ajukan Karyawan Baru</span>
          </button>
        </div>

        {/* 4 Kartu KPI Divisi (Tanpa Informasi Gaji) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-3xl bg-white/50 hover:bg-white/60 backdrop-blur-xl border border-white/55 p-5 flex flex-col justify-between min-h-[128px] transition">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 font-semibold text-neutral-900">
                <Users className="w-4 h-4 text-neutral-700" />
                Anggota Aktif
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-950 font-semibold text-[11px]">
                Active
              </span>
            </div>
            <div className="flex items-baseline justify-between mt-4">
              <span className="text-3xl font-bold tracking-tight text-neutral-950 tabular-nums">
                {activeMembers}
              </span>
              <span className="text-xs text-neutral-700 tabular-nums">
                dari {totalMembers} anggota
              </span>
            </div>
          </div>

          <div className="rounded-3xl bg-white/50 hover:bg-white/60 backdrop-blur-xl border border-white/55 p-5 flex flex-col justify-between min-h-[128px] transition">
            <span className="flex items-center gap-2 text-xs font-semibold text-neutral-900">
              <Clock className="w-4 h-4 text-neutral-700" />
              Hadir Hari Ini
            </span>
            <div className="flex items-baseline justify-between mt-4">
              <span className="text-3xl font-bold tracking-tight text-neutral-950 tabular-nums">
                0/{activeMembers}
              </span>
              <span className="text-xs text-neutral-700">tim divisi</span>
            </div>
          </div>

          <div className="rounded-3xl bg-neutral-900/70 text-white backdrop-blur-xl border border-white/25 p-5 flex flex-col justify-between min-h-[128px]">
            <span className="flex items-center gap-2 text-xs font-medium text-white/85">
              <UserPlus className="w-4 h-4 text-white/80" />
              Pengajuan ke HR
            </span>
            <div className="flex items-baseline justify-between mt-4">
              <span className="text-3xl font-bold tracking-tight tabular-nums">
                0
              </span>
              <span className="text-[11px] text-white/75">permintaan aktif</span>
            </div>
          </div>

          <div className="rounded-3xl bg-neutral-900/70 text-white backdrop-blur-xl border border-white/25 p-5 flex flex-col justify-between min-h-[128px]">
            <span className="flex items-center gap-2 text-xs font-medium text-white/85">
              <ClipboardCheck className="w-4 h-4 text-white/80" />
              Persetujuan Tim
            </span>
            <div className="flex items-baseline justify-between mt-4">
              <span className="text-3xl font-bold tracking-tight tabular-nums">
                0
              </span>
              <span className="text-[11px] text-white/75">cuti / izin pending</span>
            </div>
          </div>
        </div>

        {/* Preview Anggota Divisi (Tanpa Kolom Gaji) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-800">
              Anggota Divisi {divisionName}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate?.("anggota_divisi")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-900 hover:underline cursor-pointer"
            >
              <span>Lihat Semua</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="rounded-3xl bg-white/45 border border-white/55 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/50 text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Nama</th>
                  <th className="py-3 px-4">Divisi</th>
                  <th className="py-3 px-4">Jabatan</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/45 text-sm">
                {loading ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="py-8 px-4 text-center text-neutral-700"
                    >
                      Memuat anggota divisi...
                    </td>
                  </tr>
                ) : members.length === 0 ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="py-8 px-4 text-center text-neutral-700"
                    >
                      Belum ada anggota terdaftar pada divisi {divisionName}.
                    </td>
                  </tr>
                ) : (
                  members.slice(0, 5).map((emp, idx) => (
                    <tr key={emp._id} className="hover:bg-white/40 transition">
                      <td className="py-3 px-4 text-neutral-600 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4 font-semibold text-neutral-950">
                        {emp.name}
                      </td>
                      <td className="py-3 px-4 text-neutral-800">
                        {emp.division}
                      </td>
                      <td className="py-3 px-4 text-neutral-800">
                        {emp.position}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                            emp.status === "Active"
                              ? "bg-emerald-500/20 text-emerald-950 border-emerald-500/35"
                              : "bg-red-500/20 text-red-950 border-red-500/35"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              emp.status === "Active"
                                ? "bg-emerald-600"
                                : "bg-red-600"
                            }`}
                          />
                          {emp.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}