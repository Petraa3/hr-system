import { useState } from "react";
import { LogIn, User, Lock } from "lucide-react";
import { loginAccount } from "../services/auth";

export default function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const sessionUser = await loginAccount(username, password);
      onLoginSuccess?.(sessionUser);
    } catch (err) {
      setError(err.message || "Gagal masuk.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="m-auto w-full max-w-md p-8 rounded-[32px] neu-raised space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-3xl bg-neutral-900 text-white font-serif text-2xl font-extrabold shadow-md mb-3">
          HR.
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-neutral-600">
          Chandari Heaven
        </p>
        <h1 className="text-2xl font-bold text-neutral-900 mt-1">
          Masuk ke Sistem HRIS
        </h1>
        <p className="text-xs text-neutral-600 mt-1">
          Gunakan username &amp; password sesuai kedudukan atau akun dari HR.
        </p>
      </div>

      {error && (
        <div className="rounded-2xl neu-inset px-4 py-2.5 text-xs font-semibold text-red-800 text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-neutral-800 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            <span>Username</span>
          </label>
          <input
            type="text"
            required
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="contoh: hr_chandari / kabag_kitchen"
            className="w-full px-4 py-3 rounded-2xl neu-inset text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-neutral-800 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            <span>Password</span>
          </label>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password"
            className="w-full px-4 py-3 rounded-2xl neu-inset text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 px-4 rounded-full bg-neutral-900 hover:bg-neutral-800 disabled:opacity-60 text-white text-sm font-semibold shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          <span>{submitting ? "Memverifikasi..." : "Masuk"}</span>
        </button>
      </form>
    </div>
  );
}