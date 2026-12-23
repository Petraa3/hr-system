import Popup, { askConfirm } from "../components/Popup";
import { useEffect, useState } from "react";
import {
  Users,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  ArrowUpRight,
  KeyRound,
  Copy,
  Check,
} from "lucide-react";
import {
  getDataEmployees,
  createDataEmployee,
  updateDataEmployee,
  deleteDataEmployee,
} from "../services/api";
import {
  generateDefaultUsername,
  generateDefaultPassword,
  provisionEmployeeAccount,
} from "../services/auth";

const DIVISION_OPTIONS = [
  "Kitchen",
  "Service/Floor",
  "Facilities & Ambience",
  "Inventory/Admin",
  "HR",
  "Management",
];

const POSITION_OPTIONS_BY_DIVISION = {
  Kitchen: [
    "Head Chef",
    "Sous Chef",
    "Cook",
    "Pastry / Baker",
    "Kitchen Helper / Steward",
  ],
  "Service/Floor": [
    "Floor Captain",
    "Server / Waiter",
    "Barista",
    "Bartender",
    "Host / Cashier",
  ],
  "Facilities & Ambience": [
    "Maintenance Staff",
    "Housekeeping / Cleaning",
    "Security",
    "Gardener / Grounds",
    "AV / Lighting Tech",
  ],
  "Inventory/Admin": [
    "Admin Staff",
    "Purchasing",
    "Warehouse / Staff Gudang",
    "Accounting Staff",
  ],
  HR: ["HR Manager", "HR Staff", "Recruitment Specialist"],
  Management: ["General Manager", "Operational Manager", "Supervisor"],
};

const DEFAULT_POSITIONS = ["Staff", "Supervisor", "Coordinator"];

const INITIAL_FORM = {
  name: "",
  division: "Service/Floor",
  position: POSITION_OPTIONS_BY_DIVISION["Service/Floor"][0],
  salary: "",
  status: "Active",
};

