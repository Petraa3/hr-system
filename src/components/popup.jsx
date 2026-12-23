import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

const ICONS = {
  success: <CheckCircle2 className="w-7 h-7 text-emerald-700" />,
  error: <XCircle className="w-7 h-7 text-red-700" />,
  confirm: <AlertTriangle className="w-7 h-7 text-amber-700" />,
};

function Box({ type, title, message, children }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
      <div
        role="alertdialog"
        aria-modal="true"
        className="w-full max-w-sm rounded-[28px] bg-[#f5f2ee] p-6 text-center shadow-2xl space-y-3"
      >
        <div className="flex justify-center">{ICONS[type]}</div>
        <h2 className="text-base font-bold text-neutral-900">{title}</h2>
        <p className="text-sm text-neutral-700 break-words">{message}</p>
        <div className="flex justify-center gap-2 pt-2">{children}</div>
      </div>
    </div>
  );
}

const PRIMARY = "px-5 py-2 rounded-full bg-neutral-900 text-white text-xs font-semibold cursor-pointer";

// Notifikasi berhasil / gagal
export default function Popup({ message, type = "success", onClose }) {
  if (!message) return null;
  return createPortal(
    <Box type={type} title={type === "error" ? "Gagal" : "Berhasil"} message={message}>
      <button type="button" autoFocus onClick={onClose} className={PRIMARY}>
        OK
      </button>
    </Box>,
    document.body
  );
}

// Pengganti window.confirm:  const ok = await askConfirm("Yakin?");
export function askConfirm(message) {
  return new Promise((resolve) => {
    const el = document.createElement("div");
    document.body.appendChild(el);
    const root = createRoot(el);
    const answer = (value) => {
      root.unmount();
      el.remove();
      resolve(value);
    };
    root.render(
      <Box type="confirm" title="Konfirmasi" message={message}>
        <button
          type="button"
          autoFocus
          onClick={() => answer(false)}
          className="px-5 py-2 rounded-full border border-neutral-300 bg-white text-xs font-semibold text-neutral-800 cursor-pointer"
        >
          Batal
        </button>
        <button type="button" onClick={() => answer(true)} className={PRIMARY}>
          Ya, lanjutkan
        </button>
      </Box>
    );
  });
}