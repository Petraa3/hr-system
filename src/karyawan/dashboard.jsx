import AbsensiCard from "./AbsensiCard";
import Popup from "../components/Popup";
import { useEffect, useState } from "react";
import { Calendar, Send, User, Clock, LogOut, KeyRound } from "lucide-react";
import ProfilSaya from "./ProfilSaya";
import {
  getAttendance,
  getLeaves,
  createLeave,
} from "../services/api";

const MENU = [
  { id: "profil", label: "Profil Saya", icon: User },
  { id: "kehadiran", label: "Kehadiran", icon: Clock },
  { id: "cuti", label: "Cuti & Izin", icon: Calendar },
];

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function calcDays(start, end) {
  if (!start || !end) return 1;
  const s = new Date(start);
  const e = new Date(end);
  const diff = Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
  return diff > 0 ? diff : 1;
}

export default function KaryawanDashboard({
  user,
  currentEmployeeId,
  onLogout,
  onChangePassword,
}) {
  const [tab, setTab] = useState("kehadiran");
  const employeeName = user?.displayName || "Karyawan";
  const employeeEmail = user?.email || user?.username || "";
  const division =
    ["Kitchen", "Service/Floor", "Facilities & Ambience", "Inventory/Admin"].includes(
      user?.division
    )
      ? user.division
      : "Service/Floor";

  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Form Cuti & Izin
  const [leaveForm, setLeaveForm] = useState({
    type: "Cuti",
    startDate: todayIso(),
    endDate: todayIso(),
    reason: "",
  });
  const [submittingLeave, setSubmittingLeave] = useState(false);

  // Riwayat milik karyawan
  const [myAttendance, setMyAttendance] = useState([]);
  const [myLeaves, setMyLeaves] = useState([]);

  async function loadHistory() {
    try {
      const [attData, leaveData] = await Promise.all([
        getAttendance(),
        getLeaves(),
      ]);

      const lowerName = employeeName.toLowerCase();
      const lowerEmail = employeeEmail.toLowerCase();

      setMyAttendance(
        (Array.isArray(attData) ? attData : []).filter(
          (a) =>
            (lowerEmail && a.employeeEmail?.toLowerCase() === lowerEmail) ||
            a.employeeName?.toLowerCase() === lowerName
        )
      );

      setMyLeaves(
        (Array.isArray(leaveData) ? leaveData : []).filter(
          (l) =>
            (lowerEmail && l.employeeEmail?.toLowerCase() === lowerEmail) ||
            l.employeeName?.toLowerCase() === lowerName
        )
      );
    } catch {
      // biarkan silent agar UI tetap ringan
    }
  }

  useEffect(() => {
    loadHistory();
  }, [employeeEmail, employeeName]);

  async function handleSubmitLeave(e) {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    setSubmittingLeave(true);

    try {
      const durationDays = calcDays(leaveForm.startDate, leaveForm.endDate);
      await createLeave({
        employeeId: currentEmployeeId || user?.employeeId || null,
        employeeName,
        employeeEmail: employeeEmail || `${user?.username || "karyawan"}@local`,
        division,
        type: leaveForm.type,
        startDate: leaveForm.startDate,
        endDate: leaveForm.endDate,
        durationDays,
        reason: leaveForm.reason,
      });

      setStatusMsg(
        `Pengajuan ${leaveForm.type} (${durationDays} hari) berhasil dikirim ke HR.`
      );
      setLeaveForm({
        type: "Cuti",
        startDate: todayIso(),
        endDate: todayIso(),
        reason: "",
      });
      await loadHistory();
    } catch (err) {
      setErrorMsg(err.message || "Gagal mengajukan cuti/izin.");
    } finally {
      setSubmittingLeave(false);
    }
  }

  const activeLabel = MENU.find((m) => m.id === tab).label;

  return (
    <div className="flex h-full w-full overflow-hidden">
      <aside className="w-64 shrink-0 h-full neu-bg shadow-[8px_0_20px_rgba(166,154,142,0.35)]">
        <div className="h-full flex flex-col px-4 py-6">
          <div className="px-4 py-3.5 rounded-3xl bg-neutral-900 text-white mb-6">
            <p className="text-sm font-bold truncate">{employeeName}</p>
            <p className="text-xs text-white/75 truncate">{division}</p>
          </div>

          <nav className="flex-1 space-y-2">
            {MENU.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-semibold cursor-pointer ${
                  tab === id ? "neu-inset text-neutral-950" : "text-neutral-700"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="space-y-3 pt-4 border-t border-neutral-400/25">
            {(user?.passwordChangedCount || 0) < 1 && (
              <button
                type="button"
                onClick={onChangePassword}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full neu-btn text-xs font-semibold cursor-pointer"
              >
                <KeyRound className="w-4 h-4" /> Ganti Password (1x)
              </button>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full neu-btn text-sm font-semibold text-red-800 cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Keluar
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0 h-full overflow-y-auto p-6 md:p-8 space-y-6">
        <div className="text-left">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
            Chandari Heaven • {division} • <span className="text-neutral-800">{activeLabel}</span>
          </p>
          <h1 className="mt-1 text-2xl md:text-3xl font-bold text-neutral-900">
            Dashboard Karyawan
          </h1>
        </div>

        {tab === "profil" && <ProfilSaya />}

      <Popup message={statusMsg} type="success" onClose={() => setStatusMsg("")} />

      <Popup message={errorMsg} type="error" onClose={() => setErrorMsg("")} />

        {tab === "kehadiran" && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            <AbsensiCard
              employeeId={currentEmployeeId || user?.employeeId}
              onSuccess={loadHistory}
            />
        <div className="rounded-[32px] neu-raised p-6 space-y-3">
          <h3 className="text-sm font-bold text-neutral-900">
            Riwayat Absensi Terakhir
          </h3>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {myAttendance.slice(0, 6).map((row) => (
              <div
                key={row._id}
                className="rounded-2xl neu-soft px-4 py-2.5 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-semibold text-neutral-900">
                    {row.date} • Shift {row.shift}
                  </p>
                  <p className="text-neutral-600">
                    Metode: {row.method || "manual"} • Masuk:{" "}
                    {row.checkIn || "-"}
                  </p>
                </div>
                <span className="font-bold text-neutral-900">{row.status}</span>
              </div>
            ))}
            {myAttendance.length === 0 && (
              <p className="text-xs text-neutral-500">
                Belum ada riwayat absensi.
              </p>
            )}
          </div>
        </div>
          </div>
        )}

        {tab === "cuti" && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        {/* Blok 2: Pengajuan Cuti & Izin */}
        <form
          onSubmit={handleSubmitLeave}
          className="rounded-[32px] neu-raised p-6 space-y-4"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-600">
              Formulir Mandiri
            </p>
            <h2 className="text-lg font-bold text-neutral-900 flex items-center gap-2 mt-0.5">
              <Calendar className="w-4 h-4" />
              <span>Ajukan Cuti / Izin</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={leaveForm.type}
              onChange={(e) =>
                setLeaveForm({ ...leaveForm, type: e.target.value })
              }
              className="px-4 py-2.5 rounded-2xl neu-inset text-xs font-semibold text-neutral-900 focus:outline-none"
            >
              <option value="Cuti">Cuti</option>
              <option value="Izin">Izin</option>
              <option value="Sakit">Sakit</option>
            </select>

            <input
              type="date"
              required
              value={leaveForm.startDate}
              onChange={(e) =>
                setLeaveForm({ ...leaveForm, startDate: e.target.value })
              }
              className="px-3 py-2.5 rounded-2xl neu-inset text-xs text-neutral-900 focus:outline-none"
            />

            <input
              type="date"
              required
              value={leaveForm.endDate}
              onChange={(e) =>
                setLeaveForm({ ...leaveForm, endDate: e.target.value })
              }
              className="px-3 py-2.5 rounded-2xl neu-inset text-xs text-neutral-900 focus:outline-none"
            />
          </div>

          <textarea
            rows={3}
            required
            placeholder="Tulis alasan pengajuan cuti/izin..."
            value={leaveForm.reason}
            onChange={(e) =>
              setLeaveForm({ ...leaveForm, reason: e.target.value })
            }
            className="w-full px-4 py-3 rounded-2xl neu-inset text-xs text-neutral-900 placeholder:text-neutral-500 focus:outline-none resize-none"
          />

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-neutral-700 tabular-nums">
              Durasi: {calcDays(leaveForm.startDate, leaveForm.endDate)} hari
            </span>
            <button
              type="submit"
              disabled={submittingLeave}
              className="px-5 py-2.5 rounded-full bg-neutral-900 hover:bg-neutral-800 disabled:opacity-60 text-white text-xs font-semibold shadow-md inline-flex items-center gap-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submittingLeave ? "Mengirim..." : "Kirim ke HR"}</span>
            </button>
          </div>
        </form>
        <div className="rounded-[32px] neu-raised p-6 space-y-3">
          <h3 className="text-sm font-bold text-neutral-900">
            Status Pengajuan Cuti / Izin
          </h3>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {myLeaves.slice(0, 6).map((row) => (
              <div
                key={row._id}
                className="rounded-2xl neu-soft px-4 py-2.5 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-semibold text-neutral-900">
                    {row.type} • {row.startDate} s/d {row.endDate}
                  </p>
                  <p className="text-neutral-600 truncate max-w-xs">
                    {row.reason || "-"}
                  </p>
                </div>
                <span className="font-bold text-neutral-900">{row.status}</span>
              </div>
            ))}
            {myLeaves.length === 0 && (
              <p className="text-xs text-neutral-500">
                Belum ada pengajuan cuti/izin.
              </p>
            )}
          </div>
        </div>
          </div>
        )}
      </main>
    </div>
  );
}