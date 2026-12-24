import {
  LayoutGrid,
  Users,
  KeyRound,
  Clock,
  Calendar,
  UserPlus,
  FileSpreadsheet,
  LogOut,
} from "lucide-react";

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { id: "data_karyawan", label: "Data Karyawan", icon: Users },
  { id: "akun_karyawan", label: "Akun & Akses", icon: KeyRound, badgeKey: "unactivatedAccounts" },
  { id: "absensi", label: "Absensi & Shift", icon: Clock },
  { id: "cuti", label: "Cuti & Izin", icon: Calendar, badgeKey: "pendingLeave" },
  { id: "rekrutmen", label: "Rekrutmen", icon: UserPlus, badgeKey: "openRecruitment" },
  { id: "rekap", label: "Rekap Bulanan", icon: FileSpreadsheet },
  { id: "knowledge", label: "Knowledge Chatbot", icon: KeyRound },
];

export default function Sidebar({
  activeMenu = "dashboard",
  onSelectMenu,
  counts = {},
  onLogout,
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
        <div className="px-4 py-3.5 rounded-3xl bg-neutral-900 text-white shadow-md mb-6">
          <div className="flex items-center justify-between">
            <h1 className="font-serif text-3xl font-extrabold tracking-tight leading-none text-white">
              HR
            </h1>
            <span className="text-[10px] font-semibold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-white/15 text-white/90">
              F&amp;B
            </span>
          </div>
          <p className="text-xs font-semibold tracking-wide text-white/85 mt-2">
            Chandari Heaven
          </p>
        </div>

        <ul className="flex-1 space-y-2 overflow-y-auto px-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;
            const badgeCount = item.badgeKey
              ? Number(counts[item.badgeKey] || 0)
              : 0;

            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onSelectMenu?.(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "neu-inset text-neutral-950"
                      : "text-neutral-700 hover:neu-soft hover:text-neutral-950"
                  }`}
                >
                  <span className="flex items-center gap-3.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 stroke-[2] ${
                        isActive ? "text-neutral-950" : "text-neutral-600"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>

                  {badgeCount > 0 && (
                    <span className="ml-2 px-2 py-0.5 rounded-full bg-neutral-900 text-white text-[10px] font-bold tabular-nums shrink-0">
                      {badgeCount}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="pt-4 mt-4 border-t border-neutral-400/25 px-1">
          <button
            type="button"
            onClick={onLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full neu-btn text-sm font-semibold text-red-800 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </nav>
    </aside>
  );
}