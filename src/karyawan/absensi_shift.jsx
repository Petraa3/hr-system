import Popup from "../components/Popup";
import { useEffect, useRef, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { getAttendance, createAttendance } from "../services/api";

const DIVISIONS = [
  "Kitchen",
  "Service/Floor",
  "Facilities & Ambience",
  "Inventory/Admin",
];

function localTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function AbsensiShiftPage() {
  const [dateFilter, setDateFilter] = useState(localTodayIso);
  const [divisionFilter, setDivisionFilter] = useState("ALL");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState(null);
  const reqSeqRef = useRef(0);

  const [form, setForm] = useState(() => ({
    employeeName: "",
    division: "Kitchen",
    date: localTodayIso(),
    status: "Hadir",
    checkIn: "08:00",
  }));

  async function load(nextDate = dateFilter, nextDivision = divisionFilter) {
    const seq = ++reqSeqRef.current;
    try {
      setError("");
      setLoading(true);
      const params = {};
      if (nextDate) params.date = nextDate;
      if (nextDivision && nextDivision !== "ALL") params.division = nextDivision;

      const data = await getAttendance(params);
      if (seq !== reqSeqRef.current) return;
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      if (seq !== reqSeqRef.current) return;
      setError(err.message || "Gagal memuat data absensi.");
    } finally {
      if (seq === reqSeqRef.current) setLoading(false);
    }
  }

  useEffect(() => {
    load(dateFilter, divisionFilter);
  }, [dateFilter, divisionFilter]);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setError("");
      setSubmitting(true);
      const targetDate = form.date || dateFilter || localTodayIso();
      await createAttendance({
        employeeName: form.employeeName.trim(),
        division: form.division,
        date: targetDate,
        status: form.status,
        checkIn: form.status === "Alpha" ? "" : form.checkIn,
      });
      setForm((prev) => ({ ...prev, employeeName: "" }));
      if (dateFilter && dateFilter !== targetDate) {
        setDateFilter(targetDate);
      } else {
        await load(dateFilter, divisionFilter);
      }
    } catch (err) {
      setError(err.message || "Gagal mencatat absensi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 text-left">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
            Chandari Heaven • HR • <span className="text-neutral-800">Absensi &amp; Shift</span>
          </p>
          <h1 className="mt-1 text-2xl md:text-3xl font-bold text-neutral-900">
            Dashboard HR
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-4 py-2 rounded-full neu-inset text-xs font-semibold text-neutral-900 focus:outline-none"
          />
          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter("")}
              className="px-3.5 py-2 rounded-full neu-btn text-xs font-semibold text-neutral-800 cursor-pointer"
            >
              Semua Tanggal
            </button>
          )}
          <select
            value={divisionFilter}
            onChange={(e) => setDivisionFilter(e.target.value)}
            className="px-4 py-2 rounded-full neu-inset text-xs font-semibold text-neutral-900 focus:outline-none"
          >
            <option value="ALL">Semua Bagian</option>
            {DIVISIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => load(dateFilter, divisionFilter)}
            className="p-2.5 rounded-full neu-btn text-neutral-900 cursor-pointer"
            title="Segarkan Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      <Popup message={error} type="error" onClose={() => setError("")} />

      <form
        onSubmit={handleSubmit}
        className="rounded-[32px] neu-raised p-6 grid grid-cols-1 md:grid-cols-6 gap-3 items-end"
      >
        <input
          type="text"
          required
          placeholder="Nama karyawan"
          value={form.employeeName}
          onChange={(e) => setForm({ ...form, employeeName: e.target.value })}
          className="md:col-span-2 px-4 py-2.5 rounded-2xl neu-inset text-xs focus:outline-none"
        />
        <select
          value={form.division}
          onChange={(e) => setForm({ ...form, division: e.target.value })}
          className="px-3 py-2.5 rounded-2xl neu-inset text-xs focus:outline-none"
        >
          {DIVISIONS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <input
          type="date"
          required
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          className="px-3 py-2.5 rounded-2xl neu-inset text-xs focus:outline-none"
        />
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
          className="px-3 py-2.5 rounded-2xl neu-inset text-xs focus:outline-none"
        >
          <option value="Hadir">Hadir</option>
          <option value="Telat">Telat</option>
          <option value="Izin">Izin</option>
          <option value="Sakit">Sakit</option>
          <option value="Alpha">Alpha</option>
        </select>
        <button
          type="submit"
          disabled={submitting}
          className="py-2.5 px-4 rounded-full bg-neutral-900 text-white text-xs font-semibold flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Catat</span>
        </button>
      </form>

      <div className="rounded-[32px] neu-raised p-6 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-neutral-300 text-neutral-600">
              <th className="py-3 pr-4">Karyawan</th>
              <th className="py-3 pr-4">Bagian</th>
              <th className="py-3 pr-4">Tanggal</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 pr-4">Masuk</th>
              <th className="py-3 pr-4">Lokasi</th>
              <th className="py-3">Selfie</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr key={row._id} className="border-b border-neutral-200/70">
                <td className="py-3 pr-4 font-semibold text-neutral-900">
                  {row.employeeName}
                </td>
                <td className="py-3 pr-4">{row.division}</td>
                <td className="py-3 pr-4 tabular-nums">{row.date}</td>
                <td className="py-3 pr-4 font-bold">{row.status}</td>
                <td className="py-3 pr-4 tabular-nums">{row.checkIn || "-"}</td>
                <td className="py-3 pr-4">
                  {row.location?.lat != null ? (
                    <a
                      href={`https://www.google.com/maps?q=${row.location.lat},${row.location.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="underline font-semibold"
                    >
                      Lihat peta (±{row.location.accuracy} m)
                    </a>
                  ) : (
                    "-"
                  )}
                </td>
                <td className="py-3">
                  {row.selfie ? (
                    <img
                      src={row.selfie}
                      alt={`Selfie ${row.employeeName}`}
                      onClick={() => setPhoto(row)}
                      className="w-12 h-12 rounded-xl object-cover cursor-pointer"
                    />
                  ) : (
                    "-"
                  )}
                </td>
              </tr>
            ))}
            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={7} className="py-6 text-center text-neutral-500">
                  Belum ada catatan absensi untuk filter ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Foto selfie ukuran besar */}
      {photo && (
        <div
          onClick={() => setPhoto(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 cursor-pointer"
        >
          <figure className="max-w-lg w-full space-y-2 text-center text-white text-sm font-semibold">
            <img src={photo.selfie} alt={`Selfie ${photo.employeeName}`} className="w-full rounded-3xl" />
            <figcaption>
              {photo.employeeName} • {photo.date} {photo.checkIn}
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}