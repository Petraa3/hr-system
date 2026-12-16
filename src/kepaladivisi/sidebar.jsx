import {
  LayoutGrid,
  Users,
  UserPlus,
  ClipboardCheck,
} from "lucide-react";

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { id: "pengajuan_karyawan", label: "Pengajuan Karyawan", icon: UserPlus },
  { id: "persetujuan_tim", label: "Persetujuan Tim", icon: ClipboardCheck },
];

export default function KepalaDivisiSidebar({
  activeMenu = "dashboard",
  onSelectMenu,
  divisionName = "Divisi",
}) {
  return (
    <aside
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif',
      }}
      className="h-screen w-64 shrink-0 bg-white/30 backdrop-blur-2xl border-r border-white/45 text-neutral-950 select-none shadow-sm"
    >
      <nav className="h-full flex flex-col px-4 py-6">
        {/* Brand Glass Gelap */}
        <div className="px-4 py-3.5 rounded-3xl bg-neutral-900/75 backdrop-blur-2xl border border-white/20 shadow-md mb-6">
          <div className="flex items-center justify-between">
            
          </div>
          <p className="text-xs font-semibold tracking-wide text-white/85 mt-2">
            Chandari Heaven
          </p>
          <h className="text-white/65 mt-0.5 truncate">
            Kepala {divisionName}
          </h>
        </div>

        {/* Daftar Menu */}
        <ul className="flex-1 space-y-1.5 overflow-y-auto pr-0.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;

            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onSelectMenu?.(item.id)}
                  className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "bg-neutral-900 text-white shadow-xs"
                      : "text-neutral-800 hover:bg-white/45 hover:text-neutral-950"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 stroke-[2] ${
                      isActive ? "text-white" : "text-neutral-700"
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}