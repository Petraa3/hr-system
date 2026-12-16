import { useEffect, useState } from "react";
import {
  Users,
  Clock,
  DollarSign,
  Calendar,
  CreditCard,
  UserPlus,
  RefreshCw,
} from "lucide-react";
import { getSummaryEmployees } from "../services/api";

export default function Dashboard() {
  const [summary, setSummary] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadSummary() {
    try {
      setError("");
      setLoading(true);
      const data = await getSummaryEmployees();
      setSummary(data);
    } catch (err) {
      setError(err.message || "Gagal mengambil jumlah karyawan");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSummary();
  }, []);

  const activeCount = loading ? "..." : summary.activeEmployees ?? 0;
  const totalCount = loading ? "..." : summary.totalEmployees ?? 0;

  return (
    <div
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif',
      }}
      className="space-y-5"
    >
      {/* Top Pill Bar ala Referensi */}
      <div className="rounded-full bg-white/35 backdrop-blur-2xl border border-white/45 px-5 py-3 flex items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="px-2.5 py-0.5 rounded-full bg-neutral-900 text-white text-[11px] font-semibold tracking-wide">
            HRIS
          </span>
          <span className="text-xs font-medium text-neutral-800">
            Dashboard Ringkasan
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
            onClick={loadSummary}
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
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 border-b border-white/40 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-700/80">
              Overview
            </p>
            <h1 style={{ color: "#111827" }} className="text-3xl md:text-4xl font-bold tracking-tight text-neutral-950  mt-0.5">
              Dashboard
            </h1>
          </div>
          <span className="text-xs text-neutral-800/80 tabular-nums">
            {totalCount} karyawan terdaftar
          </span>
        </div>

        {/* Baris 1: 3 Kartu KPI Utama */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-3xl bg-white/45 hover:bg-white/55 backdrop-blur-xl border border-white/55 p-5 flex flex-col justify-between min-h-[136px] transition">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 font-semibold text-neutral-900">
                <Users className="w-4 h-4 text-neutral-700" />
                Karyawan Aktif
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-neutral-900/10 text-neutral-900 font-semibold text-[11px]">
                Active
              </span>
            </div>
            <div className="flex items-baseline justify-between mt-5">
              <span className="text-4xl font-bold tracking-tight text-neutral-950 tabular-nums">
                {activeCount}
              </span>
              <span className="text-xs text-neutral-700 tabular-nums">
                dari {totalCount} karyawan
              </span>
            </div>
          </div>

          <div className="rounded-3xl bg-white/45 hover:bg-white/55 backdrop-blur-xl border border-white/55 p-5 flex flex-col justify-between min-h-[136px] transition">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 font-semibold text-neutral-900">
                <Clock className="w-4 h-4 text-neutral-700" />
                Hadir Hari Ini
              </span>
              <span className="text-xs font-semibold text-neutral-700">0%</span>
            </div>
            <div className="flex items-baseline justify-between mt-5">
              <span className="text-4xl font-bold tracking-tight text-neutral-950 tabular-nums">
                0/{activeCount}
              </span>
              <span className="text-xs text-neutral-700">attendance rate</span>
            </div>
          </div>

          <div className="rounded-3xl bg-white/45 hover:bg-white/55 backdrop-blur-xl border border-white/55 p-5 flex flex-col justify-between min-h-[136px] transition">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 font-semibold text-neutral-900">
                <DollarSign className="w-4 h-4 text-neutral-700" />
                Reimbursement Disetujui
              </span>
              <span className="text-xs font-semibold text-neutral-700">0%</span>
            </div>
            <div className="flex items-baseline justify-between mt-5">
              <span className="text-4xl font-bold tracking-tight text-neutral-950 tabular-nums">
                Rp0
              </span>
              <span className="text-xs text-neutral-700">bulan ini</span>
            </div>
          </div>
        </div>

        {/* Baris 2: 4 Kartu Pending */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-3xl bg-neutral-900/65 text-white backdrop-blur-xl border border-white/25 p-5 flex flex-col justify-between min-h-[122px]">
            <span className="flex items-center gap-2 text-xs font-medium text-white/85">
              <Calendar className="w-4 h-4 text-white/80" />
              Cuti Pending
            </span>
            <div className="flex items-baseline justify-between mt-4">
              <span className="text-3xl font-bold tracking-tight tabular-nums">
                0
              </span>
              <span className="text-[11px] text-white/70">approval</span>
            </div>
          </div>

          <div className="rounded-3xl bg-neutral-900/65 text-white backdrop-blur-xl border border-white/25 p-5 flex flex-col justify-between min-h-[122px]">
            <span className="flex items-center gap-2 text-xs font-medium text-white/85">
              <CreditCard className="w-4 h-4 text-white/80" />
              Reimburse Pending
            </span>
            <div className="flex items-baseline justify-between mt-4">
              <span className="text-3xl font-bold tracking-tight tabular-nums">
                0
              </span>
              <span className="text-[11px] text-white/70">approval</span>
            </div>
          </div>

          <div className="rounded-3xl bg-neutral-900/65 text-white backdrop-blur-xl border border-white/25 p-5 flex flex-col justify-between min-h-[122px]">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 font-medium text-white/85">
                <UserPlus className="w-4 h-4 text-white/80" />
                Lowongan Aktif
              </span>
              <span className="text-[11px] text-white/70">0 pelamar</span>
            </div>
            <div className="flex items-baseline justify-between mt-4">
              <span className="text-3xl font-bold tracking-tight tabular-nums">
                0
              </span>
              <span className="text-[11px] text-white/70">posisi</span>
            </div>
          </div>

          <div className="rounded-3xl bg-white/55 text-neutral-950 backdrop-blur-xl border border-white/60 p-5 flex flex-col justify-between min-h-[122px]">
            <span className="flex items-center gap-2 text-xs font-semibold text-neutral-800">
              <Users className="w-4 h-4 text-neutral-700" />
              Total Karyawan
            </span>
            <div className="flex items-baseline justify-between mt-4">
              <span className="text-3xl font-bold tracking-tight tabular-nums">
                {totalCount}
              </span>
              <span className="text-[11px] text-neutral-700">di database</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Pill Bar */}
      <div className="rounded-full bg-neutral-900/55 backdrop-blur-2xl border border-white/25 px-5 py-3 flex items-center justify-between text-white text-xs">
        <span className="font-medium">
          Karyawan Aktif: <strong className="tabular-nums">{activeCount}</strong>{" "}
          / <span className="tabular-nums">{totalCount}</span>
        </span>
        <span className="text-white/75">MongoDB Connected</span>
      </div>
    </div>
  );
}