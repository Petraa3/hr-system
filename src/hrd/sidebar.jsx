import {
  LayoutGrid,
  Users,
  Clock,
  Calendar,
  CreditCard,
  UserPlus,
  GraduationCap,
  FileText,
} from "lucide-react";

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { id: "data_karyawan", label: "Data Karyawan", icon: Users },
  { id: "absensi", label: "Absensi", icon: Clock },
  { id: "cuti", label: "Cuti", icon: Calendar },
  { id: "reimbursement", label: "Reimbursement", icon: CreditCard },
  { id: "rekrutmen", label: "Rekrutmen", icon: UserPlus },
  { id: "training", label: "Training", icon: GraduationCap },
  { id: "dokumen", label: "Dokumen", icon: FileText },
];

export default function Sidebar({ activeMenu = "dashboard", onSelectMenu }) {
  return (
    <aside
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif',
      }}
      className="h-screen w-64 shrink-0 bg-white/30 backdrop-blur-2xl border-r border-white/45 text-neutral-950 select-none shadow-sm"
    >
      <nav className="h-full flex flex-col px-4 py-6">
        {/* Header / Brand Glass Gelap */}
        <div className="px-4 py-3.5 rounded-3xl bg-neutral-900/75 backdrop-blur-2xl border border-white/20 shadow-md mb-6">
          <div className="items-center justify-between">
            <h1 className="font-serif text-3xl font-extrabold tracking-tight leading-none text-white">
              HR.
            </h1>
          </div>
          <p className="text-xs font-semibold tracking-wide text-white/85 mt-2">
            Chandari Heaven
          </p>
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