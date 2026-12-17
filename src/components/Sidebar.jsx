import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  LayoutDashboard,
  Radio,
  Settings,
  ShieldCheck,
  Terminal,
  Video,
  X,
  Layers3,
  ClipboardCheck,
  CreditCard,
  ReceiptText,
  WalletCards,
  Users,
} from "lucide-react";

import multistreamLogo from "../assets/multistreams-logo.webp";
import { useLanguage } from "../contexts/LanguageContext";

/* =========================================================
   NAVIGATION ITEMS
========================================================= */

const navigationItems = [
  {
    title: "Overview", translationKey: "overview",
    items: [
      { name: "Dashboard", translationKey: "dashboard", icon: LayoutDashboard, id: "dashboard" },
      { name: "Sources", translationKey: "sources", icon: Video, id: "sources" },
      { name: "Destinations", translationKey: "destinations", icon: Radio, id: "destinations" },
      { name: "Billing & Subscription", translationKey: "billing", icon: CreditCard, id: "billing", userOnly: true },
    ],
  },
  {
    title: "Monitoring", translationKey: "monitoring",
    items: [
      { name: "Analytics", translationKey: "analytics", icon: BarChart3, id: "analytics" },
      { name: "Activity Logs", translationKey: "activityLogs", icon: Terminal, id: "logs" },
    ],
  },
  {
    title: "System", translationKey: "system",
    items: [
      { name: "Channel Limit Request", translationKey: "channelLimitRequest", icon: Layers3, id: "channel-limit-request" },
      { name: "Settings", translationKey: "settings", icon: Settings, id: "settings" },
      { name: "Help Center", translationKey: "helpCenter", icon: CircleHelp, id: "help" },
    ],
  },
  {
    title: "Administration", translationKey: "administration",
    adminOnly: true,
    items: [
      {
        name: "Channel Limit Requests", translationKey: "channelLimitRequests",
        icon: ClipboardCheck,
        id: "admin-channel-limit-requests",
      },
      { name: "Payment Transactions", translationKey: "paymentTransactions", icon: ReceiptText, id: "admin-payments" },
      { name: "Payment Gateway", translationKey: "paymentGateway", icon: WalletCards, id: "admin-payment-gateway" },
      { name: "User Monitoring", translationKey: "userMonitoring", icon: Users, id: "admin-users" },
    ],
  },
];

/* =========================================================
   SIDEBAR
========================================================= */

function Sidebar({
  user,
  activePage = "dashboard",
  onNavigate,
  isCollapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) {
  const { t } = useLanguage();
  const isAdmin = user?.role === "admin";

  const visibleNavigationItems = navigationItems.map((section) => ({
    ...section,
    items: section.items.filter((item) => {
      if (item.userOnly && isAdmin) return false;
      if (item.adminOnly && !isAdmin) return false;
      return true;
    }),
  })).filter((section) => {
    if (section.adminOnly && !isAdmin) return false;
    return section.items.length > 0;
  });

  const handleNavigation = (pageId) => {
    onNavigate?.(pageId);
    onCloseMobile?.();
  };

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-label={t("closeSidebar")}
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 z-50
          flex h-screen flex-col
          border-r border-white/[0.06]
          bg-[#0B0D12]
          transition-all duration-300 ease-in-out
          ${isCollapsed ? "w-[80px]" : "w-[260px]"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        {/* BRAND LOGO */}
        <div
          className={`
            flex h-[76px] shrink-0 items-center
            border-b border-white/[0.06]
            ${isCollapsed ? "justify-center px-3" : "justify-between px-5"}
          `}
        >
          <div
            className={`
              flex min-w-0 items-center
              ${isCollapsed ? "justify-center" : "gap-3"}
            `}
          >
            <img
              src={multistreamLogo}
              alt="Multistreams.id"
              title="Multistreams.id"
              className={`
                block shrink-0 object-contain
                ${isCollapsed ? "h-10 w-10" : "h-12 w-12"}
              `}
            />

            {!isCollapsed && (
              <div className="min-w-0">
                <h1 className="truncate text-[16px] font-bold tracking-tight text-white">
                  Multistreams.id
                </h1>
                <p className="text-[11px] text-gray-500">
                  {t("streamOnMultiplePlatforms")}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="ml-2 rounded-lg p-2 text-gray-400 transition hover:bg-white/5 hover:text-white lg:hidden"
            aria-label={t("closeSidebar")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* NAVIGATION */}
        <div className="flex-1 overflow-y-auto px-3 py-5">
          {visibleNavigationItems.map((section) => (
            <div key={t(section.translationKey)} className="mb-7">
              {!isCollapsed && (
                <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-gray-500">
                  {t(section.translationKey)}
                </p>
              )}

              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigation(item.id)}
                      title={isCollapsed ? item.name : undefined}
                      aria-current={isActive ? "page" : undefined}
                      className={`
                        group relative flex w-full items-center gap-3
                        rounded-xl px-3 py-2.5
                        text-sm transition-all duration-200
                        ${
                          isActive
                            ? "bg-violet-500/10 text-violet-300"
                            : "text-gray-400 hover:bg-white/[0.04] hover:text-white"
                        }
                        ${isCollapsed ? "justify-center" : ""}
                      `}
                    >
                      {isActive && (
                        <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-violet-500" />
                      )}

                      <Icon
                        className={`
                          h-[18px] w-[18px] shrink-0 transition-colors
                          ${
                            isActive
                              ? "text-violet-400"
                              : "text-gray-500 group-hover:text-gray-300"
                          }
                        `}
                      />

                      {!isCollapsed && (
                        <span className="flex-1 text-left font-medium">
                          {t(item.translationKey)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* SYSTEM STATUS */}
        <div className="border-t border-white/[0.06] px-3 py-4">
          <div
            className={`
              flex items-center gap-3 rounded-xl
              bg-white/[0.02] px-3 py-3
              ${isCollapsed ? "justify-center" : ""}
            `}
          >
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span className="absolute right-0 top-0 h-2 w-2 rounded-full border-2 border-[#0B0D12] bg-emerald-400" />
            </div>

            {!isCollapsed && (
              <div className="min-w-0">
                <p className="text-xs font-medium text-white">{t("systemStatus")}</p>
                <p className="mt-0.5 text-[10px] text-emerald-400">
                  {t("allSystemsOperational")}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* COLLAPSE BUTTON */}
        <div className="hidden border-t border-white/[0.06] p-3 lg:block">
          <button
            type="button"
            onClick={onToggleCollapse}
            className={`
              flex w-full items-center gap-3 rounded-lg px-3 py-2
              text-gray-500 transition-colors
              hover:bg-white/[0.04] hover:text-white
              ${isCollapsed ? "justify-center" : ""}
            `}
            aria-label="Toggle sidebar"
            aria-expanded={!isCollapsed}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}

            {!isCollapsed && (
              <span className="text-xs font-medium">{t("collapseSidebar")}</span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
