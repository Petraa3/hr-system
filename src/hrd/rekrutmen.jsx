import Popup, { askConfirm } from "../components/Popup";
import { useEffect, useState } from "react";
import {
  Check,
  Trash2,
  RefreshCw,
  Minus,
  Plus,
  Users,
  UserPlus,
  Briefcase,
  X,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  getRecruitment,
  updateRecruitment,
  approveRecruitment,
  rejectRecruitment,
  addRecruitmentCandidate,
  updateRecruitmentCandidate,
  onboardRecruitmentCandidate,
} from "../services/api";

const STAGES = [
  "Screening",
  "Interview",
  "Negotiation",
  "Accepted",
  "Rejected",
];

function formatRupiah(value) {
  return `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
}

function suggestUsername(name = "") {
  return (
    String(name)
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .trim()
      .replace(/\s+/g, ".") || "karyawan"
  );
}

export default function RekrutmenPage({ onDataChange, onGoEmployees }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  // Modal Pipeline Kandidat, Diskusi Gaji & Onboarding
  const [activeJobId, setActiveJobId] = useState(null);
  const [candForm, setCandForm] = useState({
    name: "",
    phone: "",
    offeredSalary: "",
    stage: "Screening",
    notes: "",
  });
  const [salaryDrafts, setSalaryDrafts] = useState({});

  // Modal Form Onboarding Karyawan Baru
  const [onboardingTarget, setOnboardingTarget] = useState(null); // { job, cand }
  const [onboardForm, setOnboardForm] = useState({
    name: "",
    originAddress: "",
    email: "",
    phone: "",
    salary: "",
    username: "",
    password: "",
  });
  const [showOnboardPassword, setShowOnboardPassword] = useState(false);

  const activeJob = items.find((row) => row._id === activeJobId) || null;

  function syncSalaryDrafts(list) {
    const next = {};
    for (const job of list) {
      for (const c of job.candidates || []) {
        next[c._id] = String(c.offeredSalary ?? 0);
      }
    }
    setSalaryDrafts(next);
  }

  async function load() {
    try {
      setError("");
      setLoading(true);
      const data = await getRecruitment();
      const list = Array.isArray(data) ? data : [];
      setItems(list);
      syncSalaryDrafts(list);
    } catch (err) {
      setError(err.message || "Gagal memuat data rekrutmen.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const openItems = items.filter((row) => row.status === "Open");
  const activePipelineItems = items.filter((row) => row.status !== "Open");

  async function handleAdjustHeadcount(row, delta) {
    const current = Number(row.headcountNeeded) || 1;
    const hired = Number(row.hiredCount) || 0;
    const nextCount = current + delta;
    if (nextCount < Math.max(1, hired)) return;

    const actionLabel = delta > 0 ? "Tambah" : "Kurangi";
    const ok = await askConfirm(
      `${actionLabel} jumlah ${row.position} (${row.division}) dari ${current} menjadi ${nextCount} orang?`
    );
    if (!ok) return;

    try {
      setError("");
      setInfo("");
      setBusyId(row._id);

      await updateRecruitment(row._id, { headcountNeeded: nextCount });
      setInfo(
        `Jumlah ${row.position} (${row.division}) diubah menjadi ${nextCount} orang.`
      );
      await load();
      onDataChange?.();
    } catch (err) {
      setError(err.message || "Gagal mengubah jumlah.");
    } finally {
      setBusyId("");
    }
  }

  async function handleApprove(row) {
    const ok = await askConfirm(
      `Setujui kebutuhan rekrutmen ${row.position} (${row.headcountNeeded} orang) untuk bagian ${row.division}?`
    );
    if (!ok) return;

    try {
      setError("");
      setInfo("");
      setBusyId(row._id);

      await approveRecruitment(row._id);
      setInfo(
        `Kebutuhan ${row.position} (${row.division}) disetujui. Silakan kelola kandidat & diskusi gaji.`
      );
      await load();
      onDataChange?.();
    } catch (err) {
      setError(err.message || "Gagal approve rekrutmen.");
    } finally {
      setBusyId("");
    }
  }

  async function handleDelete(row) {
    const ok = await askConfirm(
      `Hapus pengajuan ${row.position} dari bagian ${row.division}?`
    );
    if (!ok) return;

    try {
      setError("");
      setInfo("");
      setBusyId(row._id);

      await rejectRecruitment(row._id);
      if (activeJobId === row._id) setActiveJobId(null);
      setInfo(`Pengajuan ${row.position} (${row.division}) telah dihapus.`);
      await load();
      onDataChange?.();
    } catch (err) {
      setError(err.message || "Gagal menghapus pengajuan.");
    } finally {
      setBusyId("");
    }
  }

  async function handleAddCandidate(e) {
    e.preventDefault();
    if (!activeJob) return;

    try {
      setError("");
      setInfo("");
      setBusyId(activeJob._id);

      await addRecruitmentCandidate(activeJob._id, {
        name: candForm.name.trim(),
        phone: candForm.phone.trim(),
        offeredSalary: Number(candForm.offeredSalary) || 0,
        stage: candForm.stage,
        notes: candForm.notes.trim(),
      });

      setCandForm({
        name: "",
        phone: "",
        offeredSalary: "",
        stage: "Screening",
        notes: "",
      });
      setInfo(`Kandidat baru ditambahkan ke ${activeJob.position}.`);
      await load();
    } catch (err) {
      setError(err.message || "Gagal menambah kandidat.");
    } finally {
      setBusyId("");
    }
  }

  async function handleUpdateCandidate(jobId, candidateId, patch) {
    try {
      setError("");
      setInfo("");
      setBusyId(candidateId);

      await updateRecruitmentCandidate(jobId, candidateId, patch);
      setInfo("Data kandidat / diskusi gaji diperbarui.");
      await load();
    } catch (err) {
      setError(err.message || "Gagal memperbarui kandidat.");
    } finally {
      setBusyId("");
    }
  }

  function openOnboardingModal(job, cand) {
    const agreedSalary = Number(salaryDrafts[cand._id] ?? cand.offeredSalary) || 0;
    setOnboardingTarget({ job, cand });
    setShowOnboardPassword(false);
    setOnboardForm({
      name: cand.name || "",
      originAddress: "",
      email: "",
      phone: cand.phone || "",
      salary: String(agreedSalary),
      username: suggestUsername(cand.name),
      password: "",
    });
  }

  async function handleSubmitOnboarding(e) {
    e.preventDefault();
    if (!onboardingTarget) return;

    const { job, cand } = onboardingTarget;
    const cleanName = onboardForm.name.trim();
    const cleanUsername = onboardForm.username.trim().toLowerCase();
    const cleanPassword = onboardForm.password;
    const finalSalary = Math.max(0, Number(onboardForm.salary) || 0);

    if (!cleanName || !cleanUsername) {
      setError("Nama lengkap dan username wajib diisi.");
      return;
    }
    if (cleanPassword.length < 6) {
      setError("Password akun karyawan minimal 6 karakter.");
      return;
    }

    try {
      setError("");
      setInfo("");
      setBusyId(cand._id);

      const res = await onboardRecruitmentCandidate(job._id, {
        candidateId: cand._id,
        name: cleanName,
        originAddress: onboardForm.originAddress.trim(),
        email: onboardForm.email.trim(),
        phone: onboardForm.phone.trim(),
        salary: finalSalary,
        username: cleanUsername,
        password: cleanPassword,
      });

      setOnboardingTarget(null);
      setInfo(
        res?.message ||
          `${cleanName} berhasil di-onboarding sebagai ${job.position} (${job.division}).`
      );
      await load();
      onDataChange?.();
    } catch (err) {
      setError(err.message || "Gagal onboarding kandidat.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-left">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
            Chandari Heaven • HR • <span className="text-neutral-800">Rekrutmen</span>
          </p>
          <h1 className="mt-1 text-2xl md:text-3xl font-bold text-neutral-900">
            Dashboard HR
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {onGoEmployees && (
            <button
              type="button"
              onClick={onGoEmployees}
              className="px-4 py-2 rounded-full neu-btn text-xs font-semibold text-neutral-900 cursor-pointer"
            >
              Lihat Data Karyawan
            </button>
          )}
          <button
            type="button"
            onClick={load}
            className="p-2.5 rounded-full neu-btn text-neutral-900 cursor-pointer"
            title="Segarkan Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      <Popup message={info} type="success" onClose={() => setInfo("")} />

      <Popup message={error} type="error" onClose={() => setError("")} />

      {/* Tabel 1: Permintaan Masuk dari Kepala Bagian */}
      <div className="rounded-[32px] neu-raised p-6 space-y-4 overflow-x-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-neutral-900">
            Permintaan Masuk (Menunggu Approve Kebutuhan)
          </h2>
          <span className="px-3 py-1 rounded-full neu-inset text-[11px] font-bold text-neutral-800 tabular-nums">
            {openItems.length} permintaan
          </span>
        </div>

        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-neutral-300 text-neutral-600">
              <th className="py-3 pr-4">Bagian</th>
              <th className="py-3 pr-4">Posisi</th>
              <th className="py-3 pr-4">Jumlah</th>
              <th className="py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {openItems.map((row) => {
              const isBusy = busyId === row._id;
              const currentCount = Number(row.headcountNeeded) || 1;
              return (
                <tr key={row._id} className="border-b border-neutral-200/70">
                  <td className="py-3 pr-4 font-semibold text-neutral-900">
                    {row.division}
                  </td>
                  <td className="py-3 pr-4 font-semibold text-neutral-900 min-w-[220px]">
                    {row.position}
                    <span className="mt-1 block text-[11px] font-normal text-neutral-600 whitespace-pre-line break-words">
                      Alasan: {row.notes || "-"}
                    </span>
                    <span className="block text-[11px] font-normal text-neutral-500">
                      Diajukan oleh: {row.requestedBy || "Kepala Bagian"}
                    </span>
                  </td>
                  <td className="py-3 pr-4 tabular-nums">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy || currentCount <= 1}
                        onClick={() => handleAdjustHeadcount(row, -1)}
                        className="p-1 rounded-full neu-btn disabled:opacity-40 text-neutral-900 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="min-w-[54px] text-center font-semibold text-neutral-900">
                        {currentCount} orang
                      </span>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleAdjustHeadcount(row, 1)}
                        className="p-1 rounded-full neu-btn disabled:opacity-40 text-neutral-900 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleApprove(row)}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 text-white font-semibold cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(row)}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full neu-btn disabled:opacity-50 text-red-800 font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </td>
                </tr>
              );
            })}
            {!loading && openItems.length === 0 && (
              <tr>
                <td colSpan={4} className="py-6 text-center text-neutral-500">
                  Tidak ada permintaan baru menunggu approve.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Tabel 2: Pipeline Rekrutmen Aktif */}
      <div className="rounded-[32px] neu-raised p-6 space-y-4 overflow-x-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-neutral-900">
            Pipeline Kandidat &amp; Onboarding
          </h2>
          <span className="px-3 py-1 rounded-full neu-inset text-[11px] font-bold text-neutral-800 tabular-nums">
            {activePipelineItems.length} lowongan
          </span>
        </div>

        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-neutral-300 text-neutral-600">
              <th className="py-3 pr-4">Bagian</th>
              <th className="py-3 pr-4">Posisi</th>
              <th className="py-3 pr-4">Kuota Terisi</th>
              <th className="py-3 pr-4">Kandidat</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {activePipelineItems.map((row) => {
              const hired = Number(row.hiredCount || 0);
              const needed = Number(row.headcountNeeded || 1);
              const candCount = (row.candidates || []).length;
              const isFulfilled = row.status === "Fulfilled" || hired >= needed;

              return (
                <tr key={row._id} className="border-b border-neutral-200/70">
                  <td className="py-3 pr-4 font-semibold text-neutral-900">
                    {row.division}
                  </td>
                  <td className="py-3 pr-4 font-semibold text-neutral-900 min-w-[220px]">
                    {row.position}
                    <span className="mt-1 block text-[11px] font-normal text-neutral-600 whitespace-pre-line break-words">
                      Alasan: {row.notes || "-"}
                    </span>
                    <span className="block text-[11px] font-normal text-neutral-500">
                      Diajukan oleh: {row.requestedBy || "Kepala Bagian"}
                    </span>
                  </td>
                  <td className="py-3 pr-4 tabular-nums font-semibold">
                    {hired} / {needed} orang
                  </td>
                  <td className="py-3 pr-4 tabular-nums">
                    {candCount} kandidat
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold ${
                        isFulfilled
                          ? "bg-emerald-900/10 text-emerald-900"
                          : "bg-neutral-900/10 text-neutral-900"
                      }`}
                    >
                      {isFulfilled ? "Fulfilled" : "Approved"}
                    </span>
                  </td>
                  <td className="py-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setActiveJobId(row._id)}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white font-semibold cursor-pointer"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Kandidat &amp; Gaji</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyId === row._id}
                      onClick={() => handleDelete(row)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full neu-btn text-red-800 font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </td>
                </tr>
              );
            })}
            {!loading && activePipelineItems.length === 0 && (
              <tr>
                <td colSpan={6} className="py-6 text-center text-neutral-500">
                  Belum ada pengajuan yang di-approve.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Kandidat, Diskusi Gaji & Onboarding */}
      {activeJob && (
        <div
          className="fixed inset-0 z-50 bg-neutral-950/55 flex items-center justify-center p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveJobId(null);
          }}
        >
          <div className="rounded-[28px] bg-[#f5f2ee] border border-neutral-300 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden text-neutral-900">
            <div className="px-6 py-4 bg-white/85 border-b border-neutral-200 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>
                    {activeJob.division} • Kuota{" "}
                    {activeJob.hiredCount || 0}/{activeJob.headcountNeeded}
                  </span>
                </p>
                <h3 className="text-lg font-bold text-neutral-900">
                  Kandidat &amp; Diskusi Gaji | {activeJob.position}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveJobId(null)}
                className="p-2 rounded-full bg-neutral-100 hover:bg-neutral-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              <form
                onSubmit={handleAddCandidate}
                className="rounded-2xl bg-white border border-neutral-200 p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
              >
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                    Nama Kandidat
                  </label>
                  <input
                    type="text"
                    required
                    value={candForm.name}
                    onChange={(e) =>
                      setCandForm({ ...candForm, name: e.target.value })
                    }
                    placeholder="Nama lengkap"
                    className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                    Diskusi Gaji (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={candForm.offeredSalary}
                    onChange={(e) =>
                      setCandForm({
                        ...candForm,
                        offeredSalary: e.target.value,
                      })
                    }
                    placeholder="3500000"
                    className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                    Tahap
                  </label>
                  <select
                    value={candForm.stage}
                    onChange={(e) =>
                      setCandForm({ ...candForm, stage: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs bg-white"
                  >
                    {STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={busyId === activeJob._id}
                  className="py-2 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Tambah</span>
                </button>
              </form>

              <div className="space-y-2.5">
                {(activeJob.candidates || []).map((cand) => {
                  const isOnboarded = Boolean(cand.hiredEmployeeId);
                  const draftSalary =
                    salaryDrafts[cand._id] ?? String(cand.offeredSalary ?? 0);

                  return (
                    <div
                      key={cand._id}
                      className="rounded-2xl bg-white border border-neutral-200 p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-[160px]">
                        <p className="font-bold text-neutral-900">
                          {cand.name}
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          {isOnboarded
                            ? "Sudah menjadi Karyawan Aktif"
                            : "Belum di-onboarding"}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          disabled={isOnboarded || busyId === cand._id}
                          value={draftSalary}
                          onChange={(e) =>
                            setSalaryDrafts((prev) => ({
                              ...prev,
                              [cand._id]: e.target.value,
                            }))
                          }
                          className="w-32 px-3 py-1.5 rounded-xl border border-neutral-300 tabular-nums"
                          title="Gaji hasil diskusi"
                        />

                        <select
                          disabled={isOnboarded || busyId === cand._id}
                          value={cand.stage}
                          onChange={(e) =>
                            handleUpdateCandidate(activeJob._id, cand._id, {
                              stage: e.target.value,
                              offeredSalary: Number(draftSalary) || 0,
                            })
                          }
                          className="px-3 py-1.5 rounded-xl border border-neutral-300 bg-white font-semibold"
                        >
                          {STAGES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>

                        {!isOnboarded && (
                          <button
                            type="button"
                            disabled={busyId === cand._id}
                            onClick={() =>
                              handleUpdateCandidate(activeJob._id, cand._id, {
                                offeredSalary: Number(draftSalary) || 0,
                              })
                            }
                            className="px-3 py-1.5 rounded-xl border border-neutral-300 hover:bg-neutral-100 font-semibold cursor-pointer"
                          >
                            Simpan Gaji
                          </button>
                        )}

                        {isOnboarded ? (
                          <span className="px-3 py-1.5 rounded-full bg-emerald-900/10 text-emerald-900 font-bold">
                            Onboarded
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={
                              busyId === cand._id ||
                              cand.stage !== "Accepted" ||
                              (activeJob.hiredCount || 0) >=
                                (activeJob.headcountNeeded || 1)
                            }
                            onClick={() => openOnboardingModal(activeJob, cand)}
                            className="px-3.5 py-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 disabled:opacity-40 text-white font-semibold cursor-pointer"
                            title={
                              cand.stage !== "Accepted"
                                ? "Set tahap ke Accepted dulu"
                                : "Isi form onboarding karyawan"
                            }
                          >
                            Onboarding
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {(activeJob.candidates || []).length === 0 && (
                  <p className="text-center text-xs text-neutral-500 py-6">
                    Belum ada kandidat untuk posisi ini. Tambahkan kandidat di
                    atas.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Form Onboarding Karyawan Baru */}
      {onboardingTarget && (
        <div
          className="fixed inset-0 z-[60] bg-neutral-950/65 flex items-center justify-center p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOnboardingTarget(null);
          }}
        >
          <form
            onSubmit={handleSubmitOnboarding}
            className="rounded-[28px] bg-[#f5f2ee] border border-neutral-300 shadow-2xl w-full max-w-xl overflow-hidden text-neutral-900"
          >
            <div className="px-6 py-4 bg-white/85 border-b border-neutral-200 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                  Onboarding Karyawan Baru
                </p>
                <h3 className="text-lg font-bold text-neutral-900">
                  {onboardingTarget.job.division} | {" "}
                  {onboardingTarget.job.position}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOnboardingTarget(null)}
                className="p-2 rounded-full bg-neutral-100 hover:bg-neutral-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-neutral-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={onboardForm.name}
                  onChange={(e) =>
                    setOnboardForm({ ...onboardForm, name: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-neutral-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-neutral-700 mb-1">
                  Bagian 
                </label>
                <input
                  type="text"
                  readOnly
                  value={onboardingTarget.job.division}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-100 border border-neutral-300 text-neutral-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-neutral-700 mb-1">
                  Posisi
                </label>
                <input
                  type="text"
                  readOnly
                  value={onboardingTarget.job.position}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-100 border border-neutral-300 text-neutral-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-neutral-700 mb-1">
                  Asal / Alamat
                </label>
                <input
                  type="text"
                  value={onboardForm.originAddress}
                  onChange={(e) =>
                    setOnboardForm({
                      ...onboardForm,
                      originAddress: e.target.value,
                    })
                  }
                  placeholder="Contoh: Yogyakarta"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-neutral-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-neutral-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={onboardForm.email}
                  onChange={(e) =>
                    setOnboardForm({ ...onboardForm, email: e.target.value })
                  }
                  placeholder="nama@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-neutral-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-neutral-700 mb-1">
                  No. HP / WA
                </label>
                <input
                  type="text"
                  value={onboardForm.phone}
                  onChange={(e) =>
                    setOnboardForm({ ...onboardForm, phone: e.target.value })
                  }
                  placeholder="08xxxxxxxxxx"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-neutral-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-neutral-700 mb-1">
                  Gaji Pokok / Bulan (Rp)
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={onboardForm.salary}
                  onChange={(e) =>
                    setOnboardForm({ ...onboardForm, salary: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-neutral-300 tabular-nums"
                />
              </div>

              <div>
                <label className="block font-semibold text-neutral-700 mb-1">
                  Username Login
                </label>
                <input
                  type="text"
                  required
                  value={onboardForm.username}
                  onChange={(e) =>
                    setOnboardForm({ ...onboardForm, username: e.target.value })
                  }
                  placeholder="contoh: pet"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-neutral-300 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-neutral-700 mb-1">
                  Password Awal
                </label>
                <div className="relative">
                  <input
                    type={showOnboardPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={onboardForm.password}
                    onChange={(e) =>
                      setOnboardForm({
                        ...onboardForm,
                        password: e.target.value,
                      })
                    }
                    placeholder="Minimal 6 karakter"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-white border border-neutral-300"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOnboardPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-neutral-900 cursor-pointer"
                    title={showOnboardPassword ? "Sembunyikan" : "Tampilkan"}
                  >
                    {showOnboardPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-white/85 border-t border-neutral-200 flex items-center justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setOnboardingTarget(null)}
                className="px-4 py-2 rounded-full neu-btn font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={busyId === onboardingTarget.cand._id}
                className="px-5 py-2 rounded-full bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 text-white font-semibold cursor-pointer"
              >
                {busyId === onboardingTarget.cand._id
                  ? "Menyimpan..."
                  : "Simpan & Onboarding"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}