import { useEffect, useState } from "react";
import {
  UserPlus,
  Send,
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
  Briefcase,
  GraduationCap,
  Sparkles,
  Users,
} from "lucide-react";

const INITIAL_FORM = {
  position: "",
  headcount: 1,
  gender: "Bebas",
  major: "",
  skills: "",
  urgency: "Normal",
  reason: "",
  jobdesc: "",
};

const STORAGE_KEY_PREFIX = "chandari_hr_job_requests_";

const SEED_REQUESTS = {
  Engineering: [
    {
      id: "REQ-001",
      division: "Engineering",
      position: "Frontend Developer",
      headcount: 1,
      gender: "Bebas",
      major: "S1 Teknik Informatika / Sistem Informasi",
      skills: "React, Tailwind CSS, REST API, Git",
      urgency: "Mendesak",
      reason: "Penambahan beban kerja pengembangan modul internal",
      jobdesc:
        "Membangun antarmuka dashboard web yang responsif dan mengintegrasikan komponen dengan endpoint API.",
      status: "Diproses HR",
      createdAt: "14 Des 2026",
    },
  ],
};

function StatusBadge({ status }) {
  if (status === "Disetujui") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-950 border border-emerald-500/35">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
        <span>{status}</span>
      </span>
    );
  }
  if (status === "Ditolak") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-500/20 text-red-950 border border-red-500/35">
        <XCircle className="w-3.5 h-3.5 text-red-700" />
        <span>{status}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-950 border border-amber-500/35">
      <Clock className="w-3.5 h-3.5 text-amber-700" />
      <span>{status}</span>
    </span>
  );
}

