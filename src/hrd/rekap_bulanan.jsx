import { useEffect, useMemo, useRef, useState } from "react";
import { Download, RefreshCw, Search } from "lucide-react";
import { getEmployeeReportSummary } from "../services/api";

const DIVISIONS = [
  "Kitchen",
  "Service/Floor",
  "Facilities & Ambience",
  "Inventory/Admin",
];

function formatLocalIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function currentMonthRange() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return {
    startDate: `${y}-${m}-01`,
    endDate: formatLocalIsoDate(now),
  };
}

function csvCell(value) {
  const str = String(value ?? "");
  return `"${str.replaceAll('"', '""')}"`;
}

export default function RekapBulananPage() {
  const initialRange = useMemo(() => currentMonthRange(), []);
  const [startDate, setStartDate] = useState(initialRange.startDate);
  const [endDate, setEndDate] = useState(initialRange.endDate);
  const [division, setDivision] = useState("ALL");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestSeqRef = useRef(0);

  async function loadReport(overrideRange) {
    const activeStart = overrideRange?.startDate ?? startDate;
    const activeEnd = overrideRange?.endDate ?? endDate;

    if (activeStart && activeEnd && activeStart > activeEnd) {
      setError("Tanggal mulai tidak boleh lebih besar dari tanggal akhir.");
      setRows([]);
      setLoading(false);
      return;
    }

    const seq = ++requestSeqRef.current;

    try {
      setError("");
      setLoading(true);
      const params = { startDate: activeStart, endDate: activeEnd };
      if (division !== "ALL") params.division = division;
      const data = await getEmployeeReportSummary(params);
      if (seq !== requestSeqRef.current) return;
      setRows(Array.isArray(data?.rows) ? data.rows : []);
    } catch (err) {
      if (seq !== requestSeqRef.current) return;
      setError(err.message || "Gagal memuat rekap.");
    } finally {
      if (seq === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    loadReport();
  }, [startDate, endDate, division]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        (r.name || "").toLowerCase().includes(q) ||
        (r.email || "").toLowerCase().includes(q) ||
        (r.position || "").toLowerCase().includes(q)
    );
  }, [rows, search]);

  const totals = useMemo(() => {
    return filteredRows.reduce(
      (acc, r) => {
        acc.hadir += Number(r.hadir || 0);
        acc.telat += Number(r.telat || 0);
        acc.alpha += Number(r.alpha || 0);
        acc.cutiDays += Number(r.cutiDays || 0);
        acc.ijinDays += Number(r.ijinDays || 0);
        acc.sakitDays += Number(r.sakitDays || 0);
        acc.leavePendingCount += Number(r.leavePendingCount || 0);
        return acc;
      },
      {
        hadir: 0,
        telat: 0,
        alpha: 0,
        cutiDays: 0,
        ijinDays: 0,
        sakitDays: 0,
        leavePendingCount: 0,
      }
    );
  }, [filteredRows]);

  function handleExportCsv() {
    const headers = [
      "Nama",
      "Email",
      "Bagian",
      "Posisi",
      "Hadir",
      "Telat",
      "Alpha",
      "Cuti (Hari)",
      "Ijin (Hari)",
      "Sakit (Hari)",
      "Pending",
    ];
    const lines = [
      headers.map(csvCell).join(","),
      ...filteredRows.map((r) =>
        [
          csvCell(r.name),
          csvCell(r.email),
          csvCell(r.division),
          csvCell(r.position),
          Number(r.hadir || 0),
          Number(r.telat || 0),
          Number(r.alpha || 0),
          Number(r.cutiDays || 0),
          Number(r.ijinDays || 0),
          Number(r.sakitDays || 0),
          Number(r.leavePendingCount || 0),
        ].join(",")
      ),
    ];

    const blob = new Blob(["\uFEFF" + lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rekap-chandari-${startDate}-sd-${endDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 text-left">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
            Chandari Heaven • HR • <span className="text-neutral-800">Rekap Bulanan</span>
          </p>
          <h1 className="mt-1 text-2xl md:text-3xl font-bold text-neutral-900">
            Dashboard HR
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const r = currentMonthRange();
              setStartDate(r.startDate);
              setEndDate(r.endDate);
            }}
            className="px-4 py-2 rounded-full neu-btn text-xs font-semibold cursor-pointer"
          >
            Bulan Ini
          </button>
          <button
            type="button"
            disabled={loading || filteredRows.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-900 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => loadReport()}
            className="p-2.5 rounded-full neu-btn text-neutral-900 cursor-pointer"
            title="Muat ulang rekap"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Filter Rentang Tanggal & Bagian */}
      <div className="rounded-[32px] neu-raised p-5 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
            Dari Tanggal
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3.5 py-2 rounded-2xl neu-inset text-xs font-semibold focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
            Sampai Tanggal
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3.5 py-2 rounded-2xl neu-inset text-xs font-semibold focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
            Bagian
          </label>
          <select
            value={division}
            onChange={(e) => setDivision(e.target.value)}
            className="w-full px-3.5 py-2 rounded-2xl neu-inset text-xs font-semibold focus:outline-none"
          >
            <option value="ALL">Semua Bagian</option>
            {DIVISIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
            Cari Karyawan
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Nama / email / posisi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 rounded-2xl neu-inset text-xs focus:outline-none"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl neu-inset px-4 py-3 text-xs font-semibold text-red-800">
          {error}
        </div>
      )}

      {/* Tabel Rekap Final */}
      <div className="rounded-[32px] neu-raised p-6 overflow-x-auto">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead>
            <tr className="border-b border-neutral-300 text-neutral-600">
              <th className="py-3 pr-4">Karyawan</th>
              <th className="py-3 pr-4">Bagian</th>
              <th className="py-3 pr-3 text-center">Hadir</th>
              <th className="py-3 pr-3 text-center">Telat</th>
              <th className="py-3 pr-3 text-center">Alpha</th>
              <th className="py-3 pr-3 text-center">Cuti</th>
              <th className="py-3 pr-3 text-center">Ijin</th>
              <th className="py-3 pr-3 text-center">Sakit</th>
              <th className="py-3 text-center">Pending</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.map((r) => (
              <tr key={r.employeeId} className="border-b border-neutral-200/70">
                <td className="py-3 pr-4">
                  <p className="font-bold text-neutral-900">{r.name}</p>
                  <p className="text-[11px] text-neutral-500">{r.email}</p>
                </td>
                <td className="py-3 pr-4 font-semibold">{r.division}</td>
                <td className="py-3 pr-3 text-center font-bold tabular-nums">
                  {r.hadir}
                </td>
                <td className="py-3 pr-3 text-center tabular-nums">{r.telat}</td>
                <td className="py-3 pr-3 text-center tabular-nums">{r.alpha}</td>
                <td className="py-3 pr-3 text-center font-semibold tabular-nums">
                  {r.cutiDays}
                </td>
                <td className="py-3 pr-3 text-center tabular-nums">
                  {r.ijinDays}
                </td>
                <td className="py-3 pr-3 text-center tabular-nums">
                  {r.sakitDays}
                </td>
                <td className="py-3 text-center tabular-nums">
                  {r.leavePendingCount}
                </td>
              </tr>
            ))}
            {!loading && filteredRows.length > 0 && (
              <tr className="bg-neutral-900/5 font-bold text-neutral-900">
                <td colSpan={2} className="py-3 pr-4">
                  Total ({filteredRows.length} karyawan)
                </td>
                <td className="py-3 pr-3 text-center tabular-nums">
                  {totals.hadir}
                </td>
                <td className="py-3 pr-3 text-center tabular-nums">
                  {totals.telat}
                </td>
                <td className="py-3 pr-3 text-center tabular-nums">
                  {totals.alpha}
                </td>
                <td className="py-3 pr-3 text-center tabular-nums">
                  {totals.cutiDays}
                </td>
                <td className="py-3 pr-3 text-center tabular-nums">
                  {totals.ijinDays}
                </td>
                <td className="py-3 pr-3 text-center tabular-nums">
                  {totals.sakitDays}
                </td>
                <td className="py-3 text-center tabular-nums">
                  {totals.leavePendingCount}
                </td>
              </tr>
            )}
            {!loading && filteredRows.length === 0 && (
              <tr>
                <td colSpan={9} className="py-6 text-center text-neutral-500">
                  Tidak ada data rekap untuk rentang tanggal ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}