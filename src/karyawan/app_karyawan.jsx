import { useEffect, useState } from "react";
import {
  User,
  Clock,
  Calendar,
  Wallet,
  LogOut,
  CheckCircle2,
} from "lucide-react";
import {
  createAttendance,
  getAttendance,
  createLeave,
  getLeaves,
  updateEmployeeProfile,
} from "../services/api";

function todayIso() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;
}

function nowTime() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;
}

function formatRupiah(num = 0) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(num) || 0);
}

export default function AppKaryawan({ employee: initialEmployee, onLogout }) {
  const [activeTab, setActiveTab] = useState("profil"); // "profil" | "absensi" | "cuti" | "gaji"
  const [employee, setEmployee] = useState(initialEmployee);
  const [attendanceList, setAttendanceList] = useState([]);
  const [leaveList, setLeaveList] = useState([]);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: initialEmployee?.name || "",
    email: initialEmployee?.email || "",
    phone: initialEmployee?.phone || "",
    originAddress: initialEmployee?.originAddress || "",
    birthDate: initialEmployee?.birthDate || "",
    emergencyContact: initialEmployee?.emergencyContact || "",
    newPassword: "",
  });

  const [leaveForm, setLeaveForm] = useState({
    type: "Cuti",
    startDate: todayIso(),
    endDate: todayIso(),
    reason: "",
  });

  async function loadPersonalData() {
    if (!employee?._id) return;
    try {
      const [att, lv] = await Promise.all([
        getAttendance({ division: employee.division }),
        getLeaves({ division: employee.division }),
      ]);
      const nameLower = String(employee.name || "").toLowerCase();
      setAttendanceList(
        (Array.isArray(att) ? att : []).filter(
          (a) => String(a.employeeName || "").toLowerCase() === nameLower
        )
      );
      setLeaveList(
        (Array.isArray(lv) ? lv : []).filter(
          (l) => String(l.employeeName || "").toLowerCase() === nameLower
        )
      );
    } catch {
      // biarkan list kosong jika endpoint gagal sementara
    }
  }

  useEffect(() => {
    loadPersonalData();
  }, [employee?._id]);

  async function handleSaveProfile(e) {
    e.preventDefault();
    try {
      setError("");
      setMsg("");
      setSaving(true);
      const res = await updateEmployeeProfile(employee._id, profileForm);
      setEmployee(res.employee);
      setProfileForm((p) => ({ ...p, newPassword: "" }));
      setMsg("Biodata berhasil disimpan.");
    } catch (err) {
      setError(err.message || "Gagal menyimpan biodata.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCheckIn() {
    try {
      setError("");
      setMsg("");
      setSaving(true);
      await createAttendance({
        employeeName: employee.name,
        division: employee.division,
        date: todayIso(),
        checkIn: nowTime(),
        method: "portal",
        status: "Hadir",
      });
      setMsg("Absensi hari ini berhasil dicatat.");
      await loadPersonalData();
    } catch (err) {
      setError(err.message || "Gagal mencatat absensi.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitLeave(e) {
    e.preventDefault();
    try {
      setError("");
      setMsg("");
      setSaving(true);
      await createLeave({
        employeeName: employee.name,
        division: employee.division,
        type: leaveForm.type,
        startDate: leaveForm.startDate,
        endDate: leaveForm.endDate,
        reason: leaveForm.reason.trim(),
        status: "Pending",
      });
      setLeaveForm({
        type: "Cuti",
        startDate: todayIso(),
        endDate: todayIso(),
        reason: "",
      });
      setMsg("Pengajuan cuti/izin berhasil dikirim ke HR.");
      await loadPersonalData();
    } catch (err) {
      setError(err.message || "Gagal mengajukan cuti/izin.");
    } finally {
      setSaving(false);
    }
  }

  const navItems = [
    { id: "profil", label: "Profil & Biodata", icon: User },
    { id: "absensi", label: "Absensi", icon: Clock },
    { id: "cuti", label: "Cuti & Izin", icon: Calendar },
    { id: "gaji", label: "Info Gaji", icon: Wallet },
  ];

  return (
    <div className="flex h-full w-full overflow-hidden neu-bg text-neutral-900">
      <aside className="w-64 shrink-0 p-5 flex flex-col justify-between border-r border-neutral-300/60 shadow-[8px_0_24px_rgba(166,154,142,0.28)]">
        <div className="space-y-6">
          <div className="rounded-3xl bg-neutral-900 text-white p-5 shadow-md">
            <span className="text-[10px] font-semibold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-white/15">
              Portal Karyawan
            </span>
            <p className="text-base font-bold mt-3 truncate">{employee?.name}</p>
            <p className="text-[11px] text-white/80 mt-0.5">
              {employee?.division} • {employee?.position}
            </p>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMsg("");
                    setError("");
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-semibold cursor-pointer ${
                    active
                      ? "neu-inset text-neutral-950"
                      : "text-neutral-700 hover:neu-soft"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="w-full py-2.5 px-4 rounded-full neu-btn text-xs font-semibold text-red-800 flex items-center justify-center gap-2 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Keluar</span>
        </button>
      </aside>

      <main className="flex-1 h-full overflow-y-auto p-6 md:p-8 space-y-6">
        {msg && (
          <div className="rounded-2xl neu-inset px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{msg}</span>
          </div>
        )}
        {error && (
          <div className="rounded-2xl neu-inset px-4 py-3 text-xs font-semibold text-red-800">
            {error}
          </div>
        )}

        {activeTab === "profil" && (
          <form
            onSubmit={handleSaveProfile}
            className="rounded-[32px] neu-raised p-6 space-y-4"
          >
            <div>
              <h2 className="text-lg font-bold text-neutral-900">
                Profil &amp; Biodata Saya
              </h2>
              <p className="text-xs text-neutral-500">
                Username login:{" "}
                <span className="font-mono font-bold text-neutral-900">
                  {employee?.username}
                </span>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold mb-1">Nama Lengkap</label>
                <input
                  value={profileForm.name}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, name: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-2xl neu-inset bg-transparent"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Email</label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, email: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-2xl neu-inset bg-transparent"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">No. HP / WA</label>
                <input
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, phone: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-2xl neu-inset bg-transparent"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Tanggal Lahir</label>
                <input
                  type="date"
                  value={profileForm.birthDate}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, birthDate: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-2xl neu-inset bg-transparent"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-semibold mb-1">
                  Alamat / Kota Asal
                </label>
                <input
                  value={profileForm.originAddress}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      originAddress: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-2xl neu-inset bg-transparent"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">
                  Kontak Darurat
                </label>
                <input
                  value={profileForm.emergencyContact}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      emergencyContact: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-2xl neu-inset bg-transparent"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">
                  Ganti Password (opsional)
                </label>
                <input
                  type="password"
                  placeholder="Minimal 6 karakter"
                  value={profileForm.newPassword}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      newPassword: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-2xl neu-inset bg-transparent"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-full bg-neutral-900 text-white text-xs font-semibold cursor-pointer"
            >
              {saving ? "Menyimpan..." : "Simpan Biodata"}
            </button>
          </form>
        )}

        {activeTab === "absensi" && (
          <div className="rounded-[32px] neu-raised p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-neutral-900">
                  Absensi Harian
                </h2>
                <p className="text-xs text-neutral-500">Tanggal {todayIso()}</p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={handleCheckIn}
                className="px-5 py-2.5 rounded-full bg-neutral-900 text-white text-xs font-semibold cursor-pointer"
              >
                Check-In Sekarang
              </button>
            </div>

            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-300 text-neutral-600">
                  <th className="py-2.5 pr-4">Tanggal</th>
                  <th className="py-2.5 pr-4">Jam Masuk</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody>
                {attendanceList.map((a) => (
                  <tr key={a._id} className="border-b border-neutral-200/70">
                    <td className="py-2.5 pr-4 tabular-nums">{a.date}</td>
                    <td className="py-2.5 pr-4 tabular-nums">{a.checkIn || "-"}</td>
                    <td className="py-2.5 font-bold">{a.status}</td>
                  </tr>
                ))}
                {attendanceList.length === 0 && (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-neutral-500">
                      Belum ada riwayat absensi.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "cuti" && (
          <div className="rounded-[32px] neu-raised p-6 space-y-5">
            <h2 className="text-lg font-bold text-neutral-900">
              Pengajuan Cuti &amp; Izin
            </h2>
            <form
              onSubmit={handleSubmitLeave}
              className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs items-end"
            >
              <div>
                <label className="block font-semibold mb-1">Jenis</label>
                <select
                  value={leaveForm.type}
                  onChange={(e) =>
                    setLeaveForm({ ...leaveForm, type: e.target.value })
                  }
                  className="w-full px-3 py-2.5 rounded-2xl neu-inset bg-transparent"
                >
                  <option value="Cuti">Cuti</option>
                  <option value="Izin">Izin</option>
                  <option value="Sakit">Sakit</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Mulai</label>
                <input
                  type="date"
                  value={leaveForm.startDate}
                  onChange={(e) =>
                    setLeaveForm({ ...leaveForm, startDate: e.target.value })
                  }
                  className="w-full px-3 py-2.5 rounded-2xl neu-inset bg-transparent"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Selesai</label>
                <input
                  type="date"
                  value={leaveForm.endDate}
                  onChange={(e) =>
                    setLeaveForm({ ...leaveForm, endDate: e.target.value })
                  }
                  className="w-full px-3 py-2.5 rounded-2xl neu-inset bg-transparent"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="py-2.5 px-4 rounded-full bg-neutral-900 text-white font-semibold cursor-pointer"
              >
                Ajukan
              </button>
              <div className="md:col-span-4">
                <input
                  type="text"
                  required
                  placeholder="Alasan cuti / izin"
                  value={leaveForm.reason}
                  onChange={(e) =>
                    setLeaveForm({ ...leaveForm, reason: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-2xl neu-inset bg-transparent"
                />
              </div>
            </form>

            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-300 text-neutral-600">
                  <th className="py-2.5 pr-4">Jenis</th>
                  <th className="py-2.5 pr-4">Periode</th>
                  <th className="py-2.5 pr-4">Alasan</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody>
                {leaveList.map((l) => (
                  <tr key={l._id} className="border-b border-neutral-200/70">
                    <td className="py-2.5 pr-4 font-semibold">{l.type}</td>
                    <td className="py-2.5 pr-4 tabular-nums">
                      {l.startDate} s/d {l.endDate}
                    </td>
                    <td className="py-2.5 pr-4 text-neutral-600">{l.reason}</td>
                    <td className="py-2.5 font-bold">{l.status}</td>
                  </tr>
                ))}
                {leaveList.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-neutral-500">
                      Belum ada pengajuan cuti/izin.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "gaji" && (
          <div className="rounded-[32px] neu-raised p-6 space-y-3">
            <h2 className="text-lg font-bold text-neutral-900">Info Gaji</h2>
            <p className="text-xs text-neutral-500">
              Nominal gaji pokok aktif (read-only, hanya dapat diubah oleh HR).
            </p>
            <div className="rounded-3xl neu-inset p-6 mt-2">
              <p className="text-xs font-semibold text-neutral-600">
                Gaji Pokok / Bulan
              </p>
              <p className="text-3xl font-bold text-neutral-900 mt-1 tabular-nums">
                {formatRupiah(employee?.salary)}
              </p>
              <p className="text-xs text-neutral-500 mt-2">
                {employee?.division} • {employee?.position}
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}