const INITIAL_AUTH_FORM = {
  username: "",
  defaultPassword: "",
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
  const [authForm, setAuthForm] = useState(INITIAL_AUTH_FORM);
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [customPositionMode, setCustomPositionMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Banner / modal kredensial sekali lihat setelah tambah karyawan
  const [issuedCredential, setIssuedCredential] = useState(null);
  const [copied, setCopied] = useState(false);

  const availablePositions =
    POSITION_OPTIONS_BY_DIVISION[form.division] || DEFAULT_POSITIONS;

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
    const defaultDivision = "Service/Floor";
    const defaultPos =
      (POSITION_OPTIONS_BY_DIVISION[defaultDivision] || DEFAULT_POSITIONS)[0] ||
      "";
    setEditingId(null);
    setForm({
      name: "",
      division: defaultDivision,
      position: defaultPos,
      salary: "",
      status: "Active",
    });
    setAuthForm({
      username: "",
      defaultPassword: generateDefaultPassword(),
    });
    setUsernameTouched(false);
    setCustomPositionMode(false);
    setIsModalOpen(true);
  }

  function openEditModal(emp) {
    const div = emp.division || "Service/Floor";
    const posList = POSITION_OPTIONS_BY_DIVISION[div] || DEFAULT_POSITIONS;
    const pos = emp.position || posList[0] || "";
    setEditingId(emp._id);
    setForm({
      name: emp.name || "",
      division: div,
      position: pos,
      salary: emp.salary ?? "",
      status: emp.status || "Active",
    });
    setAuthForm(INITIAL_AUTH_FORM);
    setUsernameTouched(false);
    setCustomPositionMode(Boolean(pos && !posList.includes(pos)));
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingId(null);
    setForm(INITIAL_FORM);
    setAuthForm(INITIAL_AUTH_FORM);
    setUsernameTouched(false);
    setCustomPositionMode(false);
  }

  function handleNameChange(value) {
    setForm((prev) => ({ ...prev, name: value }));
    if (!editingId && !usernameTouched) {
      setAuthForm((prev) => ({
        ...prev,
        username: value.trim() ? generateDefaultUsername(value) : "",
      }));
    }
  }

  function handleDivisionChange(nextDivision) {
    const nextList =
      POSITION_OPTIONS_BY_DIVISION[nextDivision] || DEFAULT_POSITIONS;
    setForm((prev) => {
      const keepCurrent =
        customPositionMode || nextList.includes(prev.position);
      return {
        ...prev,
        division: nextDivision,
        position: keepCurrent ? prev.position : nextList[0] || "",
      };
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError("");

      const payload = {
        ...form,
        division: form.division.trim(),
        position: form.position.trim(),
        salary: Number(form.salary) || 0,
      };

      if (editingId) {
        const updated = await updateDataEmployee(editingId, payload);
        setEmployees((prev) =>
          prev.map((item) => (item._id === editingId ? updated : item))
        );
        closeModal();
      } else {
        const cleanPassword = (
          authForm.defaultPassword || generateDefaultPassword()
        ).trim();
        if (cleanPassword.length < 6) {
          throw new Error("Password default karyawan minimal 6 karakter.");
        }

        const cleanUsername = (
          authForm.username || generateDefaultUsername(payload.name)
        ).trim();

        const created = await createDataEmployee(payload);
        const employeeId = created?._id || created?.id || `emp-${Date.now()}`;

        let provisioned;
        try {
          provisioned = await provisionEmployeeAccount({
          username: cleanUsername,
          initialPassword: cleanPassword,
          displayName: payload.name,
          division: payload.division,
          position: payload.position,
          employeeId,
        });
        } catch (accountError) {
          await deleteDataEmployee(employeeId);
          throw accountError;
        }

        setEmployees((prev) => [created, ...prev]);
        setIssuedCredential({
          displayName: payload.name,
          division: payload.division,
          position: payload.position,
          username: provisioned.username,
          initialPassword: provisioned.initialPassword,
        });
        setCopied(false);
        closeModal();
      }
    } catch (err) {
      setError(err.message || "Gagal menyimpan data karyawan");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyCredential() {
    if (!issuedCredential) return;
    const text = `Chandari Heaven - Akun Karyawan\nNama: ${issuedCredential.displayName}\nBagian: ${issuedCredential.division}\nUsername: ${issuedCredential.username}\nPassword Awal: ${issuedCredential.initialPassword}\nCatatan: Wajib ganti password 1 kali saat login pertama.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  async function handleDelete(emp) {
    const yakin = await askConfirm(`Hapus data karyawan "${emp.name}"?`);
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
      {/* Header */}
      <div className="text-left">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
          Chandari Heaven • HR •{" "}
          <span className="text-neutral-800">Data Karyawan</span>
        </p>
        <h1 className="mt-1 text-2xl md:text-3xl font-bold text-neutral-900">
          Dashboard HR
        </h1>
      </div>

      {/* Top Pill Bar Neumorphism */}
      <div className="rounded-full neu-soft px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-neutral-900 text-white text-[11px] font-semibold">
            DIRECTORY
          </span>
          <span className="text-xs font-semibold text-neutral-700 tabular-nums">
            {filteredEmployees.length} / {employees.length} karyawan
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Filter Status Pill */}
          <div className="inline-flex p-1 rounded-full neu-inset">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-neutral-900 text-white shadow-xs"
                      : "text-neutral-700 hover:text-neutral-950"
                  }`}
                >
                  {tab === "All" ? "Semua" : tab}
                </button>
              );
            })}
          </div>

          {/* Search Pill */}
          <div className="relative w-48 sm:w-56">
            <Search className="w-3.5 h-3.5 text-neutral-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari..."
              className="w-full pl-9 pr-3.5 py-1.5 text-xs neu-inset text-neutral-900 placeholder:text-neutral-500 rounded-full focus:outline-none transition"
            />
          </div>
        </div>
      </div>

      {/* Banner Kredensial Sekali Lihat */}
      {issuedCredential && (
        <div className="rounded-3xl bg-[#f5f2ee] border border-neutral-300 shadow-lg p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-2xl bg-neutral-900 text-white shrink-0">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">
                  Kredensial Awal Karyawan (Tampil Sekali)
                </p>
                <h2 className="text-base font-bold text-neutral-900">
                  {issuedCredential.displayName} — {issuedCredential.division}
                </h2>
                <p className="text-xs text-neutral-600 mt-0.5">
                  Serahkan data berikut ke karyawan. Setelah ditutup, password
                  awal tidak akan ditampilkan lagi.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyCredential}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-neutral-300 text-xs font-semibold text-neutral-900 hover:bg-neutral-50 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setIssuedCredential(null)}
                className="p-2 rounded-full bg-white border border-neutral-300 text-neutral-700 hover:text-neutral-950 cursor-pointer"
                title="Tutup dan sembunyikan kredensial"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-2xl bg-white border border-neutral-200 px-4 py-2.5">
              <span className="text-neutral-500 block">Username Awal</span>
              <span className="font-mono font-semibold text-neutral-900">
                {issuedCredential.username}
              </span>
            </div>
            <div className="rounded-2xl bg-white border border-neutral-200 px-4 py-2.5">
              <span className="text-neutral-500 block">Password Default</span>
              <span className="font-mono font-semibold text-neutral-900">
                {issuedCredential.initialPassword}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Pesan Error */}
      <Popup message={error} type="error" onClose={() => setError("")} />

      {/* Main Neumorphism Table Card */}
      <div className="rounded-[32px] neu-raised p-5 md:p-6 space-y-4">
        <div className="flex items-end justify-between border-b border-neutral-400/25 pb-3.5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-600">
              Employee Records
            </p>
            <h2 className="text-lg font-bold text-neutral-900">
              Data Karyawan
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-700">
            <span>CRUD Active</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>

        <div className="rounded-3xl neu-inset overflow-x-auto p-1">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-400/25 text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
                <th className="py-3.5 px-4">#</th>
                <th className="py-3.5 px-4">Nama</th>
                <th className="py-3.5 px-4">Divisi</th>
                <th className="py-3.5 px-4">Jabatan</th>
                <th className="py-3.5 px-4">Gaji</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-400/20 text-sm">
              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="py-10 px-4 text-center text-neutral-600"
                  >
                    Memuat data karyawan...
                  </td>
                </tr>
              ) : filteredEmployees.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="py-10 px-4 text-center text-neutral-600"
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
                    className="hover:bg-white/25 transition-colors"
                  >
                    <td className="py-3.5 px-4 text-neutral-600 tabular-nums">
                      {index + 1}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-neutral-900">
                      {emp.name}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-700">
                      {emp.division}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-700">
                      {emp.position}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-900 font-semibold tabular-nums">
                      Rp {Number(emp.salary || 0).toLocaleString("id-ID")}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold neu-soft ${
                          emp.status === "Active"
                            ? "text-emerald-800"
                            : "text-red-800"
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
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(emp)}
                          title="Edit"
                          className="p-2 rounded-full neu-btn text-neutral-900 active:scale-[0.96] transition cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(emp)}
                          title="Hapus"
                          className="p-2 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white active:scale-[0.96] transition cursor-pointer"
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

      {/* Modal Solid & Kontras Tinggi Form Tambah & Edit */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-neutral-950/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="rounded-[28px] bg-[#f5f2ee] border border-neutral-300 shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden text-neutral-900">
            {/* Header */}
            <div className="px-6 py-4 bg-white/80 border-b border-neutral-200 flex items-center justify-between shrink-0">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500">
                  Chandari Heaven • Master Karyawan
                </p>
                <h2 className="text-lg font-bold tracking-tight text-neutral-900">
                  {editingId ? "Edit Karyawan" : "Tambah Karyawan"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="p-2 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 transition cursor-pointer"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <form
              id="employee-modal-form"
              onSubmit={handleSubmit}
              className="p-6 space-y-4 overflow-y-auto flex-1"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-xl text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
                    Divisi / Bagian
                  </label>
                  <select
                    required
                    value={form.division}
                    onChange={(e) => handleDivisionChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-xl text-neutral-900 focus:outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 transition cursor-pointer"
                  >
                    {DIVISION_OPTIONS.map((div) => (
                      <option
                        key={div}
                        value={div}
                        className="bg-white text-neutral-900"
                      >
                        {div}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
                    Jabatan
                  </label>
                  <select
                    required
                    value={
                      customPositionMode ||
                      !availablePositions.includes(form.position)
                        ? "__CUSTOM__"
                        : form.position
                    }
                    onChange={(e) => {
                      if (e.target.value === "__CUSTOM__") {
                        setCustomPositionMode(true);
                        setForm((prev) => ({
                          ...prev,
                          position: availablePositions.includes(prev.position)
                            ? ""
                            : prev.position,
                        }));
                      } else {
                        setCustomPositionMode(false);
                        setForm((prev) => ({ ...prev, position: e.target.value }));
                      }
                    }}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-xl text-neutral-900 focus:outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 transition cursor-pointer"
                  >
                    {availablePositions.map((pos) => (
                      <option
                        key={pos}
                        value={pos}
                        className="bg-white text-neutral-900"
                      >
                        {pos}
                      </option>
                    ))}
                    <option
                      value="__CUSTOM__"
                      className="bg-white text-neutral-900"
                    >
                      Lainnya (isi manual)...
                    </option>
                  </select>

                  {(customPositionMode ||
                    !availablePositions.includes(form.position)) && (
                    <input
                      type="text"
                      required
                      value={form.position}
                      onChange={(e) =>
                        setForm({ ...form, position: e.target.value })
                      }
                      placeholder="Ketik jabatan manual"
                      className="mt-2 w-full px-3.5 py-2 text-sm bg-white border border-neutral-300 rounded-xl text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
                    Gaji (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.salary}
                    onChange={(e) =>
                      setForm({ ...form, salary: e.target.value })
                    }
                    placeholder="Contoh: 3500000"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-xl text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-xl text-neutral-900 focus:outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 transition cursor-pointer"
                  >
                    <option value="Active" className="bg-white text-neutral-900">
                      Active
                    </option>
                    <option
                      value="Inactive"
                      className="bg-white text-neutral-900"
                    >
                      Inactive
                    </option>
                  </select>
                </div>
              </div>

              {!editingId && (
                <div className="rounded-2xl bg-white border border-neutral-200 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-neutral-900" />
                      <span>Akun Login Awal Karyawan</span>
                    </p>
                    <span className="text-[11px] text-neutral-500">
                      Wajib ganti 1x saat login
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-800 mb-1">
                        Username Awal
                      </label>
                      <input
                        type="text"
                        required
                        value={authForm.username}
                        onChange={(e) => {
                          setUsernameTouched(true);
                          setAuthForm((prev) => ({
                            ...prev,
                            username: e.target.value,
                          }));
                        }}
                        placeholder="otomatis / manual"
                        className="w-full px-3.5 py-2 rounded-xl bg-neutral-50 border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:border-neutral-900"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-800 mb-1">
                        Password Default
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          minLength={6}
                          value={authForm.defaultPassword}
                          onChange={(e) =>
                            setAuthForm((prev) => ({
                              ...prev,
                              defaultPassword: e.target.value,
                            }))
                          }
                          placeholder="min. 6 karakter"
                          className="w-full px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:border-neutral-900"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setAuthForm((prev) => ({
                              ...prev,
                              defaultPassword: generateDefaultPassword(),
                            }))
                          }
                          className="px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold cursor-pointer shrink-0 transition"
                        >
                          Auto
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </form>

            {/* Footer */}
            <div className="px-6 py-4 bg-white/80 border-t border-neutral-200 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={closeModal}
                className="px-4 py-2 rounded-full bg-white border border-neutral-300 hover:bg-neutral-100 text-sm font-semibold text-neutral-800 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                form="employee-modal-form"
                disabled={submitting}
                className="px-5 py-2 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white text-sm font-semibold shadow-sm disabled:opacity-50 active:scale-[0.98] transition cursor-pointer"
              >
                {submitting
                  ? "Menyimpan..."
                  : editingId
                  ? "Simpan Perubahan"
                  : "Simpan Data"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}