export default function PengajuanKaryawan({ divisionName = "Engineering" }) {
  const storageKey = `${STORAGE_KEY_PREFIX}${divisionName}`;

  const [form, setForm] = useState(INITIAL_FORM);
  const [requests, setRequests] = useState([]);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setRequests(JSON.parse(saved));
      } else {
        setRequests(SEED_REQUESTS[divisionName] || []);
      }
    } catch {
      setRequests([]);
    }
  }, [storageKey, divisionName]);

  function persistRequests(nextList) {
    setRequests(nextList);
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextList));
    } catch {
      // Abaikan jika penyimpanan browser penuh/terbatas
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "headcount" ? Math.max(1, Number(value) || 1) : value,
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!form.position.trim() || !form.jobdesc.trim()) {
      setError("Bagian/posisi yang dibutuhkan dan deskripsi pekerjaan wajib diisi.");
      return;
    }

    const newItem = {
      id: `REQ-${String(Date.now()).slice(-4)}`,
      division: divisionName,
      position: form.position.trim(),
      headcount: Number(form.headcount) || 1,
      gender: form.gender,
      major: form.major.trim() || "Bebas",
      skills: form.skills.trim() || "Sesuai kebutuhan posisi",
      urgency: form.urgency,
      reason: form.reason.trim() || "Penambahan kebutuhan tim divisi",
      jobdesc: form.jobdesc.trim(),
      status: "Menunggu HR",
      createdAt: new Date().toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    const updated = [newItem, ...requests];
    persistRequests(updated);
    setForm(INITIAL_FORM);
    setNotice(`Pengajuan posisi "${newItem.position}" berhasil dikirim ke HR.`);
  }

  function handleDelete(id) {
    const updated = requests.filter((item) => item.id !== id);
    persistRequests(updated);
  }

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
          <span className="px-2.5 py-0.5 rounded-full bg-neutral-900 text-white text-[11px] font-semibold tracking-wide">
            DIVISI {divisionName.toUpperCase()}
          </span>
          <span className="text-xs font-medium text-neutral-800">
            Pengajuan Kebutuhan Karyawan ke HR
          </span>
        </div>

        <span className="text-xs font-semibold text-neutral-800 tabular-nums">
          {requests.length} Pengajuan Tercatat
        </span>
      </div>

      {/* Main Frosted Glass Container */}
      <div className="rounded-[28px] bg-white/38 backdrop-blur-2xl border border-white/50 p-6 md:p-7 space-y-6 shadow-lg">
        {/* Header Editorial */}
        <div className="border-b border-white/40 pb-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-700/80">
            Manpower Requisition
          </p>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-neutral-950 mt-0.5">
            Pengajuan Karyawan Baru
          </h1>
          <p className="text-sm text-neutral-800 mt-1">
            Lengkapi detail kebutuhan bagian, kualifikasi, dan deskripsi pekerjaan untuk dikirim ke tim HR.
          </p>
        </div>

        {/* Notifikasi Sukses / Error */}
        {notice && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/35 text-emerald-950 text-xs font-semibold">
            {notice}
          </div>
        )}
        {error && (
          <div className="p-3.5 rounded-2xl bg-red-500/20 border border-red-500/35 text-red-950 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Form Pengajuan Kebutuhan Karyawan */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white/45 backdrop-blur-xl border border-white/55 p-5 md:p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-neutral-800">
            <UserPlus className="w-4 h-4" />
            <span>Form Permintaan Tambah Karyawan</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-900">
                Bagian / Posisi yang Dibutuhkan *
              </label>
              <input
                type="text"
                name="position"
                value={form.position}
                onChange={handleChange}
                placeholder="Contoh: Backend Developer, Admin Gudang, Staff Operasional"
                className="w-full px-4 py-2.5 rounded-2xl bg-white/70 border border-white/75 text-sm text-neutral-950 placeholder:text-neutral-500 focus:outline-none focus:bg-white/90"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-900">
                Jumlah Orang
              </label>
              <input
                type="number"
                min="1"
                name="headcount"
                value={form.headcount}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-2xl bg-white/70 border border-white/75 text-sm text-neutral-950 tabular-nums focus:outline-none focus:bg-white/90"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-900">
                Jenis Kelamin
              </label>
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-2xl bg-white/70 border border-white/75 text-sm text-neutral-950 focus:outline-none focus:bg-white/90 cursor-pointer"
              >
                <option value="Bebas">Bebas (Laki-laki / Perempuan)</option>
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-900">
                Jurusan / Pendidikan
              </label>
              <input
                type="text"
                name="major"
                value={form.major}
                onChange={handleChange}
                placeholder="Contoh: S1 Informatika, D3 Akuntansi, Bebas"
                className="w-full px-4 py-2.5 rounded-2xl bg-white/70 border border-white/75 text-sm text-neutral-950 placeholder:text-neutral-500 focus:outline-none focus:bg-white/90"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-900">
                Tingkat Urgensi
              </label>
              <select
                name="urgency"
                value={form.urgency}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-2xl bg-white/70 border border-white/75 text-sm text-neutral-950 focus:outline-none focus:bg-white/90 cursor-pointer"
              >
                <option value="Normal">Normal</option>
                <option value="Mendesak">Mendesak</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-900">
                Keterampilan yang Dibutuhkan
              </label>
              <input
                type="text"
                name="skills"
                value={form.skills}
                onChange={handleChange}
                placeholder="Contoh: Node.js, MongoDB, komunikasi tim, ketelitian"
                className="w-full px-4 py-2.5 rounded-2xl bg-white/70 border border-white/75 text-sm text-neutral-950 placeholder:text-neutral-500 focus:outline-none focus:bg-white/90"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-900">
                Alasan Kebutuhan
              </label>
              <input
                type="text"
                name="reason"
                value={form.reason}
                onChange={handleChange}
                placeholder="Contoh: Ekspansi proyek, beban kerja meningkat, pengganti resign"
                className="w-full px-4 py-2.5 rounded-2xl bg-white/70 border border-white/75 text-sm text-neutral-950 placeholder:text-neutral-500 focus:outline-none focus:bg-white/90"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-neutral-900">
              Deskripsi Pekerjaan Lengkap (Jobdesc) *
            </label>
            <textarea
              name="jobdesc"
              rows={4}
              value={form.jobdesc}
              onChange={handleChange}
              placeholder="Tuliskan tanggung jawab utama, tugas harian, target kerja, dan kriteria tambahan untuk HR..."
              className="w-full px-4 py-3 rounded-2xl bg-white/70 border border-white/75 text-sm text-neutral-950 placeholder:text-neutral-500 focus:outline-none focus:bg-white/90"
            />
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold active:scale-[0.97] transition cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kirim Pengajuan ke HR</span>
            </button>
          </div>
        </form>

        {/* Daftar Pengajuan yang Sudah Dikirim */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-800">
            Riwayat Pengajuan Divisi {divisionName}
          </h2>

          {requests.length === 0 ? (
            <div className="rounded-3xl bg-white/45 border border-white/55 p-6 text-center text-sm text-neutral-700">
              Belum ada pengajuan kebutuhan karyawan untuk divisi {divisionName}.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              {requests.map((item) => (
                <div
                  key={item.id}
                  className="rounded-3xl bg-white/48 backdrop-blur-xl border border-white/60 p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-neutral-600 tabular-nums">
                          {item.id} • {item.createdAt}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            item.urgency === "Mendesak"
                              ? "bg-neutral-900 text-white"
                              : "bg-white/70 text-neutral-800"
                          }`}
                        >
                          {item.urgency}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-neutral-950 mt-1">
                        {item.position} ({item.headcount} orang)
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <StatusBadge status={item.status} />
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        title="Hapus pengajuan"
                        className="p-2 rounded-full bg-white/60 hover:bg-red-500/20 text-neutral-800 hover:text-red-900 border border-white/60 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-neutral-800 bg-white/40 rounded-2xl p-3 border border-white/50">
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-neutral-600 shrink-0" />
                      <span>
                        <strong>Gender:</strong> {item.gender}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-3.5 h-3.5 text-neutral-600 shrink-0" />
                      <span>
                        <strong>Jurusan:</strong> {item.major}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-neutral-600 shrink-0" />
                      <span>
                        <strong>Skill:</strong> {item.skills}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-neutral-800 space-y-1">
                    <p className="flex items-center gap-1.5 font-semibold text-neutral-900">
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>Deskripsi Pekerjaan:</span>
                    </p>
                    <p className="text-neutral-800 leading-relaxed whitespace-pre-line">
                      {item.jobdesc}
                    </p>
                    <p className="text-[11px] text-neutral-700 pt-0.5">
                      <strong>Alasan:</strong> {item.reason}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}