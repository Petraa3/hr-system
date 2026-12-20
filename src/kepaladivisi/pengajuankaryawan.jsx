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
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold neu-inset text-emerald-800">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
        <span>{status}</span>
      </span>
    );
  }
  if (status === "Ditolak") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold neu-inset text-red-800">
        <XCircle className="w-3.5 h-3.5 text-red-700" />
        <span>{status}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold neu-inset text-amber-800">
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
      setError(
        "Bagian/posisi yang dibutuhkan dan deskripsi pekerjaan wajib diisi."
      );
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
    setNotice(
      `Pengajuan posisi "${newItem.position}" berhasil dikirim ke HR.`
    );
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
      {/* Top Bar */}
      <div className="rounded-full neu-soft px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-neutral-900 text-white text-[11px] font-semibold tracking-wide">
            DIVISI {divisionName.toUpperCase()}
          </span>
          <span className="text-xs font-semibold text-neutral-700">
            Pengajuan Kebutuhan Karyawan ke HR
          </span>
        </div>

        <span className="text-xs font-semibold text-neutral-700 tabular-nums">
          {requests.length} Pengajuan Tercatat
        </span>
      </div>

      {/* Main Container */}
      <div className="rounded-[32px] neu-raised p-6 md:p-7 space-y-6">
        <div className="border-b border-neutral-400/25 pb-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-600">
            Manpower Requisition
          </p>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-neutral-900 mt-0.5">
            Pengajuan Karyawan Baru
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Lengkapi detail kebutuhan bagian, kualifikasi, dan deskripsi
            pekerjaan untuk dikirim ke tim HR.
          </p>
        </div>

        {notice && (
          <div className="p-3.5 rounded-2xl neu-inset text-emerald-800 text-xs font-semibold">
            {notice}
          </div>
        )}
        {error && (
          <div className="p-3.5 rounded-2xl neu-inset text-red-800 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl neu-soft p-5 md:p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-neutral-700">
            <UserPlus className="w-4 h-4" />
            <span>Form Permintaan Tambah Karyawan</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-800">
                Bagian / Posisi yang Dibutuhkan *
              </label>
              <input
                type="text"
                name="position"
                value={form.position}
                onChange={handleChange}
                placeholder="Contoh: Backend Developer, Admin Gudang, Staff Operasional"
                className="w-full px-4 py-2.5 rounded-2xl neu-inset text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-800">
                Jumlah Orang
              </label>
              <input
                type="number"
                min="1"
                name="headcount"
                value={form.headcount}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-2xl neu-inset text-sm text-neutral-900 tabular-nums focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-800">
                Jenis Kelamin
              </label>
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-2xl neu-inset text-sm text-neutral-900 focus:outline-none cursor-pointer"
              >
                <option value="Bebas">Bebas (Laki-laki / Perempuan)</option>
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-800">
                Jurusan / Pendidikan
              </label>
              <input
                type="text"
                name="major"
                value={form.major}
                onChange={handleChange}
                placeholder="Contoh: S1 Informatika, D3 Akuntansi, Bebas"
                className="w-full px-4 py-2.5 rounded-2xl neu-inset text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-800">
                Tingkat Urgensi
              </label>
              <select
                name="urgency"
                value={form.urgency}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-2xl neu-inset text-sm text-neutral-900 focus:outline-none cursor-pointer"
              >
                <option value="Normal">Normal</option>
                <option value="Mendesak">Mendesak</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-800">
                Keterampilan yang Dibutuhkan
              </label>
              <input
                type="text"
                name="skills"
                value={form.skills}
                onChange={handleChange}
                placeholder="Contoh: Node.js, MongoDB, komunikasi tim, ketelitian"
                className="w-full px-4 py-2.5 rounded-2xl neu-inset text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-800">
                Alasan Kebutuhan
              </label>
              <input
                type="text"
                name="reason"
                value={form.reason}
                onChange={handleChange}
                placeholder="Contoh: Ekspansi proyek, beban kerja meningkat, pengganti resign"
                className="w-full px-4 py-2.5 rounded-2xl neu-inset text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-neutral-800">
              Deskripsi Pekerjaan Lengkap (Jobdesc) *
            </label>
            <textarea
              name="jobdesc"
              rows={4}
              value={form.jobdesc}
              onChange={handleChange}
              placeholder="Tuliskan tanggung jawab utama, tugas harian, target kerja, dan kriteria tambahan untuk HR..."
              className="w-full px-4 py-3 rounded-2xl neu-inset text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold shadow-md active:scale-[0.98] transition cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kirim Pengajuan ke HR</span>
            </button>
          </div>
        </form>

        {/* Riwayat */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-700">
            Riwayat Pengajuan Divisi {divisionName}
          </h2>

          {requests.length === 0 ? (
            <div className="rounded-3xl neu-inset p-6 text-center text-sm text-neutral-600">
              Belum ada pengajuan kebutuhan karyawan untuk divisi{" "}
              {divisionName}.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {requests.map((item) => (
                <div
                  key={item.id}
                  className="rounded-3xl neu-soft p-5 space-y-3"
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
                              : "neu-inset text-neutral-800"
                          }`}
                        >
                          {item.urgency}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-neutral-900 mt-1">
                        {item.position} ({item.headcount} orang)
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <StatusBadge status={item.status} />
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        title="Hapus pengajuan"
                        className="p-2 rounded-full neu-btn text-neutral-700 hover:text-red-800 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-neutral-800 neu-inset rounded-2xl p-3">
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
                    <p className="text-neutral-700 leading-relaxed whitespace-pre-line">
                      {item.jobdesc}
                    </p>
                    <p className="text-[11px] text-neutral-600 pt-0.5">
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