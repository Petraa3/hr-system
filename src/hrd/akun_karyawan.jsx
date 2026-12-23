import Popup from "../components/Popup";
import { useEffect, useState } from "react";
import {
  KeyRound,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import { getDataEmployees, updateEmployeeProfile } from "../services/api";

function extractEmployees(raw) {
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.data)) return raw.data;
  if (Array.isArray(raw?.employees)) return raw.employees;
  if (Array.isArray(raw?.items)) return raw.items;
  return [];
}

export default function AkunKaryawanHR() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null); // { type: "success" | "error", message: string }

  // Step 1: Pilih karyawan & konfirmasi reset
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [confirmedReset, setConfirmedReset] = useState(false);

  // Step 2: Form username + password baru 2x
  const [form, setForm] = useState({
    username: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [saving, setSaving] = useState(false);

  function showToast(type, message) {
    setToast({ type, message });
  }

  async function loadEmployees() {
    try {
      setLoading(true);
      const data = await getDataEmployees();
      setEmployees(extractEmployees(data));
    } catch (err) {
      showToast("error", err?.message || "Gagal memuat data karyawan.");
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEmployees();
  }, []);

  function startResetFlow(emp) {
    setSelectedEmp(emp);
    setConfirmedReset(false);
    setShowNewPw(false);
    setShowConfirmPw(false);
    setForm({
      username: emp.username || "",
      newPassword: "",
      confirmPassword: "",
    });
  }

  function closeResetFlow() {
    setSelectedEmp(null);
    setConfirmedReset(false);
    setForm({ username: "", newPassword: "", confirmPassword: "" });
  }

  async function handleSaveReset(e) {
    e.preventDefault();
    if (!selectedEmp) return;

    const cleanUsername = form.username.trim().toLowerCase();
    if (!cleanUsername) {
      showToast("error", "Username wajib diisi.");
      return;
    }
    if (form.newPassword.length < 6) {
      showToast("error", "Password baru minimal 6 karakter.");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      showToast("error", "Konfirmasi password baru tidak sama.");
      return;
    }

    try {
      setSaving(true);

      await updateEmployeeProfile(selectedEmp._id, {
        username: cleanUsername,
        newPassword: form.newPassword,
      });

      showToast(
        "success",
        `Password untuk ${selectedEmp.name} (${cleanUsername}) berhasil direset.`
      );
      closeResetFlow();
      await loadEmployees();
    } catch (err) {
      showToast("error", err?.message || "Gagal mereset password.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Pop-up Toast Melayang dari Atas */}
      <Popup
        message={toast?.message}
        type={toast?.type}
        onClose={() => setToast(null)}
      />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-left">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
            Chandari Heaven • HR •{" "}
            <span className="text-neutral-800">Akun &amp; Akses</span>
          </p>
          <h1 className="mt-1 text-2xl md:text-3xl font-bold text-neutral-900">
            Dashboard HR
          </h1>
        </div>

        <button
          type="button"
          onClick={loadEmployees}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full neu-btn text-xs font-semibold text-neutral-900 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Segarkan</span>
        </button>
      </div>

      <div className="rounded-[32px] neu-raised p-6 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-neutral-300 text-neutral-600">
              <th className="py-3 pr-4">Nama</th>
              <th className="py-3 pr-4">Bagian / Posisi</th>
              <th className="py-3 pr-4">Username</th>
              <th className="py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp._id} className="border-b border-neutral-200/70">
                <td className="py-3 pr-4 font-semibold text-neutral-900">
                  {emp.name}
                </td>
                <td className="py-3 pr-4 text-neutral-700">
                  {emp.division} • {emp.position}
                </td>
                <td className="py-3 pr-4 font-mono text-neutral-900">
                  {emp.username || "-"}
                </td>
                <td className="py-3 text-right">
                  <button
                    type="button"
                    onClick={() => startResetFlow(emp)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full neu-btn text-xs font-semibold text-neutral-900 cursor-pointer"
                  >
                    <KeyRound className="w-3 h-3" />
                    <span>Reset Password</span>
                  </button>
                </td>
              </tr>
            ))}
            {!loading && employees.length === 0 && (
              <tr>
                <td colSpan={4} className="py-8 text-center text-neutral-500">
                  Belum ada data karyawan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Konfirmasi & Form Reset Password */}
      {selectedEmp && (
        <div
          className="fixed inset-0 z-50 bg-neutral-950/60 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeResetFlow();
          }}
        >
          <div className="rounded-[28px] bg-[#f5f2ee] border border-neutral-300 shadow-2xl w-full max-w-md overflow-hidden text-neutral-900">
            <div className="px-6 py-4 bg-white/85 border-b border-neutral-200 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                  Reset Password Karyawan
                </p>
                <h2 className="text-base font-bold text-neutral-900">
                  {selectedEmp.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeResetFlow}
                className="p-2 rounded-full bg-neutral-100 hover:bg-neutral-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!confirmedReset ? (
              <div className="p-6 space-y-5 text-xs">
                <p className="text-neutral-700 leading-relaxed">
                  Apakah Anda yakin ingin mereset password untuk{" "}
                  <span className="font-bold text-neutral-900">
                    {selectedEmp.name}
                  </span>{" "}
                  ({selectedEmp.division} • {selectedEmp.position})?
                </p>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeResetFlow}
                    className="px-4 py-2 rounded-full neu-btn font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmedReset(true)}
                    className="px-5 py-2 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white font-semibold cursor-pointer"
                  >
                    Ya, Lanjutkan
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveReset} className="p-6 space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-neutral-700 mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    value={form.username}
                    onChange={(e) =>
                      setForm({ ...form, username: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-neutral-300 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-neutral-700 mb-1">
                    Password Baru
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPw ? "text" : "password"}
                      required
                      minLength={6}
                      value={form.newPassword}
                      onChange={(e) =>
                        setForm({ ...form, newPassword: e.target.value })
                      }
                      placeholder="Minimal 6 karakter"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-white border border-neutral-300"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPw((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-neutral-900 cursor-pointer"
                    >
                      {showNewPw ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-neutral-700 mb-1">
                    Konfirmasi Password Baru
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPw ? "text" : "password"}
                      required
                      minLength={6}
                      value={form.confirmPassword}
                      onChange={(e) =>
                        setForm({ ...form, confirmPassword: e.target.value })
                      }
                      placeholder="Ulangi password baru"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-white border border-neutral-300"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPw((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-neutral-900 cursor-pointer"
                    >
                      {showConfirmPw ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={closeResetFlow}
                    className="px-4 py-2 rounded-full neu-btn font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-full bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 text-white font-semibold cursor-pointer"
                  >
                    {saving ? "Menyimpan..." : "Simpan Password Baru"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}