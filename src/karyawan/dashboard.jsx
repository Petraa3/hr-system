import { useEffect, useState } from "react";
import {
  User,
  Briefcase,
  Building2,
  Wallet,
  CheckCircle2,
  XCircle,
  Download,
  RefreshCw,
} from "lucide-react";
import { getDataEmployees } from "../services/api";

export default function KaryawanDashboard({ currentEmployeeId }) {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState("Desember 2026");

  async function loadMyData() {
    try {
      setError("");
      setLoading(true);
      const list = await getDataEmployees();
      const rows = Array.isArray(list) ? list : [];

      // Jika currentEmployeeId dikirim, cari sesuai _id; jika belum, ambil data pertama sebagai preview
      const found = currentEmployeeId
        ? rows.find((item) => item._id === currentEmployeeId)
        : rows[0];

      if (!found) {
        throw new Error("Data profil karyawan tidak ditemukan");
      }
      setEmployee(found);
    } catch (err) {
      setError(err.message || "Gagal memuat data karyawan");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMyData();
  }, [currentEmployeeId]);

  const gajiPokok = Number(employee?.salary || 0);
  const tunjangan = Math.round(gajiPokok * 0.1);
  const potongan = Math.round(gajiPokok * 0.02);
  const gajiBersih = gajiPokok + tunjangan - potongan;
  const isActive = employee?.status === "Active";

  function handlePrintSlip() {
    window.print();
  }

  return (
    <div
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif',
      }}
      className="max-w-5xl mx-auto space-y-5"
    >
      {/* Top Glass Pill Header */}
      <div className="rounded-full bg-white/35 backdrop-blur-2xl border border-white/45 px-5 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="px-2.5 py-0.5 rounded-full bg-neutral-900 text-white text-[11px] font-semibold">
            CHANDARI HEAVEN
          </span>
          <span className="text-xs font-semibold text-neutral-800">
            Portal Karyawan
          </span>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-1.5 rounded-full bg-white/55 text-neutral-900 text-xs font-semibold border border-white/55 focus:outline-none cursor-pointer"
          >
            <option value="Desember 2026">Desember 2026</option>
            <option value="November 2026">November 2026</option>
            <option value="Oktober 2026">Oktober 2026</option>
          </select>

          <button
            type="button"
            onClick={loadMyData}
            title="Muat ulang"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/55 hover:bg-white/80 text-neutral-900 text-xs font-semibold border border-white/55 active:scale-[0.97] transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Pesan Error */}
      {error && (
        <div className="p-4 rounded-3xl border border-white/50 bg-red-500/20 backdrop-blur-xl text-sm text-red-950 font-medium">
          {error}
        </div>
      )}

      {/* Main Frosted Glass Dashboard */}
      <div className="rounded-[28px] bg-white/38 backdrop-blur-2xl border border-white/50 p-6 md:p-7 shadow-lg space-y-6">
        {/* Salam & Identitas Singkat */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/40 pb-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-700/80">
              Employee Self-Service
            </p>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-neutral-950 mt-0.5">
              {loading ? "Memuat..." : `Halo, ${employee?.name || "Karyawan"}`}
            </h1>
          </div>

          {!loading && employee && (
            <span
              className={`inline-flex items-center gap-1.5 self-start sm:self-auto px-3.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md border ${
                isActive
                  ? "bg-emerald-500/20 text-emerald-950 border-emerald-500/35"
                  : "bg-red-500/20 text-red-950 border-red-500/35"
              }`}
            >
              {isActive ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              ) : (
                <XCircle className="w-3.5 h-3.5 text-red-700" />
              )}
              <span>{employee.status}</span>
            </span>
          )}
        </div>

        {/* Bagian 1: Data Diri Karyawan (3 Kartu Glass) */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-3xl bg-white/45 backdrop-blur-xl border border-white/55 p-5 flex flex-col justify-between min-h-[112px]">
              <span className="flex items-center gap-2 text-xs font-semibold text-neutral-700">
                <User className="w-4 h-4" />
                Nama Lengkap
              </span>
              <p className="text-lg font-bold text-neutral-950 mt-3">
                {loading ? "..." : employee?.name || "-"}
              </p>
            </div>

            <div className="rounded-3xl bg-white/45 backdrop-blur-xl border border-white/55 p-5 flex flex-col justify-between min-h-[112px]">
              <span className="flex items-center gap-2 text-xs font-semibold text-neutral-700">
                <Building2 className="w-4 h-4" />
                Divisi
              </span>
              <p className="text-lg font-bold text-neutral-950 mt-3">
                {loading ? "..." : employee?.division || "-"}
              </p>
            </div>

            <div className="rounded-3xl bg-white/45 backdrop-blur-xl border border-white/55 p-5 flex flex-col justify-between min-h-[112px]">
              <span className="flex items-center gap-2 text-xs font-semibold text-neutral-700">
                <Briefcase className="w-4 h-4" />
                Jabatan
              </span>
              <p className="text-lg font-bold text-neutral-950 mt-3">
                {loading ? "..." : employee?.position || "-"}
              </p>
            </div>
          </div>
        </div>

        {/* Bagian 2: Rincian Slip Gaji */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-800">
              Slip Gaji  {selectedPeriod}
            </h2>
            <button
              type="button"
              onClick={handlePrintSlip}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold active:scale-[0.97] transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Cetak Slip</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Kartu Gaji Bersih Gelap Glass */}
            <div className="rounded-3xl bg-neutral-900/75 text-white backdrop-blur-xl border border-white/20 p-5 flex flex-col justify-between min-h-[140px]">
              <div className="flex items-center justify-between text-xs text-white/80">
                <span className="flex items-center gap-2 font-medium">
                  Gaji Bersih (Take Home Pay)
                </span>
                <span>{selectedPeriod}</span>
              </div>
              <p className="text-3xl font-bold tracking-tight tabular-nums mt-4">
                {loading
                  ? "..."
                  : `Rp ${gajiBersih.toLocaleString("id-ID")}`}
              </p>
            </div>

            {/* Rincian Komponen Gaji */}
            <div className="lg:col-span-2 rounded-3xl bg-white/45 backdrop-blur-xl border border-white/55 p-5 flex flex-col justify-center divide-y divide-white/50 text-sm">
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-neutral-700 font-medium">Gaji Pokok</span>
                <span className="font-semibold text-neutral-950 tabular-nums">
                  {loading
                    ? "..."
                    : `Rp ${gajiPokok.toLocaleString("id-ID")}`}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-neutral-700 font-medium">
                  Tunjangan Operasional (10%)
                </span>
                <span className="font-semibold text-emerald-800 tabular-nums">
                  {loading
                    ? "..."
                    : `+ Rp ${tunjangan.toLocaleString("id-ID")}`}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-neutral-700 font-medium">
                  Potongan Administrasi (2%)
                </span>
                <span className="font-semibold text-red-800 tabular-nums">
                  {loading
                    ? "..."
                    : `- Rp ${potongan.toLocaleString("id-ID")}`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}