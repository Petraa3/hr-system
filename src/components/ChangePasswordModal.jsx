import { useState } from "react";
import { KeyRound, Lock, X } from "lucide-react";
import { changePasswordOnce } from "../services/auth";

export default function ChangePasswordModal({
  user,
  forced = false,
  onClose,
  onSuccess,
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const usedQuota = (user?.passwordChangedCount || 0) >= 1;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) {
      setError("Konfirmasi password baru tidak sama.");
      return;
    }

    setSubmitting(true);
    try {
      const updated = await changePasswordOnce(
        user.id,
        currentPassword,
        newPassword
      );
      onSuccess?.(updated);
    } catch (err) {
      setError(err.message || "Gagal mengganti password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/35 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-[32px] neu-raised p-6 md:p-7 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-600 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5" />
              <span>Keamanan Akun</span>
            </p>
            <h2 className="text-xl font-bold text-neutral-900 mt-1">
              Ganti Password (1x Kesempatan)
            </h2>
          </div>
          {!forced && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full neu-btn text-neutral-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {usedQuota ? (
          <div className="rounded-2xl neu-inset p-4 text-xs font-semibold text-neutral-800 space-y-2">
            <p className="flex items-center gap-1.5 text-amber-800">
              <Lock className="w-4 h-4" />
              <span>Kuota ganti password mandiri sudah digunakan.</span>
            </p>
            <p className="text-neutral-600 font-normal">
              Silakan hubungi HR untuk mereset atau menerbitkan kredensial baru.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {error && (
              <div className="rounded-2xl neu-inset px-3.5 py-2.5 text-xs font-semibold text-red-800">
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold text-neutral-800">
                Password Awal dari HR
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl neu-inset text-sm text-neutral-900 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-neutral-800">
                Password Baru (min. 6 karakter)
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl neu-inset text-sm text-neutral-900 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-neutral-800">
                Ulangi Password Baru
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl neu-inset text-sm text-neutral-900 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-neutral-900 hover:bg-neutral-800 disabled:opacity-60 text-white text-sm font-semibold shadow-md transition cursor-pointer"
            >
              {submitting ? "Menyimpan..." : "Simpan Password Permanen"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}