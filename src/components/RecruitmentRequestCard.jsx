import { useEffect, useMemo, useState } from "react";
import { UserPlus, RefreshCw, CheckCircle2, Trash2 } from "lucide-react";
import {
  getRecruitment,
  createRecruitment,
  rejectRecruitment,
} from "../services/api";

const POSITION_OPTIONS_BY_DIVISION = {
  Kitchen: ["Chef de Partie", "Cook", "Prep Cook", "Commis", "Dishwasher"],
  "Service/Floor": ["Captain", "Server", "Bartender", "Host / Greeter"],
  "Facilities & Ambience": ["Technician", "Gardener", "Housekeeping"],
  "Inventory/Admin": ["Admin", "Storekeeper", "Purchasing Staff"],
  HR: ["HR Staff", "Recruiter"],
  Management: ["Operations Coordinator"],
};

export default function RecruitmentRequestCard({
  divisionName,
  requestedBy,
  onRequestsChange,
}) {
  const positionOptions = useMemo(
    () =>
      POSITION_OPTIONS_BY_DIVISION[divisionName] || [
        "Staff",
        "Senior Staff",
        "Supervisor",
      ],
    [divisionName]
  );

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    position: positionOptions[0],
    customPosition: "",
    headcountNeeded: 1,
    notes: "",
  });

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      position: positionOptions[0],
      customPosition: "",
    }));
  }, [positionOptions]);

  async function loadRequests() {
    try {
      setLoading(true);
      setError("");
      const data = await getRecruitment({ division: divisionName });
      const list = Array.isArray(data) ? data : [];
      setItems(list);
      onRequestsChange?.(list);
    } catch (err) {
      setError(err.message || "Gagal memuat pengajuan rekrutmen.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (divisionName) loadRequests();
  }, [divisionName]);

  const resolvedPosition =
    form.position === "__custom__"
      ? form.customPosition.trim()
      : form.position.trim();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!resolvedPosition) {
      setError("Posisi wajib diisi.");
      return;
    }

    setError("");
    setMessage("");
    setSubmitting(true);
    try {
      await createRecruitment({
        division: divisionName,
        position: resolvedPosition,
        headcountNeeded: Math.max(1, Number(form.headcountNeeded) || 1),
        notes: form.notes.trim(),
        requestedBy: requestedBy || `Kepala Bagian ${divisionName}`,
      });
      setForm({
        position: positionOptions[0],
        customPosition: "",
        headcountNeeded: 1,
        notes: "",
      });
      setMessage("Pengajuan penambahan karyawan terkirim ke HR.");
      await loadRequests();
    } catch (err) {
      setError(err.message || "Gagal mengirim pengajuan.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel(row) {
    if (row.status !== "Open") return;
    const ok = window.confirm(
      `Batalkan pengajuan ${row.position} (${row.headcountNeeded} orang)?`
    );
    if (!ok) return;

    try {
      setError("");
      setMessage("");
      setBusyId(row._id);
      await rejectRecruitment(row._id);
      setMessage("Pengajuan berhasil dibatalkan.");
      await loadRequests();
    } catch (err) {
      setError(err.message || "Gagal membatalkan pengajuan.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="rounded-[32px] neu-raised p-6 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-neutral-900 flex items-center gap-2 mt-0.5">
            <UserPlus className="w-4 h-4" />
            <span>Pengajuan Penambahan Karyawan</span>
          </h2>
        </div>
        <button
          type="button"
          onClick={loadRequests}
          className="p-2.5 rounded-full neu-btn text-neutral-900 cursor-pointer"
          title="Segarkan Pengajuan"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {message && (
        <div className="rounded-2xl neu-inset px-4 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl neu-inset px-4 py-2.5 text-xs font-semibold text-red-800">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-4">
          <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
            Posisi
          </label>
          <select
            value={form.position}
            onChange={(e) => setForm({ ...form, position: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-2xl neu-inset text-xs font-semibold text-neutral-900 bg-transparent focus:outline-none"
          >
            {positionOptions.map((opt) => (
              <option key={opt} value={opt} className="bg-[#f5f2ee]">
                {opt}
              </option>
            ))}
            <option value="__custom__" className="bg-[#f5f2ee]">
              Posisi Lainnya...
            </option>
          </select>
        </div>

        {form.position === "__custom__" ? (
          <div className="md:col-span-3">
            <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
              Nama Posisi
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Pastry Cook"
              value={form.customPosition}
              onChange={(e) =>
                setForm({ ...form, customPosition: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-2xl neu-inset text-xs text-neutral-900 bg-transparent focus:outline-none"
            />
          </div>
        ) : (
          <div className="md:col-span-3">
            <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
              Catatan Kebutuhan
            </label>
            <input
              type="text"
              placeholder="Opsional (mis. penggantian / ekspansi)"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-2xl neu-inset text-xs text-neutral-900 bg-transparent focus:outline-none"
            />
          </div>
        )}

        <div className="md:col-span-2">
          <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
            Jumlah
          </label>
          <input
            type="number"
            min={1}
            required
            value={form.headcountNeeded}
            onChange={(e) =>
              setForm({
                ...form,
                headcountNeeded: Math.max(1, Number(e.target.value) || 1),
              })
            }
            className="w-full px-3.5 py-2.5 rounded-2xl neu-inset text-xs font-semibold text-neutral-900 bg-transparent tabular-nums focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-full bg-neutral-900 hover:bg-neutral-800 disabled:opacity-60 text-white text-xs font-semibold shadow-md cursor-pointer"
          >
            {submitting ? "Mengirim..." : "Ajukan ke HR"}
          </button>
        </div>

        {form.position === "__custom__" && (
          <div className="md:col-span-12">
            <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
              Catatan Kebutuhan
            </label>
            <input
              type="text"
              placeholder="Opsional (mis. penggantian / ekspansi)"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-2xl neu-inset text-xs text-neutral-900 bg-transparent focus:outline-none"
            />
          </div>
        )}
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-neutral-300 text-neutral-600">
              <th className="py-2.5 pr-4">Posisi</th>
              <th className="py-2.5 pr-4">Jumlah</th>
              <th className="py-2.5 pr-4">Terisi</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => {
              const isFulfilled =
                row.status === "Fulfilled" ||
                Number(row.hiredCount || 0) >= Number(row.headcountNeeded || 1);
              return (
                <tr key={row._id} className="border-b border-neutral-200/70">
                  <td className="py-2.5 pr-4 font-semibold text-neutral-900">
                    {row.position}
                    {row.notes ? (
                      <span className="block text-[11px] font-normal text-neutral-500">
                        {row.notes}
                      </span>
                    ) : null}
                  </td>
                  <td className="py-2.5 pr-4 tabular-nums">
                    {row.headcountNeeded} orang
                  </td>
                  <td className="py-2.5 pr-4 tabular-nums">
                    {row.hiredCount || 0} / {row.headcountNeeded}
                  </td>
                  <td className="py-2.5 pr-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold ${
                        isFulfilled
                          ? "bg-emerald-900/10 text-emerald-900"
                          : row.status === "Approved"
                            ? "bg-neutral-900/10 text-neutral-900"
                            : "neu-inset text-neutral-700"
                      }`}
                    >
                      {isFulfilled ? "Fulfilled" : row.status}
                    </span>
                  </td>
                  <td className="py-2.5 text-right">
                    {row.status === "Open" ? (
                      <button
                        type="button"
                        disabled={busyId === row._id}
                        onClick={() => handleCancel(row)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full neu-btn text-red-800 font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Batalkan</span>
                      </button>
                    ) : (
                      <span className="text-neutral-400">-</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={5} className="py-5 text-center text-neutral-500">
                  Belum ada pengajuan penambahan karyawan untuk bagian{" "}
                  {divisionName}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}