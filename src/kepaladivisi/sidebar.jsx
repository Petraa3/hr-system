import {
  LayoutGrid,
  Users,
  UserPlus,
  ClipboardCheck,
} from "lucide-react";

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { id: "anggota_divisi", label: "Anggota Divisi", icon: Users },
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
      className="h-screen w-64 shrink-0 neu-bg text-neutral-900 select-none z-10 shadow-[8px_0_20px_rgba(166,154,142,0.35)]"
    >
      <nav className="h-full flex flex-col px-4 py-6">
        {/* Brand Gelap */}
        <div className="px-4 py-3.5 rounded-3xl bg-neutral-900 text-white shadow-md mb-6">
          <div className="items-center justify-between">
            <h1 className="font-serif text-3xl font-extrabold tracking-tight leading-none text-white">
              KaDiv
            </h1>
          </div>
          <p className="text-xs font-semibold tracking-wide text-white/85 mt-2">
            Chandari Heaven
          </p>
          <h2 className="text-xs font-medium text-white/70 mt-0.5 truncate">
            Kepala {divisionName}
          </h2>
        </div>

        {/* Daftar Menu */}
        <ul className="flex-1 space-y-2 overflow-y-auto px-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;

            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onSelectMenu?.(item.id)}
                  className={`w-full flex items-center gap-3.5 px-4 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "neu-inset text-neutral-950"
                      : "text-neutral-700 hover:neu-soft hover:text-neutral-950"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 stroke-[2] ${
                      isActive ? "text-neutral-950" : "text-neutral-600"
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