import { useEffect, useState } from "react";
import { KeyRound, RefreshCw, Copy, Check } from "lucide-react";
import { getDataEmployees, resetEmployeePassword } from "../services/api";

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
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [latestCred, setLatestCred] = useState(null);
  const [copied, setCopied] = useState(false);

  async function loadEmployees() {
    try {
      setError("");
      setLoading(true);
      const data = await getDataEmployees();
      setEmployees(extractEmployees(data));
    } catch (err) {
      setError(err?.message || "Gagal memuat data akun karyawan.");
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEmployees();
  }, []);

  async function handleResetPassword(emp) {
    const ok = window.confirm(
      `Buat / reset password sementara untuk ${emp.name}?`
    );
    if (!ok) return;

    try {
      setError("");
      setBusyId(emp._id);
      const res = await resetEmployeePassword(emp._id);
      const creds = res?.credentials || {};
      setLatestCred({
        name: emp.name,
        username: creds.username || emp.username || "-",
        temporaryPassword: creds.temporaryPassword || "-",
      });
      setCopied(false);
      await loadEmployees();
    } catch (err) {
      setError(err?.message || "Gagal mereset password.");
    } finally {
      setBusyId("");
    }
  }

  function handleCopyMessage() {
    if (!latestCred) return;
    const text = [
      `Halo ${latestCred.name}, berikut akun login Portal Karyawan Chandari Heaven:`,
      `• Username: ${latestCred.username}`,
      `• Password sementara: ${latestCred.temporaryPassword}`,
      `Silakan login lalu lengkapi biodata dan ganti password di menu Profil & Biodata Saya.`,
    ].join("\n");

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[32px] neu-raised p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
            Manajemen Akses HR
          </p>
          <h1 className="text-2xl font-bold text-neutral-900 mt-1 flex items-center gap-2">
            <KeyRound className="w-5 h-5" />
            <span>Akun &amp; Akses Karyawan</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={loadEmployees}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full neu-btn text-xs font-semibold cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Segarkan</span>
        </button>
      </div>

      {error && (
        <div className="rounded-2xl neu-inset px-4 py-3 text-xs font-semibold text-red-800">
          {error}
        </div>
      )}

      {latestCred && (
        <div className="rounded-[28px] neu-raised p-5 border border-emerald-900/20 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs space-y-1">
            <p className="font-bold text-emerald-900">
              Akses Login Baru — {latestCred.name}
            </p>
            <p className="text-neutral-700">
              Username:{" "}
              <span className="font-mono font-bold text-neutral-900">
                {latestCred.username}
              </span>{" "}
              • Password sementara:{" "}
              <span className="font-mono font-bold text-neutral-900">
                {latestCred.temporaryPassword}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyMessage}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-900 text-white text-xs font-semibold cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? "Tersalin" : "Salin Pesan WA"}</span>
          </button>
        </div>
      )}

      <div className="rounded-[32px] neu-raised p-6 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-neutral-300 text-neutral-600">
              <th className="py-3 pr-4">Nama</th>
              <th className="py-3 pr-4">Bagian / Posisi</th>
              <th className="py-3 pr-4">Username</th>
              <th className="py-3 pr-4">Status Akun</th>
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
                <td className="py-3 pr-4">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-bold ${
                      emp.username
                        ? emp.mustChangePassword
                          ? "bg-amber-900/10 text-amber-900"
                          : "bg-emerald-900/10 text-emerald-900"
                        : "neu-inset text-neutral-600"
                    }`}
                  >
                    {!emp.username
                      ? "Belum Ada"
                      : emp.mustChangePassword
                        ? "Password Sementara"
                        : "Aktif"}
                  </span>
                </td>
                <td className="py-3 text-right">
                  <button
                    type="button"
                    disabled={busyId === emp._id}
                    onClick={() => handleResetPassword(emp)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full neu-btn text-xs font-semibold text-neutral-900 cursor-pointer"
                  >
                    <KeyRound className="w-3 h-3" />
                    <span>{emp.username ? "Reset Password" : "Buat Akun"}</span>
                  </button>
                </td>
              </tr>
            ))}
            {!loading && employees.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-neutral-500">
                  Belum ada data karyawan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}