import { useEffect, useState } from "react";
import Popup from "../components/Popup";
import { getSession } from "../services/auth";

const URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/me`;

async function request(options = {}) {
  const res = await fetch(URL, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getSession()?.token || ""}`,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Gagal memuat profil.");
  return data;
}

const FIELDS = [
  ["email", "Email", "email"],
  ["phone", "Nomor Telepon", "tel"],
  ["birthDate", "Tanggal Lahir", "date"],
  ["emergencyContact", "Kontak Darurat", "text"],
  ["originAddress", "Alamat", "text"],
];

export default function ProfilSaya() {
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState({ message: "", type: "success" });

  const fail = (err) => setNotice({ message: err.message, type: "error" });

  useEffect(() => {
    request().then(setData).catch(fail);
  }, []);

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    try {
      setData(await request({ method: "PATCH", body: JSON.stringify(data) }));
      setNotice({ message: "Profil berhasil disimpan.", type: "success" });
    } catch (err) {
      fail(err);
    } finally {
      setSaving(false);
    }
  }

  const popup = (
    <Popup
      message={notice.message}
      type={notice.type}
      onClose={() => setNotice({ ...notice, message: "" })}
    />
  );

  if (!data) {
    return (
      <>
        <p className="text-sm text-neutral-500">Data profil belum dimuat.</p>
        {popup}
      </>
    );
  }

  const info = [
    ["Nama", data.name],
    ["Bagian", data.division],
    ["Posisi", data.position],
    ["Status", data.status],
    ["Gaji per Bulan", `Rp ${Number(data.salary || 0).toLocaleString("id-ID")}`],
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-[32px] neu-raised p-6 space-y-4">
        <h2 className="text-lg font-bold text-neutral-900">Data Pekerjaan</h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {info.map(([label, value]) => (
            <div key={label}>
              <dt className="text-[11px] font-semibold text-neutral-500">{label}</dt>
              <dd className="text-sm font-semibold text-neutral-900">{value || "-"}</dd>
            </div>
          ))}
        </dl>
        <p className="text-[11px] text-neutral-500">Jika ada data yang keliru, hubungi HR.</p>
      </div>

      <form onSubmit={save} className="rounded-[32px] neu-raised p-6 space-y-4">
        <h2 className="text-lg font-bold text-neutral-900">Data Pribadi</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FIELDS.map(([key, label, type]) => (
            <label key={key} className={key === "originAddress" ? "sm:col-span-2" : ""}>
              <span className="block mb-1 text-[11px] font-semibold text-neutral-600">{label}</span>
              <input
                type={type}
                value={data[key] || ""}
                onChange={(e) => setData({ ...data, [key]: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-2xl neu-inset text-xs focus:outline-none"
              />
            </label>
          ))}
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-full bg-neutral-900 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
        >
          {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </form>
      {popup}
    </div>
  );
}