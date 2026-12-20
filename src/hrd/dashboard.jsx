import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserCheck,
  Wallet,
  ClipboardList,
  ArrowUpRight,
  RefreshCw,
  TrendingUp,
  Layers,
} from "lucide-react";
import { getDashboardSummary } from "../services/api";

const EMPTY_SUMMARY = {
  totalEmployees: 0,
  activeEmployees: 0,
  inactiveEmployees: 0,
  monthlySalaryTotal: 0,
  byDivision: [
    { division: "Kitchen", count: 0, activeCount: 0, salarySum: 0 },
    { division: "Service/Floor", count: 0, activeCount: 0, salarySum: 0 },
    { division: "Facilities & Ambience", count: 0, activeCount: 0, salarySum: 0 },
    { division: "Inventory/Admin", count: 0, activeCount: 0, salarySum: 0 },
  ],
  counts: {
    pendingLeave: 0,
    openRecruitment: 0,
  },
};

function formatRupiah(value) {
  return `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
}

export default function Dashboard({ onNavigate }) {
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadSummary() {
    try {
      setError("");
      setLoading(true);
      const data = await getDashboardSummary();
      setSummary({
        ...EMPTY_SUMMARY,
        ...data,
        byDivision:
          Array.isArray(data?.byDivision) && data.byDivision.length > 0
            ? data.byDivision
            : EMPTY_SUMMARY.byDivision,
        counts: {
          ...EMPTY_SUMMARY.counts,
          ...(data?.counts || {}),
        },
      });
    } catch (err) {
      setError(err.message || "Gagal memuat ringkasan dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSummary();
  }, []);

  const maxHeadcount = useMemo(() => {
    const values = summary.byDivision.map((d) => Number(d.activeCount || 0));
    return Math.max(1, ...values);
  }, [summary.byDivision]);

  const maxSalary = useMemo(() => {
    const values = summary.byDivision.map((d) => Number(d.salarySum || 0));
    return Math.max(1, ...values);
  }, [summary.byDivision]);

  const activeRatio = useMemo(() => {
    if (!summary.totalEmployees) return 0;
    return Math.round((summary.activeEmployees / summary.totalEmployees) * 100);
  }, [summary.activeEmployees, summary.totalEmployees]);

  const avgSalary = useMemo(() => {
    if (!summary.activeEmployees) return 0;
    return Math.round(summary.monthlySalaryTotal / summary.activeEmployees);
  }, [summary.monthlySalaryTotal, summary.activeEmployees]);

  const topDivision = useMemo(() => {
    return [...summary.byDivision].sort(
      (a, b) => Number(b.activeCount || 0) - Number(a.activeCount || 0)
    )[0];
  }, [summary.byDivision]);

  const pendingLeave = Number(summary.counts?.pendingLeave || 0);
  const openRecruitment = Number(summary.counts?.openRecruitment || 0);
  const pendingTotal = pendingLeave + openRecruitment;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-[32px] neu-raised p-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full neu-inset text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-700">
            <TrendingUp className="w-3.5 h-3.5 text-neutral-900" />
            <span>Chandari Heaven • F&amp;B Operations</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-neutral-900 pt-1">
            Dashboard HR
          </h1>
          <p className="text-xs text-neutral-600">
            Ringkasan headcount, estimasi gaji bulanan, dan porsi beban kerja
            tiap bagian dari MongoDB.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSummary}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full neu-btn text-xs font-semibold text-neutral-900 disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>{loading ? "Memuat..." : "Segarkan Data"}</span>
        </button>
      </div>

      {error && (
        <div className="rounded-3xl neu-inset p-4 text-xs font-semibold text-red-800">
          {error}
        </div>
      )}

      {/* Blok 1: 4 KPI Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-[28px] neu-raised p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-neutral-600">
            <span className="text-xs font-semibold">Total Karyawan</span>
            <span className="p-2 rounded-2xl neu-inset text-neutral-900">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-3xl font-bold text-neutral-900 tabular-nums">
              {summary.totalEmployees}
            </p>
            <p className="text-[11px] text-neutral-600 tabular-nums mt-1">
              Nonaktif: {summary.inactiveEmployees} orang
            </p>
          </div>
        </div>

        <div className="rounded-[28px] neu-raised p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-neutral-600">
            <span className="text-xs font-semibold">Karyawan Aktif</span>
            <span className="p-2 rounded-2xl neu-inset text-emerald-800">
              <UserCheck className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold text-neutral-900 tabular-nums">
                {summary.activeEmployees}
              </p>
              <span className="px-2 py-0.5 rounded-full bg-emerald-900/10 text-emerald-900 text-[10px] font-bold tabular-nums">
                {activeRatio}%
              </span>
            </div>
            <p className="text-[11px] text-emerald-800 font-medium mt-1">
              Siap penjadwalan operasional
            </p>
          </div>
        </div>

        <div className="rounded-[28px] neu-raised p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-neutral-600">
            <span className="text-xs font-semibold">Estimasi Gaji / Bulan</span>
            <span className="p-2 rounded-2xl neu-inset text-neutral-900">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-neutral-900 tabular-nums">
              {formatRupiah(summary.monthlySalaryTotal)}
            </p>
            <p className="text-[11px] text-neutral-600 tabular-nums mt-1">
              Rata-rata: {formatRupiah(avgSalary)} / aktif
            </p>
          </div>
        </div>

        <div className="rounded-[28px] neu-raised p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-neutral-600">
            <span className="text-xs font-semibold">Antrean Persetujuan</span>
            <span className="p-2 rounded-2xl neu-inset text-neutral-900">
              <ClipboardList className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-3xl font-bold text-neutral-900 tabular-nums">
              {pendingTotal}
            </p>
            <p className="text-[11px] text-neutral-600 tabular-nums mt-1">
              Cuti: {pendingLeave} • Rekrutmen: {openRecruitment}
            </p>
          </div>
        </div>
      </div>

      {/* Blok 2 & 3: Breakdown Headcount + Distribusi Payroll */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 rounded-[32px] neu-raised p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-600">
                Breakdown Operasional
              </p>
              <h2 className="text-lg font-bold text-neutral-900">
                Karyawan Aktif per Bagian
              </h2>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate("data_karyawan")}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full neu-btn text-xs font-semibold text-neutral-900 cursor-pointer"
              >
                <span>Kelola Data</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="space-y-3.5">
            {summary.byDivision.map((item) => {
              const activeCount = Number(item.activeCount || 0);
              const totalCount = Number(item.count || 0);
              const widthPct = Math.round((activeCount / maxHeadcount) * 100);
              const sharePct =
                summary.activeEmployees > 0
                  ? Math.round((activeCount / summary.activeEmployees) * 100)
                  : 0;

              return (
                <div
                  key={item.division}
                  className="rounded-2xl neu-soft p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-neutral-900">
                        {item.division}
                      </span>
                      <span className="px-2 py-0.5 rounded-full neu-inset text-[10px] font-semibold text-neutral-700 tabular-nums">
                        {sharePct}% porsi
                      </span>
                    </div>
                    <span className="font-semibold text-neutral-700 tabular-nums">
                      {activeCount} aktif / {totalCount} total •{" "}
                      {formatRupiah(item.salarySum)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full neu-inset overflow-hidden">
                    <div
                      className="h-full rounded-full bg-neutral-900 transition-all duration-300"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Kolom Kanan: Distribusi Payroll & Insight Bagian */}
        <div className="rounded-[32px] neu-raised p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-600">
                  Cost Allocation
                </p>
                <h2 className="text-lg font-bold text-neutral-900">
                  Distribusi Payroll
                </h2>
              </div>
              <span className="p-2 rounded-2xl neu-inset text-neutral-900">
                <Layers className="w-4 h-4" />
              </span>
            </div>

            <div className="space-y-3">
              {summary.byDivision.map((item) => {
                const salarySum = Number(item.salarySum || 0);
                const activeCount = Number(item.activeCount || 0);
                const barPct = Math.round((salarySum / maxSalary) * 100);
                const payrollShare =
                  summary.monthlySalaryTotal > 0
                    ? Math.round((salarySum / summary.monthlySalaryTotal) * 100)
                    : 0;
                const divAvg =
                  activeCount > 0 ? Math.round(salarySum / activeCount) : 0;

                return (
                  <div
                    key={item.division}
                    className="rounded-2xl neu-inset p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-bold text-neutral-900 truncate">
                        {item.division}
                      </span>
                      <span className="font-bold text-neutral-900 tabular-nums shrink-0">
                        {payrollShare}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-neutral-300/70 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-neutral-800 transition-all duration-300"
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-neutral-600 tabular-nums">
                      <span>{formatRupiah(salarySum)}</span>
                      <span>avg {formatRupiah(divAvg)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-neutral-900 text-white px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-white/70 font-semibold">
                Bagian Terbesar
              </p>
              <p className="text-sm font-bold truncate">
                {topDivision?.division || "-"}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-bold tabular-nums shrink-0">
              {Number(topDivision?.activeCount || 0)} aktif
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}