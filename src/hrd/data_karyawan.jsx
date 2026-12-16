import { useEffect, useState } from "react";
import {
  Users,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  ArrowUpRight,
} from "lucide-react";
import {
  getDataEmployees,
  createDataEmployee,
  updateDataEmployee,
  deleteDataEmployee,
} from "../services/api";

const INITIAL_FORM = {
  name: "",
  division: "",
  position: "",
  salary: "",
  status: "Active",
};

const STATUS_TABS = ["All", "Active", "Inactive"];

export default function DataEmployees() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // State modal form tambah / edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);

  async function loadEmployees() {
    try {
      setError("");
      setLoading(true);
      const data = await getDataEmployees();
      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Gagal mengambil data karyawan");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEmployees();
  }, []);

  function openAddModal() {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setIsModalOpen(true);
  }

  function openEditModal(emp) {
    setEditingId(emp._id);
    setForm({
      name: emp.name || "",
      division: emp.division || "",
      position: emp.position || "",
      salary: emp.salary ?? "",
      status: emp.status || "Active",
    });
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingId(null);
    setForm(INITIAL_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError("");

      const payload = {
        ...form,
        salary: Number(form.salary) || 0,
      };

      if (editingId) {
        const updated = await updateDataEmployee(editingId, payload);
        setEmployees((prev) =>
          prev.map((item) => (item._id === editingId ? updated : item))
        );
      } else {
        const created = await createDataEmployee(payload);
        setEmployees((prev) => [created, ...prev]);
      }

      closeModal();
    } catch (err) {
      setError(err.message || "Gagal menyimpan data karyawan");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(emp) {
    const yakin = window.confirm(`Hapus data karyawan "${emp.name}"?`);
    if (!yakin) return;

    try {
      setError("");
      await deleteDataEmployee(emp._id);
      setEmployees((prev) => prev.filter((item) => item._id !== emp._id));
    } catch (err) {
      setError(err.message || "Gagal menghapus data karyawan");
    }
  }

  const filteredEmployees = employees.filter((emp) => {
    const matchStatus =
      statusFilter === "All" || (emp.status || "Active") === statusFilter;
    if (!matchStatus) return false;

    const keyword = search.trim().toLowerCase();
    if (!keyword) return true;

    return (
      (emp.name || "").toLowerCase().includes(keyword) ||
      (emp.division || "").toLowerCase().includes(keyword) ||
      (emp.position || "").toLowerCase().includes(keyword) ||
      (emp.status || "").toLowerCase().includes(keyword)
    );
  });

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
          <span className="px-2.5 py-0.5 rounded-full bg-neutral-900 text-white text-[11px] font-semibold">
            DIRECTORY
          </span>
          <span className="text-xs font-medium text-neutral-800 tabular-nums">
            {filteredEmployees.length} / {employees.length} karyawan
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Filter Status Pill */}
          <div className="inline-flex p-0.5 rounded-full bg-white/40 border border-white/50">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-neutral-900 text-white"
                      : "text-neutral-800 hover:bg-white/40"
                  }`}
                >
                  {tab === "All" ? "Semua" : tab}
                </button>
              );
            })}
          </div>

          {/* Search Pill */}
          <div className="relative w-48 sm:w-56">
            <Search className="w-3.5 h-3.5 text-neutral-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari..."
              className="w-full pl-9 pr-3.5 py-1.5 text-xs bg-white/50 text-neutral-950 placeholder:text-neutral-700/70 rounded-full border border-white/55 focus:outline-none focus:bg-white/80 transition"
            />
          </div>

          {/* Tombol Tambah */}
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold active:scale-[0.97] transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah
          </button>
        </div>
      </div>

      {/* Pesan Error */}
      {error && (
        <div className="p-4 rounded-3xl border border-white/50 bg-red-500/20 backdrop-blur-xl text-sm text-red-950 font-medium">
          {error}
        </div>
      )}

      {/* Main Frosted Glass Table Card */}
      <div className="rounded-[28px] bg-white/38 backdrop-blur-2xl border border-white/50 p-5 md:p-6 shadow-lg space-y-4">
        <div className="flex items-end justify-between border-b border-white/40 pb-3.5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-700/80">
              Employee Records
            </p>
            <h1 style={{ color: "#111827" }} className="text-3xl md:text-4xl font-bold tracking-tight text-neutral-950 mt-0.5">
              Data Karyawan
            </h1>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-800">
            <span>CRUD Active</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>

        <div className="rounded-3xl bg-white/45 border border-white/55 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/50 text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
                <th className="py-3.5 px-4">#</th>
                <th className="py-3.5 px-4">Nama</th>
                <th className="py-3.5 px-4">Divisi</th>
                <th className="py-3.5 px-4">Jabatan</th>
                <th className="py-3.5 px-4">Gaji</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/45 text-sm">
              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="py-10 px-4 text-center text-neutral-700"
                  >
                    Memuat data karyawan...
                  </td>
                </tr>
              ) : filteredEmployees.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="py-10 px-4 text-center text-neutral-700"
                  >
                    <div className="flex flex-col items-center gap-1.5">
                      <Users className="w-5 h-5 text-neutral-500" />
                      <span>Tidak ada data karyawan yang cocok.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp, index) => (
                  <tr
                    key={emp._id}
                    className="hover:bg-white/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 text-neutral-600 tabular-nums">
                      {index + 1}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-neutral-950">
                      {emp.name}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-800">
                      {emp.division}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-800">
                      {emp.position}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-950 font-semibold tabular-nums">
                      Rp {Number(emp.salary || 0).toLocaleString("id-ID")}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md border ${
                            emp.status === "Active"
                            ? "bg-emerald-500/20 text-emerald-950 border-emerald-500/35"
                            : "bg-red-500/20 text-red-950 border-red-500/35"
                        }`}
                        >
                        <span
                            className={`h-1.5 w-1.5 rounded-full ${
                            emp.status === "Active" ? "bg-emerald-600" : "bg-red-600"
                            }`}
                        />
                        {emp.status}
                        </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(emp)}
                          title="Edit"
                          className="p-2 rounded-full bg-white/65 hover:bg-white/90 text-neutral-900 border border-white/65 active:scale-[0.96] transition cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(emp)}
                          title="Hapus"
                          className="p-2 rounded-full bg-neutral-900/75 hover:bg-neutral-900 text-white active:scale-[0.96] transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Frosted Glass Form Tambah & Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-neutral-950/25 backdrop-blur-md flex items-center justify-center p-4">
          <div className="rounded-[28px] bg-white/70 backdrop-blur-2xl border border-white/75 w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold tracking-tight text-neutral-950">
                {editingId ? "Edit Karyawan" : "Tambah Karyawan"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="p-2 rounded-full bg-white/60 hover:bg-white/85 text-neutral-700 border border-white/65 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full px-3.5 py-2.5 text-sm bg-white/65 rounded-2xl border border-white/70 focus:bg-white focus:border-neutral-900 focus:outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1">
                  Divisi
                </label>
                <input
                  type="text"
                  required
                  value={form.division}
                  onChange={(e) =>
                    setForm({ ...form, division: e.target.value })
                  }
                  placeholder="Contoh: Engineering"
                  className="w-full px-3.5 py-2.5 text-sm bg-white/65 rounded-2xl border border-white/70 focus:bg-white focus:border-neutral-900 focus:outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1">
                  Jabatan
                </label>
                <input
                  type="text"
                  required
                  value={form.position}
                  onChange={(e) =>
                    setForm({ ...form, position: e.target.value })
                  }
                  placeholder="Contoh: Backend Developer"
                  className="w-full px-3.5 py-2.5 text-sm bg-white/65 rounded-2xl border border-white/70 focus:bg-white focus:border-neutral-900 focus:outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1">
                  Gaji (Rp)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={form.salary}
                  onChange={(e) => setForm({ ...form, salary: e.target.value })}
                  placeholder="Contoh: 8000000"
                  className="w-full px-3.5 py-2.5 text-sm bg-white/65 rounded-2xl border border-white/70 focus:bg-white focus:border-neutral-900 focus:outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-800 mb-1">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-white/65 rounded-2xl border border-white/70 focus:bg-white focus:border-neutral-900 focus:outline-none transition"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2.5 rounded-full bg-white/65 hover:bg-white/90 text-sm font-semibold text-neutral-900 border border-white/70 transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white text-sm font-semibold disabled:opacity-50 active:scale-[0.97] transition cursor-pointer"
                >
                  {submitting
                    ? "Menyimpan..."
                    : editingId
                    ? "Simpan Perubahan"
                    : "Simpan Data"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}