import { useEffect, useState } from "react";
import { Trash2, Upload } from "lucide-react";
import Popup, { askConfirm } from "../components/Popup";
import { getDocuments, uploadDocument, deleteDocument } from "../services/chatbotApi";

const ACCESS_LABEL = { all: "Semua", kabag: "Kabag & manajemen", hr: "HR saja" };

const formatDate = (value) =>
  new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default function KnowledgeChatbot() {
  const [docs, setDocs] = useState([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ message: "", type: "success" });

  const fail = (err) => setNotice({ message: err.message, type: "error" });
  const load = () => getDocuments().then(setDocs).catch(fail);

  useEffect(() => {
    load();
  }, []);

  async function handleUpload(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    try {
      const doc = await uploadDocument(new FormData(form));
      form.reset();
      setNotice({ message: `Dokumen "${doc.title}" berhasil diunggah.`, type: "success" });
      await load();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(doc) {
    if (!(await askConfirm(`Hapus dokumen "${doc.title}"?`))) return;
    try {
      await deleteDocument(doc._id);
      await load();
    } catch (err) {
      fail(err);
    }
  }

  const input = "w-full rounded-2xl neu-inset px-3.5 py-2.5 text-xs focus:outline-none";

  return (
    <div className="space-y-5">
      <div className="text-left">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
          Chandari Heaven • HR • <span className="text-neutral-800">Knowledge Chatbot</span>
        </p>
        <h1 className="mt-1 text-2xl md:text-3xl font-bold text-neutral-900">Dashboard HR</h1>
      </div>

      <form onSubmit={handleUpload} className="rounded-[28px] neu-raised p-5 grid gap-3 md:grid-cols-4">
        <input name="title" placeholder="Judul dokumen" required className={input} />
        <select name="access" defaultValue="all" className={input}>
          {Object.entries(ACCESS_LABEL).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <input name="file" type="file" accept=".pdf,.docx,.txt,.md" required className={input} />
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-neutral-900 px-4 py-2.5 text-xs font-semibold text-white inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
        >
          <Upload className="w-4 h-4" /> {busy ? "Mengunggah..." : "Unggah"}
        </button>
      </form>

      <div className="rounded-[28px] neu-raised p-5 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-neutral-300 text-neutral-600">
              <th className="py-3 pr-4">Dokumen</th>
              <th className="py-3 pr-4">Hak Akses</th>
              <th className="py-3 pr-4">Tanggal Unggah</th>
              <th className="py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {docs.map((d) => (
              <tr key={d._id} className="border-b border-neutral-200/70">
                <td className="py-3 pr-4 font-semibold">{d.title}</td>
                <td className="py-3 pr-4">{ACCESS_LABEL[d.access]}</td>
                <td className="py-3 pr-4">{formatDate(d.createdAt)}</td>
                <td className="py-3 text-right">
                  <button type="button" onClick={() => handleDelete(d)} className="rounded-full neu-btn p-2 text-red-800 cursor-pointer" aria-label="Hapus">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {!docs.length && (
              <tr><td colSpan={4} className="py-6 text-center text-neutral-500">Belum ada dokumen.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Popup message={notice.message} type={notice.type} onClose={() => setNotice({ ...notice, message: "" })} />
    </div>
  );
}