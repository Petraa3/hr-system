import { useEffect, useRef, useState } from "react";
import { MapPin, Camera, Send, CheckCircle2 } from "lucide-react";
import Popup from "../components/Popup";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function AbsensiCard({ employeeId, onSuccess }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [shift, setShift] = useState("Pagi");
  const [location, setLocation] = useState(null);
  const [selfie, setSelfie] = useState("");
  const [cameraOn, setCameraOn] = useState(false);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState({ message: "", type: "success" });

  const fail = (message) => setNotice({ message, type: "error" });

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  }

  // Matikan kamera saat pindah halaman
  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), []);

  // Pasang gambar kamera setelah elemen <video> muncul
  useEffect(() => {
    if (cameraOn && videoRef.current) videoRef.current.srcObject = streamRef.current;
  }, [cameraOn]);

  function getLocation() {
    if (!navigator.geolocation) return fail("Browser tidak mendukung lokasi.");
    setBusy("lokasi");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocation({
          lat: coords.latitude,
          lng: coords.longitude,
          accuracy: Math.round(coords.accuracy),
        });
        setBusy("");
      },
      () => {
        setBusy("");
        fail("Lokasi gagal diambil. Izinkan akses lokasi di browser.");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }

  async function startCamera() {
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });
      setSelfie("");
      setCameraOn(true);
    } catch {
      fail("Kamera tidak bisa dibuka. Izinkan akses kamera di browser.");
    }
  }

  function takePhoto() {
    const video = videoRef.current;
    if (!video?.videoWidth) return fail("Kamera belum siap, coba sebentar lagi.");
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = Math.round((480 * video.videoHeight) / video.videoWidth);
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
    setSelfie(canvas.toDataURL("image/jpeg", 0.7));
    stopCamera();
  }

  async function submit() {
    setBusy("kirim");
    try {
      const res = await fetch(`${API_URL}/api/attendance/selfie`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId, shift, location, selfie }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Gagal mengirim absensi.");
      setLocation(null);
      setSelfie("");
      setNotice({ message: "Kehadiran berhasil terkirim ke HR.", type: "success" });
      onSuccess?.();
    } catch (err) {
      fail(err.message);
    } finally {
      setBusy("");
    }
  }

  const step =
    "w-full py-3 px-4 rounded-full neu-btn text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer";

  return (
    <div className="rounded-[32px] neu-raised p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-neutral-900">Kehadiran Hari Ini</h2>
        <select
          value={shift}
          onChange={(e) => setShift(e.target.value)}
          className="px-4 py-2 rounded-full neu-inset text-xs font-semibold focus:outline-none"
        >
          <option value="Pagi">Shift Pagi</option>
          <option value="Closing">Shift Closing</option>
          <option value="Split">Shift Split</option>
        </select>
      </div>

      <button type="button" onClick={getLocation} disabled={!!busy} className={step}>
        <MapPin className="w-4 h-4" />
        {busy === "lokasi" ? "Mencari lokasi..." : "1. Ambil Titik Lokasi"}
      </button>
      {location && (
        <p className="text-xs text-emerald-800 font-semibold flex flex-wrap items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {location.lat.toFixed(6)}, {location.lng.toFixed(6)} (akurasi ±{location.accuracy} m)
          <a
            href={`https://www.google.com/maps?q=${location.lat},${location.lng}`}
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            Lihat peta
          </a>
        </p>
      )}

      {cameraOn ? (
        <div className="space-y-2">
          <video ref={videoRef} autoPlay playsInline muted className="w-full rounded-2xl bg-neutral-900" />
          <button type="button" onClick={takePhoto} className={step}>
            <Camera className="w-4 h-4" /> Jepret Foto
          </button>
        </div>
      ) : (
        <button type="button" onClick={startCamera} disabled={!!busy} className={step}>
          <Camera className="w-4 h-4" />
          {selfie ? "Foto Ulang" : "2. Buka Kamera Selfie"}
        </button>
      )}
      {selfie && <img src={selfie} alt="Selfie kehadiran" className="w-full rounded-2xl" />}

      <button
        type="button"
        onClick={submit}
        disabled={!location || !selfie || !!busy}
        className="w-full py-3 rounded-full bg-neutral-900 text-white text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
      >
        <Send className="w-4 h-4" />
        {busy === "kirim" ? "Mengirim..." : "3. Kirim Kehadiran"}
      </button>

      <Popup
        message={notice.message}
        type={notice.type}
        onClose={() => setNotice({ ...notice, message: "" })}
      />
    </div>
  );
}