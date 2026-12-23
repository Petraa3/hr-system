import Popup, { askConfirm } from "../components/Popup";
import { useEffect, useState } from "react";
import { Check, X, Plus, RefreshCw } from "lucide-react";
import {
  getLeaves,
  createLeave,
  updateLeaveStatus,
} from "../services/api";

const DIVISIONS = [
  "Kitchen",
  "Service/Floor",
  "Facilities & Ambience",
  "Inventory/Admin",
];

const LEAVE_TYPES = ["Cuti", "Ijin", "Sakit"];

export default function CutiIzinPage({ onDataChange }) {
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const [form, setForm] = useState({
    employeeName: "",
    division: "Kitchen",
    type: "Cuti",
    startDate: "",
    endDate: "",
    reason: "",
  });

  async function load() {
    try {
      setError("");
      setLoading(true);
      const data = await getLeaves(statusFilter ? { status: statusFilter } : {});
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [statusFilter]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (form.startDate && form.endDate && form.startDate > form.endDate) {
      setError("Tanggal mulai tidak boleh lebih besar dari tanggal selesai.");
      return;
    }

    try {
      setError("");
      setInfo("");
      setSubmitting(true);
      await createLeave(form);
      setForm({
        employeeName: "",
        division: "Kitchen",
        type: "Cuti",
        startDate: "",
        endDate: "",
        reason: "",
      });
      setInfo("Pengajuan berhasil ditambahkan.");
      await load();
      onDataChange?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDecision(row, status) {
    const isApprove = status === "Approved";
    const ok = await askConfirm(
      isApprove
        ? `Apakah Anda yakin ingin Approve pengajuan ${row.type} milik ${row.employeeName} (${row.startDate} s/d ${row.endDate})?`
        : `Apakah Anda yakin ingin menolak pengajuan ${row.type} milik ${row.employeeName}?`
    );
    if (!ok) return;

    try {
      setError("");
      setInfo("");
      setBusyId(row._id);
      await updateLeaveStatus(row._id, { status, reviewedBy: "HR" });
      setInfo(
        isApprove
          ? `Pengajuan ${row.employeeName} berhasil di-approve.`
          : `Pengajuan ${row.employeeName} ditolak.`
      );
      await load();
      onDataChange?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-left">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
            Chandari Heaven • HR • <span className="text-neutral-800">Cuti &amp; Izin</span>
          </p>
          <h1 className="mt-1 text-2xl md:text-3xl font-bold text-neutral-900">
            Dashboard HR
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-full neu-inset text-xs font-semibold text-neutral-900 focus:outline-none"
          >
            <option value="">Semua Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
          <button
            type="button"
            onClick={load}
            className="p-2 rounded-full neu-btn text-neutral-900 cursor-pointer"
            title="Segarkan Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      <Popup message={info} type="success" onClose={() => setInfo("")} />

      <Popup message={error} type="error" onClose={() => setError("")} />

      {/* Form Pengajuan (2 baris proporsional, tidak memaksa lebar) */}
      <form
        onSubmit={handleSubmit}
        className="rounded-[28px] neu-raised p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
      >
        <div className="lg:col-span-4 min-w-0">
          <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
            Nama Karyawan
          </label>
          <input
            type="text"
            required
            placeholder="Nama karyawan"
            value={form.employeeName}
            onChange={(e) => setForm({ ...form, employeeName: e.target.value })}
            className="w-full min-w-0 px-3.5 py-2 rounded-2xl neu-inset text-xs focus:outline-none"
          />
        </div>

        <div className="lg:col-span-3 min-w-0">
          <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
            Bagian
          </label>
          <select
            value={form.division}
            onChange={(e) => setForm({ ...form, division: e.target.value })}
            className="w-full min-w-0 px-3 py-2 rounded-2xl neu-inset text-xs focus:outline-none"
          >
            {DIVISIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2 min-w-0">
          <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
            Jenis
          </label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="w-full min-w-0 px-3 py-2 rounded-2xl neu-inset text-xs focus:outline-none"
          >
            {LEAVE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3 min-w-0">
          <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
            Dari Tanggal
          </label>
          <input
            type="date"
            required
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            className="w-full min-w-0 px-3 py-2 rounded-2xl neu-inset text-xs focus:outline-none"
          />
        </div>

        <div className="lg:col-span-3 min-w-0">
          <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
            Sampai Tanggal
          </label>
          <input
            type="date"
            required
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="w-full min-w-0 px-3 py-2 rounded-2xl neu-inset text-xs focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-6 min-w-0">
          <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
            Keterangan
          </label>
          <input
            type="text"
            placeholder="Opsional (contoh: keperluan keluarga, surat dokter)"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            className="w-full min-w-0 px-3.5 py-2 rounded-2xl neu-inset text-xs focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3 flex lg:justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="w-full lg:w-auto px-4 py-2 rounded-full bg-neutral-900 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajukan</span>
          </button>
        </div>
      </form>

      {/* Tabel Compact (table-fixed agar pas di lebar container) */}
      <div className="rounded-[28px] neu-raised p-5 overflow-x-auto">
        <table className="w-full min-w-[860px] table-fixed text-left text-xs">
          <thead>
            <tr className="border-b border-neutral-300 text-neutral-600">
              <th className="w-[16%] py-2.5 pr-2">Karyawan</th>
              <th className="w-[14%] py-2.5 pr-2">Bagian</th>
              <th className="w-[8%] py-2.5 pr-2">Jenis</th>
              <th className="w-[18%] py-2.5 pr-2">Periode</th>
              <th className="w-[18%] py-2.5 pr-2">Keterangan</th>
              <th className="w-[10%] py-2.5 pr-2">Status</th>
              <th className="w-[16%] py-2.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => {
              const isBusy = busyId === row._id;
              return (
                <tr key={row._id} className="border-b border-neutral-200/70">
                  <td className="py-2.5 pr-2 font-semibold text-neutral-900 truncate">
                    {row.employeeName}
                  </td>
                  <td className="py-2.5 pr-2 truncate">{row.division}</td>
                  <td className="py-2.5 pr-2 truncate">{row.type}</td>
                  <td className="py-2.5 pr-2 tabular-nums truncate">
                    {row.startDate} s/d {row.endDate}
                  </td>
                  <td className="py-2.5 pr-2 text-neutral-600 whitespace-pre-line break-words">
                    {row.reason || "-"}
                  </td>
                  <td className="py-2.5 pr-2 font-bold truncate">{row.status}</td>
                  <td className="py-2.5 text-right">
                    {row.status === "Pending" ? (
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDecision(row, "Approved")}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-900 text-white font-semibold disabled:opacity-50 cursor-pointer"
                        >
                          <Check className="w-3 h-3" />
                          <span>Setujui</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDecision(row, "Rejected")}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full neu-btn text-red-800 font-semibold disabled:opacity-50 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                          <span>Tolak</span>
                        </button>
                      </div>
                    ) : (
                      <span className="text-neutral-400">-</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={7} className="py-6 text-center text-neutral-500">
                  Belum ada pengajuan cuti/izin.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}