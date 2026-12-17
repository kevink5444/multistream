import { useState } from "react";
import {
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

import Profile from "../pages/Profile";
import Dashboard from "../pages/Dashboard";
import Sources from "../pages/Sources";
import Destinations from "../pages/Destinations";
import Analytics from "../pages/Analytics";
import ActivityLogs from "../pages/ActivityLogs";
import Settings from "../pages/Settings";
import HelpCenter from "../pages/HelpCenter";
import ChannelLimitRequest from "../pages/ChannelLimitRequest";
import Billing from "../pages/Billing";
import AdminPaymentTransactions from "../pages/AdminPaymentTransactions";
import AdminPaymentGateway from "../pages/AdminPaymentGateway";

import AdminChannelLimitRequests from "../pages/AdminChannelLimitRequests";
import AdminUserMonitoring from "../pages/AdminUserMonitoring";
import { useLanguage } from "../contexts/LanguageContext";

/* =========================================================
   PAGE CONFIGURATION
========================================================= */

const pageConfig = {
  dashboard: { titleKey: "dashboard", descriptionKey: "monitorPerformance" },
  sources: { titleKey: "streamSources", descriptionKey: "manageIncomingSources" },
  destinations: { titleKey: "destinations", descriptionKey: "managePlatforms" },
  analytics: { titleKey: "analytics", descriptionKey: "analyzePerformance" },
  logs: { titleKey: "systemLogs", descriptionKey: "monitorEvents" },
  settings: { titleKey: "settings", descriptionKey: "configureApp" },
  help: { titleKey: "helpCenter", descriptionKey: "getHelp" },
  profile: { titleKey: "myProfile", descriptionKey: "manageAccount" },
  "channel-limit-request": { titleKey: "channelLimitRequest", descriptionKey: "requestCapacity" },
  billing: { titleKey: "billing", descriptionKey: "billing" },
  "admin-payments": { titleKey: "paymentTransactions", descriptionKey: "paymentTransactions" },
  "admin-payment-gateway": { titleKey: "paymentGateway", descriptionKey: "paymentGatewayDescription" },
  "admin-channel-limit-requests": { titleKey: "channelLimitRequests", descriptionKey: "reviewRequests" },
  "admin-users": { titleKey: "userMonitoring", descriptionKey: "monitorUsers" },
};

/* =========================================================
   DASHBOARD LAYOUT
========================================================= */

function DashboardLayout({
  user,
  onLogout,
  onProfileUpdated,
}) {
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  /* =======================================================
     CURRENT PAGE
  ======================================================= */

  const activePage =
    location.pathname
      .split("/")
      .filter(Boolean)[0] || "dashboard";

  /* =======================================================
     SIDEBAR STATE
  ======================================================= */

  const [isCollapsed, setIsCollapsed] =
    useState(false);

  const [mobileOpen, setMobileOpen] =
    useState(false);

  /* =======================================================
     NAVIGATION
  ======================================================= */

  const handleNavigate = (page) => {
    navigate(`/${page}`);

    setMobileOpen(false);
  };

  /* =======================================================
     SIDEBAR HANDLERS
  ======================================================= */

  const handleToggleCollapse = () => {
    setIsCollapsed((previous) => !previous);
  };

  const handleOpenMobileSidebar = () => {
    setMobileOpen(true);
  };

  const handleCloseMobileSidebar = () => {
    setMobileOpen(false);
  };

  /* =======================================================
     PAGE CONFIGURATION
  ======================================================= */

  const currentPage =
    pageConfig[activePage] ||
    pageConfig.dashboard;

  const pageTitle = t(currentPage.titleKey);
  const pageDescription = t(currentPage.descriptionKey);

  /* =======================================================
     PAGE CONTENT
  ======================================================= */

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard />;

      case "sources":
        return <Sources />;

      case "destinations":
        return <Destinations />;

      case "analytics":
        return <Analytics />;

      case "logs":
        return <ActivityLogs />;

      case "settings":
        return <Settings isAdmin={user?.role === "admin"} />;

      case "help":
        return <HelpCenter />;

      case "profile":
        return (
          <Profile
            user={user}
            onProfileUpdated={onProfileUpdated}
          />
        );

      case "channel-limit-request":
        return <ChannelLimitRequest />;

      case "billing":
        if (user?.role === "admin") return <Navigate to="/dashboard" replace />;
        return <Billing />;

      /* ===================================================
         ADMIN PAGE
      =================================================== */

      case "admin-payments":
        if (user?.role !== "admin") return <Navigate to="/dashboard" replace />;
        return <AdminPaymentTransactions />;

      case "admin-payment-gateway":
        if (user?.role !== "admin") return <Navigate to="/dashboard" replace />;
        return <AdminPaymentGateway />;

      case "admin-channel-limit-requests":
        if (user?.role !== "admin") {
          return (
            <Navigate
              to="/dashboard"
              replace
            />
          );
        }

        return <AdminChannelLimitRequests />;

      case "admin-users":
        if (user?.role !== "admin") return <Navigate to="/dashboard" replace />;
        return <AdminUserMonitoring />;

      default:
        return <Dashboard />;
    }
  };

  /* =========================================================
     MAIN LAYOUT
  ========================================================= */

  return (
    <div data-ms-workspace="true" className="ms-workspace min-h-screen bg-[#090B10] text-white">
      {/* ===================================================
         SIDEBAR
      =================================================== */}

      <Sidebar
        user={user}
        activePage={activePage}
        onNavigate={handleNavigate}
        isCollapsed={isCollapsed}
        onToggleCollapse={handleToggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={handleCloseMobileSidebar}
      />

      {/* ===================================================
         MAIN AREA
      =================================================== */}

      <div
        className={`
          min-h-screen transition-all duration-300

          ${
            isCollapsed
              ? "lg:pl-[80px]"
              : "lg:pl-[260px]"
          }
        `}
      >
        {/* =================================================
           TOPBAR
        ================================================= */}

        <Topbar
          pageTitle={pageTitle}
          pageDescription={pageDescription}
          onOpenMobileSidebar={
            handleOpenMobileSidebar
          }
          user={user}
          onLogout={onLogout}
          onNavigateProfile={() =>
            handleNavigate("profile")
          }
        />

        {/* =================================================
           CONTENT
        ================================================= */}

        <main className="px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1600px]">
            {renderPage()}
          </div>
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;