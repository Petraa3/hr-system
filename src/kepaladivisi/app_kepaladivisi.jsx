import { useState } from "react";
import KepalaDivisiSidebar from "./sidebar";
import KepalaDivisiDashboard from "./dashboard";
import PengajuanKaryawan from "./pengajuankaryawan";

export default function AppKepalaDivisi({ onBackToPortal }) {
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [divisionName, setDivisionName] = useState("Engineering");

  const renderContent = () => {
    switch (activeMenu) {
      case "dashboard":
        return (
          <KepalaDivisiDashboard
            divisionName={divisionName}
            onNavigate={setActiveMenu}
          />
        );
      case "pengajuan_karyawan":
        return <PengajuanKaryawan divisionName={divisionName} />;
      case "anggota_divisi":
      case "persetujuan_tim":
      default:
        return (
          <div className="rounded-3xl bg-white/40 backdrop-blur-2xl border border-white/55 p-6 shadow-lg">
            <h1 className="text-2xl font-bold text-neutral-950 capitalize">
              {activeMenu.replace("_", " ")}
            </h1>
            <p className="text-sm text-neutral-800 mt-1">
              Halaman {activeMenu.replace("_", " ")} untuk divisi {divisionName}{" "}
              siap dikembangkan.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="flex h-full w-full overflow-hidden">
      <KepalaDivisiSidebar
        activeMenu={activeMenu}
        onSelectMenu={setActiveMenu}
        divisionName={divisionName}
      />

      <main className="flex-1 h-full min-w-0 p-6 md:p-8 overflow-y-auto space-y-4">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <select
            value={divisionName}
            onChange={(e) => setDivisionName(e.target.value)}
            title="Pilih Divisi"
            className="px-3.5 py-1.5 rounded-full bg-white/50 hover:bg-white/75 backdrop-blur-xl border border-white/60 text-xs font-semibold text-neutral-900 focus:outline-none cursor-pointer"
          >
            <option value="Engineering">Divisi: Engineering</option>
            <option value="HR">Divisi: HR</option>
            <option value="Finance">Divisi: Finance</option>
            <option value="Marketing">Divisi: Marketing</option>
            <option value="Operations">Divisi: Operations</option>
          </select>

          {onBackToPortal && (
            <button
              type="button"
              onClick={onBackToPortal}
              className="px-3.5 py-1.5 rounded-full bg-white/50 hover:bg-white/75 backdrop-blur-xl border border-white/60 text-xs font-semibold text-neutral-900 transition cursor-pointer"
            >
              Ganti Role
            </button>
          )}
        </div>

        {renderContent()}
      </main>
    </div>
  );
}