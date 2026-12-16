import { useState } from "react";
import Sidebar from "./hrd/sidebar";
import Dashboard from "./hrd/dashboard";
import DataEmployees from "./hrd/data_karyawan";
import KaryawanDashboard from "./karyawan/dashboard";
import AppKepalaDivisi from "./kepaladivisi/app_kepaladivisi";

export default function App() {
  const [role, setRole] = useState(null); // null | "hr" | "karyawan" | "kepala_divisi"
  const [activeMenu, setActiveMenu] = useState("dashboard");

  const renderHrContent = () => {
    switch (activeMenu) {
      case "data_karyawan":
        return <DataEmployees />;
      case "dashboard":
      default:
        return <Dashboard />;
    }
  };

  return (
    <div
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif',
        background:
          "radial-gradient(circle at 18% 15%, rgba(235, 196, 168, 0.9), transparent 45%), radial-gradient(circle at 82% 20%, rgba(142, 158, 182, 0.85), transparent 50%), radial-gradient(circle at 50% 85%, rgba(212, 173, 142, 0.88), transparent 52%), linear-gradient(135deg, #b8957e 0%, #8e98a8 52%, #cfa98c 100%)",
      }}
      className="h-screen w-full overflow-hidden flex"
    >
      {!role ? (
        <div className="m-auto w-full max-w-md p-6 rounded-3xl bg-white/40 backdrop-blur-2xl border border-white/55 shadow-xl text-center space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-neutral-700">
              Chandari Heaven
            </p>
            <h1 className="text-2xl font-bold text-neutral-950 mt-1">
              Masuk ke Portal
            </h1>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                setRole("hr");
                setActiveMenu("dashboard");
              }}
              className="w-full py-2.5 px-4 rounded-full bg-neutral-900 text-white text-sm font-semibold hover:bg-neutral-800 transition cursor-pointer"
            >
              Masuk Dashboard HR
            </button>

            <button
              type="button"
              onClick={() => setRole("karyawan")}
              className="w-full py-2.5 px-4 rounded-full bg-white/65 text-neutral-950 text-sm font-semibold border border-white/70 hover:bg-white/85 transition cursor-pointer"
            >
              Masuk Dashboard Karyawan
            </button>

            <button
              type="button"
              onClick={() => setRole("kepala_divisi")}
              className="w-full py-2.5 px-4 rounded-full bg-white/65 text-neutral-950 text-sm font-semibold border border-white/70 hover:bg-white/85 transition cursor-pointer"
            >
              Masuk Dashboard Kepala Divisi
            </button>
          </div>
        </div>
      ) : role === "kepala_divisi" ? (
        <AppKepalaDivisi onBackToPortal={() => setRole(null)} />
      ) : (
        <div className="flex h-full w-full overflow-hidden">
          {role === "hr" && (
            <Sidebar activeMenu={activeMenu} onSelectMenu={setActiveMenu} />
          )}

          <main className="flex-1 h-full min-w-0 p-6 md:p-8 overflow-y-auto space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setRole(null)}
                className="px-3.5 py-1.5 rounded-full bg-white/50 hover:bg-white/75 backdrop-blur-xl border border-white/60 text-xs font-semibold text-neutral-900 transition cursor-pointer"
              >
                Ganti Role
              </button>
            </div>

            {role === "hr" && renderHrContent()}
            {role === "karyawan" && <KaryawanDashboard />}
          </main>
        </div>
      )}
    </div>
  );
}