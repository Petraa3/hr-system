import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Clock,
  Calendar,
  UserPlus,
  LogOut,
  RefreshCw,
} from "lucide-react";
import {
  getDataEmployees,
  getAttendance,
  getLeaves,
  getRecruitment,
} from "../services/api";
import { getDivisionTheme } from "./divisionConfig";
import RecruitmentRequestCard from "../components/RecruitmentRequestCard";

function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function statusBadgeClass(status = "") {
  const normalized = String(status).toLowerCase();
  if (
    normalized.includes("approved") ||
    normalized.includes("hadir") ||
    normalized.includes("present") ||
    normalized.includes("active")
  ) {
    return "bg-emerald-900/10 text-emerald-900";
  }
  if (
    normalized.includes("reject") ||
    normalized.includes("absent") ||
    normalized.includes("alpha")
  ) {
    return "bg-red-900/10 text-red-900";
  }
  if (normalized.includes("late") || normalized.includes("telat")) {
    return "bg-amber-900/10 text-amber-900";
  }
  return "neu-inset text-neutral-800";
}

export default function AppKepalaDivisi({
  divisionName = "Kitchen",
  user,
  onBackToPortal,
}) {
  const theme = useMemo(() => getDivisionTheme(divisionName), [divisionName]);

  const [activeTab, setActiveTab] = useState("tim"); // "tim" | "absensi" | "cuti" | "rekrutmen"
  const [members, setMembers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [recruitmentRequests, setRecruitmentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDivisionData() {
    try {
      setError("");
      setLoading(true);
      const [empData, attData, leaveData, recData] = await Promise.all([
        getDataEmployees({ division: divisionName }),
        getAttendance({ division: divisionName, date: todayIso() }),
        getLeaves({ division: divisionName }),
        getRecruitment({ division: divisionName }),
      ]);

      setMembers(Array.isArray(empData) ? empData : []);
      setAttendance(Array.isArray(attData) ? attData : []);
      setLeaves(Array.isArray(leaveData) ? leaveData : []);
      setRecruitmentRequests(Array.isArray(recData) ? recData : []);
    } catch (err) {
      setError(err.message || "Gagal memuat data bagian.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDivisionData();
  }, [divisionName]);

  const activeCount = members.filter((m) => m.status === "Active").length;
  const pendingLeaveCount = leaves.filter((l) => l.status === "Pending").length;
  const openRecruitmentCount = recruitmentRequests.filter(
    (r) => r.status === "Open"
  ).length;

  const lateAttendanceCount = attendance.filter((a) =>
    String(a.status || "").toLowerCase().includes("late")
  ).length;
  const onTimeAttendanceCount = Math.max(
    0,
    attendance.length - lateAttendanceCount
  );

  const navItems = [
    {
      id: "tim",
      label: "Anggota Bagian",
      icon: Users,
      badge: members.length,
    },
    {
      id: "absensi",
      label: "Absensi Hari Ini",
      icon: Clock,
      badge: attendance.length,
    },
    {
      id: "cuti",
      label: "Cuti & Izin",
      icon: Calendar,
      badge: pendingLeaveCount,
    },
    {
      id: "rekrutmen",
      label: "Pengajuan Karyawan",
      icon: UserPlus,
      badge: openRecruitmentCount,
    },
  ];

  const activeNav = navItems.find((n) => n.id === activeTab) || navItems[0];

  return (
    <div className="flex h-full w-full overflow-hidden neu-bg text-neutral-900">
      {/* Sidebar Khusus Bagian */}
      <aside className="w-64 shrink-0 p-5 flex flex-col justify-between border-r border-neutral-300/60 shadow-[8px_0_24px_rgba(166,154,142,0.28)]">
        <div className="space-y-6">
          <div className={`rounded-3xl ${theme.accentBg} text-white p-5 shadow-md`}>
            <div className="flex items-center justify-between">
              <span className="font-serif text-2xl font-extrabold tracking-tight">
                {theme.code}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-white/15">
                Kepala Bagian
              </span>
            </div>
            <p className="text-sm font-bold mt-3">{theme.title}</p>
            <p className="text-[11px] text-white/80 mt-0.5">{divisionName}</p>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? "neu-inset text-neutral-950"
                      : "text-neutral-700 hover:neu-soft"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-left">{item.label}</span>
                  </span>
                  {item.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-neutral-900 text-white text-[10px] tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-neutral-300/50">
          {user?.displayName && (
            <div className="px-3 py-1.5 text-[11px] text-neutral-600 truncate">
              Masuk sebagai{" "}
              <span className="font-semibold text-neutral-900">
                {user.displayName}
              </span>
            </div>
          )}
          {onBackToPortal && (
            <button
              type="button"
              onClick={onBackToPortal}
              className="w-full py-2.5 px-4 rounded-full neu-btn text-xs font-semibold text-red-800 flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          )}
        </div>
      </aside>

      {/* Konten Utama */}
      <main className="flex-1 h-full overflow-y-auto p-6 md:p-8 space-y-6">
        {/* Header + Tombol Segarkan */}
        <div className="rounded-[32px] neu-raised px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
              <span>Chandari Heaven</span>
              <span>•</span>
              <span>{divisionName}</span>
              <span>•</span>
              <span className="text-neutral-800">{activeNav.label}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-neutral-900 tracking-tight">
              Dashboard {theme.title}
            </h1>
          </div>

          <button
            type="button"
            onClick={loadDivisionData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full neu-btn text-xs font-semibold text-neutral-900 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Segarkan</span>
          </button>
        </div>

        {error && (
          <div className="rounded-2xl neu-inset px-4 py-3 text-xs font-semibold text-red-800">
            {error}
          </div>
        )}

        {/* Konten Menu Aktif */}
        {activeTab === "tim" && (
          <div className="space-y-6">
            {/* KPI Ringkas Bagian (Hanya di Anggota Bagian) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-[28px] neu-raised p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-neutral-600">
                    Anggota Aktif
                  </p>
                  <p className="text-3xl font-bold text-neutral-900 mt-1 tabular-nums">
                    {activeCount} / {members.length}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-2xl neu-inset flex items-center justify-center text-neutral-700">
                  <Users className="w-5 h-5" />
                </div>
              </div>

              <div className="rounded-[28px] neu-raised p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-neutral-600">
                    Hadir Hari Ini
                  </p>
                  <p className="text-3xl font-bold text-neutral-900 mt-1 tabular-nums">
                    {attendance.length}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-2xl neu-inset flex items-center justify-center text-neutral-700">
                  <Clock className="w-5 h-5" />
                </div>
              </div>

              <div className="rounded-[28px] neu-raised p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-neutral-600">
                    Cuti/Izin Pending
                  </p>
                  <p className="text-3xl font-bold text-neutral-900 mt-1 tabular-nums">
                    {pendingLeaveCount}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-2xl neu-inset flex items-center justify-center text-neutral-700">
                  <Calendar className="w-5 h-5" />
                </div>
              </div>
            </div>

            <div className="rounded-[32px] neu-raised p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-neutral-900">
                  Anggota Bagian {divisionName}
                </h2>
                <span className="px-3 py-1 rounded-full neu-inset text-[11px] font-semibold text-neutral-700 tabular-nums">
                  {members.length} orang
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-neutral-300 text-neutral-600">
                      <th className="py-3 pr-4">Nama</th>
                      <th className="py-3 pr-4">Posisi</th>
                      <th className="py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((m) => (
                      <tr key={m._id} className="border-b border-neutral-200/70">
                        <td className="py-3 pr-4 font-semibold text-neutral-900">
                          {m.name}
                        </td>
                        <td className="py-3 pr-4 text-neutral-700">
                          {m.position || "-"}
                        </td>
                        <td className="py-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-bold ${statusBadgeClass(
                              m.status || "Active"
                            )}`}
                          >
                            {m.status || "Active"}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {!loading && members.length === 0 && (
                      <tr>
                        <td colSpan={3} className="py-8 text-center text-neutral-500">
                          Belum ada anggota terdaftar di bagian {divisionName}.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "absensi" && (
          <div className="rounded-[32px] neu-raised p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-neutral-900">
                  Rekap Absensi Harian | {divisionName}
                </h2>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Tanggal operasional {todayIso()}
                </p>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-semibold tabular-nums">
                <span className="px-3 py-1 rounded-full bg-emerald-900/10 text-emerald-900">
                  Tepat Waktu: {onTimeAttendanceCount}
                </span>
                <span className="px-3 py-1 rounded-full bg-amber-900/10 text-amber-900">
                  Terlambat: {lateAttendanceCount}
                </span>
                <span className="px-3 py-1 rounded-full neu-inset text-neutral-800">
                  Total: {attendance.length}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-300 text-neutral-600">
                    <th className="py-3 pr-4">Karyawan</th>
                    <th className="py-3 pr-4">Metode</th>
                    <th className="py-3 pr-4">Jam Masuk</th>
                    <th className="py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((a) => (
                    <tr key={a._id} className="border-b border-neutral-200/70">
                      <td className="py-3 pr-4 font-semibold text-neutral-900">
                        {a.employeeName}
                      </td>
                      <td className="py-3 pr-4 text-neutral-700 capitalize">
                        {a.method || "location"}
                      </td>
                      <td className="py-3 pr-4 text-neutral-700 tabular-nums">
                        {a.checkIn || "-"}
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-bold ${statusBadgeClass(
                            a.status
                          )}`}
                        >
                          {a.status || "Hadir"}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {!loading && attendance.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-neutral-500">
                        Belum ada catatan absensi untuk bagian {divisionName} hari ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "cuti" && (
          <div className="rounded-[32px] neu-raised p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-neutral-900">
                  Daftar Cuti &amp; Izin | {divisionName}
                </h2>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Pemantauan status pengajuan tim bagian
                </p>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-semibold tabular-nums">
                <span className="px-3 py-1 rounded-full neu-inset text-neutral-800">
                  Pending: {pendingLeaveCount}
                </span>
                <span className="px-3 py-1 rounded-full neu-inset text-neutral-700">
                  Total: {leaves.length}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-300 text-neutral-600">
                    <th className="py-3 pr-4">Karyawan</th>
                    <th className="py-3 pr-4">Jenis</th>
                    <th className="py-3 pr-4">Periode</th>
                    <th className="py-3 pr-4">Durasi</th>
                    <th className="py-3 pr-4">Alasan</th>
                    <th className="py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((l) => (
                    <tr key={l._id} className="border-b border-neutral-200/70">
                      <td className="py-3 pr-4 font-semibold text-neutral-900">
                        {l.employeeName}
                      </td>
                      <td className="py-3 pr-4 text-neutral-700">{l.type}</td>
                      <td className="py-3 pr-4 text-neutral-700 tabular-nums whitespace-nowrap">
                        {l.startDate} s/d {l.endDate}
                      </td>
                      <td className="py-3 pr-4 text-neutral-700 tabular-nums whitespace-nowrap">
                        {l.durationDays || 1} hari
                      </td>
                      <td className="py-3 pr-4 text-neutral-600">
                        {l.reason || "-"}
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-bold ${statusBadgeClass(
                            l.status
                          )}`}
                        >
                          {l.status || "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {!loading && leaves.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-neutral-500">
                        Belum ada pengajuan cuti atau izin untuk bagian {divisionName}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "rekrutmen" && (
          <RecruitmentRequestCard
            divisionName={divisionName}
            requestedBy={user?.displayName || `Kepala Bagian ${divisionName}`}
            onRequestsChange={setRecruitmentRequests}
          />
        )}
      </main>
    </div>
  );
}