export const DIVISION_THEMES = {
  Kitchen: {
    code: "KTC",
    title: "Kitchen & Pastry",
    subtitle: "Prep, plating, food safety & shift panas",
    accentBg: "bg-amber-900",
    accentText: "text-amber-900",
    pillBg: "bg-amber-900/10 text-amber-950 border border-amber-900/20",
    samplePositions: "Head Cook, Commis, Pastry, Steward",
  },
  "Service/Floor": {
    code: "SRV",
    title: "Service & Floor",
    subtitle: "Hospitality, meja tamu, POS & alur dining room",
    accentBg: "bg-stone-900",
    accentText: "text-stone-900",
    pillBg: "bg-stone-900/10 text-stone-950 border border-stone-900/20",
    samplePositions: "Captain, Waiter/Waitress, Host, Barista",
  },
  "Facilities & Ambience": {
    code: "FAC",
    title: "Facilities & Ambience",
    subtitle: "Kebersihan area, AC/listrik, lighting & suara",
    accentBg: "bg-emerald-950",
    accentText: "text-emerald-950",
    pillBg: "bg-emerald-950/10 text-emerald-950 border border-emerald-950/20",
    samplePositions: "Maintenance, Gardener, Housekeeping, Sound/AV",
  },
  "Inventory/Admin": {
    code: "INV",
    title: "Inventory & Admin",
    subtitle: "Stok bahan baku, receiving, PO & administrasi outlet",
    accentBg: "bg-slate-900",
    accentText: "text-slate-900",
    pillBg: "bg-slate-900/10 text-slate-950 border border-slate-900/20",
    samplePositions: "Storekeeper, Purchasing, Admin Outlet, Kasir",
  },
};

export function getDivisionTheme(divisionName) {
  return (
    DIVISION_THEMES[divisionName] || {
      code: "DIV",
      title: divisionName || "Divisi",
      subtitle: "Operasional bagian Chandari Heaven",
      accentBg: "bg-neutral-900",
      accentText: "text-neutral-900",
      pillBg: "bg-neutral-900/10 text-neutral-900",
      samplePositions: "Staff",
    }
  );
}