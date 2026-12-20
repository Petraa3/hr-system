import { useEffect, useState } from "react";
import { LogOut, Shield } from "lucide-react";
import Sidebar from "./hrd/sidebar";
import Dashboard from "./hrd/dashboard";
import DataEmployees from "./hrd/data_karyawan";
import AkunKaryawanHR from "./hrd/akun_karyawan";
import AbsensiShiftPage from "./hrd/absensi_shift";
import CutiIzinPage from "./hrd/cuti_izin";
import RekrutmenPage from "./hrd/rekrutmen";
import RekapBulananPage from "./hrd/rekap_bulanan";
import KaryawanDashboard from "./karyawan/dashboard";
import AppKepalaDivisi from "./kepaladivisi/app_kepaladivisi";
import LoginPage from "./components/LoginPage";
import ChangePasswordModal from "./components/ChangePasswordModal";
import { getSession, setSession } from "./services/auth";
import { getDashboardSummary } from "./services/api";

export default function App() {
  const [user, setUser] = useState(() => getSession());
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [showChangePw, setShowChangePw] = useState(false);
  const [dashboardCounts, setDashboardCounts] = useState({
    pendingLeave: 0,
    openRecruitment: 0,
  });

  useEffect(() => {
    if (user?.role === "karyawan" && user?.mustChangePassword) {
      setShowChangePw(true);
    }
  }, [user]);

  const refreshCounts = () => {
    if (!user || (user.role !== "hr" && user.role !== "manajemen")) {
      setDashboardCounts({ pendingLeave: 0, openRecruitment: 0 });
      return;
    }

    getDashboardSummary()
      .then((data) => {
        if (data?.counts) {
          setDashboardCounts({
            pendingLeave: Number(data.counts.pendingLeave || 0),
            openRecruitment: Number(data.counts.openRecruitment || 0),
          });
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!user || (user.role !== "hr" && user.role !== "manajemen")) {
      setDashboardCounts({ pendingLeave: 0, openRecruitment: 0 });
      return;
    }

    let active = true;
    getDashboardSummary()
      .then((data) => {
        if (active && data?.counts) {
          setDashboardCounts({
            pendingLeave: Number(data.counts.pendingLeave || 0),
            openRecruitment: Number(data.counts.openRecruitment || 0),
          });
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [user, activeMenu]);

  function handleLogout() {
    setSession(null);
    setUser(null);
    setActiveMenu("dashboard");
    setShowChangePw(false);
    setDashboardCounts({ pendingLeave: 0, openRecruitment: 0 });
  }

  const renderHrContent = () => {
    switch (activeMenu) {
      case "data_karyawan":
        return <DataEmployees />;
      case "akun_karyawan":
        return <AkunKaryawanHR />;
      case "absensi":
        return <AbsensiShiftPage />;
      case "cuti":
        return <CutiIzinPage onDataChange={refreshCounts} />;
      case "rekrutmen":
        return (
          <RekrutmenPage
            onDataChange={refreshCounts}
            onGoEmployees={() => setActiveMenu("data_karyawan")}
          />
        );
      case "rekap":
        return <RekapBulananPage />;
      case "dashboard":
      default:
        return <Dashboard onNavigate={setActiveMenu} />;
    }
  };

  return (
    <div
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif',
      }}
      className="h-screen w-full overflow-hidden flex neu-bg text-neutral-900"
    >
      {!user ? (
        <LoginPage
          onLoginSuccess={(sessionUser) => {
            setUser(sessionUser);
            setActiveMenu("dashboard");
          }}
        />
      ) : user.role === "kepala_bagian" ? (
        <div className="flex h-full w-full overflow-hidden relative">
          <AppKepalaDivisi
            divisionName={user.division || "Kitchen"}
            user={user}
            onBackToPortal={handleLogout}
          />
        </div>
      ) : (
        <div className="flex h-full w-full overflow-hidden">
          {user.role === "hr" && (
            <Sidebar
              activeMenu={activeMenu}
              counts={dashboardCounts}
              onSelectMenu={setActiveMenu}
            />
          )}

          <main className="flex-1 h-full min-w-0 p-6 md:p-8 overflow-y-auto space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full neu-inset text-xs font-semibold text-neutral-800">
                <Shield className="w-3.5 h-3.5 text-neutral-700" />
                <span>
                  {user.displayName} ({user.username})
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {user.role === "karyawan" &&
                  (user.passwordChangedCount || 0) < 1 && (
                    <button
                      type="button"
                      onClick={() => setShowChangePw(true)}
                      className="px-4 py-1.5 rounded-full neu-btn text-xs font-semibold text-neutral-900 cursor-pointer"
                    >
                      Ganti Password (1x)
                    </button>
                  )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full neu-btn text-xs font-semibold text-red-800 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar</span>
                </button>
              </div>
            </div>

            {user.role === "hr" && renderHrContent()}
            {user.role === "manajemen" && <Dashboard onNavigate={setActiveMenu} />}
            {user.role === "karyawan" && (
              <KaryawanDashboard user={user} currentEmployeeId={user.employeeId} />
            )}
          </main>
        </div>
      )}

      {user?.role === "karyawan" && showChangePw && (
        <ChangePasswordModal
          user={user}
          forced={Boolean(user.mustChangePassword)}
          onClose={() => setShowChangePw(false)}
          onSuccess={(updatedUser) => {
            setUser(updatedUser);
            setShowChangePw(false);
          }}
        />
      )}
    </div>
  );
}