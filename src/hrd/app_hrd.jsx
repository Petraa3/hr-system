// import { useState } from "react";
// import Sidebar from "./hrd/sidebar";
// import Dashboard from "./hrd/dashboard";
// import DataEmployees from "./hrd/data_karyawan";
// import KaryawanDashboard from "./karyawan/dashboard";

// export default function App() {
//   const [activeMenu, setActiveMenu] = useState("dashboard");

//   const renderContent = () => {
//     switch (activeMenu) {
//       case "dashboard":
//         return <Dashboard />;
//       case "data_karyawan":
//         return <DataEmployees />;
//       default:
//         return (
//           <div className="bg-white/40 backdrop-blur-2xl rounded-3xl border border-white/50 p-6 shadow-lg">
//             <h1 className="text-2xl font-bold text-neutral-950 capitalize">
//               {activeMenu}
//             </h1>
//             <p className="text-neutral-800 text-sm mt-1">
//               Halaman {activeMenu} sedang dalam tahap pengembangan.
//             </p>
//           </div>
//         );
//     }
//   };

//   return (
//     <div
//       style={{
//         background:
//           "radial-gradient(circle at 18% 15%, rgba(235, 196, 168, 0.9), transparent 45%), radial-gradient(circle at 82% 20%, rgba(142, 158, 182, 0.85), transparent 50%), radial-gradient(circle at 50% 85%, rgba(212, 173, 142, 0.88), transparent 52%), linear-gradient(135deg, #b8957e 0%, #8e98a8 52%, #cfa98c 100%)",
//       }}
//       className="relative h-screen w-full overflow-hidden flex"
//     >
//       {/* Lapisan cahaya lembut tambahan ala atmosfer senja/pasir */}
//       <div
//         aria-hidden="true"
//         className="pointer-events-none absolute inset-0 z-0 bg-white/10 backdrop-blur-[2px]"
//       />

//       {/* Konten Sidebar & Halaman di atas background */}
//       <div className="relative z-10 flex h-full w-full overflow-hidden">
//         <Sidebar activeMenu={activeMenu} onSelectMenu={setActiveMenu} />
//         <main className="flex-1 h-full min-w-0 p-6 md:p-8 overflow-y-auto bg-transparent">
//           {renderContent()}
//         </main>
//       </div>
//     </div>
//   );
// }