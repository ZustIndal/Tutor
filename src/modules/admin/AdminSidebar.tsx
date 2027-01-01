"use client";

import React, { useEffect } from "react";
import {
  BookOpenCheck,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Globe,
  LayoutGrid,
  Link2,
  Megaphone,
  MessageSquare,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { AdminTabId } from "@/modules/admin/AdminOverview";
import { cn } from "@/lib/utils";

export interface AdminNavBadgeMap {
  tutors?: number;
  assignments?: number;
  counsellor?: number;
  sessions?: number;
  resources?: number;
  alerts?: number;
  directory?: number;
}

interface AdminNavItem {
  id: AdminTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeKey?: keyof AdminNavBadgeMap;
  badgeTone?: "amber" | "rose" | "neutral";
}

const ADMIN_NAV_GROUPS: Array<{ title: string; items: AdminNavItem[] }> = [
  {
    title: "People & Onboarding",
    items: [
      {
        id: "tutors",
        label: "Tutor Approvals",
        icon: ShieldCheck,
        badgeKey: "tutors",
        badgeTone: "amber",
      },
      {
        id: "assignments",
        label: "Assignments",
        icon: Link2,
        badgeKey: "assignments",
        badgeTone: "amber",
      },
      {
        id: "directory",
        label: "User Directory",
        icon: Users,
        badgeKey: "directory",
        badgeTone: "neutral",
      },
    ],
  },
  {
    title: "Operations & Classes",
    items: [
      {
        id: "counsellor",
        label: "Counsellor & PTM",
        icon: MessageSquare,
        badgeKey: "counsellor",
        badgeTone: "amber",
      },
      {
        id: "attendance",
        label: "Attendance",
        icon: ClipboardCheck,
      },
      {
        id: "sessions",
        label: "Session Records",
        icon: CalendarCheck2,
        badgeKey: "sessions",
        badgeTone: "neutral",
      },
    ],
  },
  {
    title: "Content & Quality",
    items: [
      {
        id: "resources",
        label: "Resource Review",
        icon: BookOpenCheck,
        badgeKey: "resources",
        badgeTone: "rose",
      },
      {
        id: "hub",
        label: "Hub Content",
        icon: Globe,
      },
      {
        id: "alerts",
        label: "Noticeboard / Alerts",
        icon: Megaphone,
        badgeKey: "alerts",
        badgeTone: "rose",
      },
    ],
  },
];

interface AdminSidebarProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  badges: AdminNavBadgeMap;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AdminSidebar({
  activeTab,
  onSelectTab,
  badges,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, onCloseMobile]);

  const itemClass = (active: boolean) =>
    cn(
      "group flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition-all",
      active
        ? "border border-indigo-100 bg-indigo-50 font-semibold text-[#4338CA] shadow-2xs"
        : "border border-transparent text-slate-600 hover:bg-indigo-50/50 hover:text-[#141226]"
    );

  const renderBadge = (item: AdminNavItem, active: boolean) => {
    if (!item.badgeKey) return null;
    const count = badges[item.badgeKey];
    if (typeof count !== "number" || count <= 0) return null;
    return (
      <span
        className={cn(
          "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums",
          item.badgeTone === "amber"
            ? "bg-amber-400 text-slate-950"
            : item.badgeTone === "rose"
              ? "bg-[#F05232] text-white"
              : active
                ? "bg-indigo-100 text-[#4338CA]"
                : "bg-slate-100 text-slate-600"
        )}
      >
        {count}
      </span>
    );
  };

  const renderNav = (isCollapsed: boolean, isMobile = false) => (
    <div className="flex h-full flex-col justify-between py-4">
      <nav
        aria-label="Admin Portal Navigation"
        className="space-y-4 overflow-y-auto px-3 thin-scrollbar"
      >
        {/* Top-level Overview */}
        <button
          type="button"
          onClick={() => {
            onSelectTab("overview");
            if (isMobile) onCloseMobile();
          }}
          title={isCollapsed ? "Overview" : undefined}
          className={itemClass(activeTab === "overview")}
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <LayoutGrid className="h-[18px] w-[18px] shrink-0" />
            {!isCollapsed && <span className="truncate">Overview</span>}
          </span>
        </button>

        {/* Grouped Sections */}
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1">
            {!isCollapsed && (
              <p className="px-3 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                {group.title}
              </p>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    if (isMobile) onCloseMobile();
                  }}
                  title={isCollapsed ? item.label : undefined}
                  className={itemClass(active)}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    {!isCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </span>
                  {!isCollapsed && renderBadge(item, active)}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Collapse Toggle (Desktop) */}
      {!isMobile && (
        <div className="border-t border-slate-100 px-3 pt-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={
              isCollapsed ? "Expand admin sidebar" : "Collapse admin sidebar"
            }
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" />
                <span>Collapse Menu</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Vertical Sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 lg:sticky lg:top-20 lg:block lg:h-[calc(100dvh-6.5rem)]",
          "overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-[width] duration-200",
          collapsed ? "lg:w-[70px]" : "lg:w-[248px]"
        )}
      >
        {renderNav(collapsed, false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close admin menu"
            onClick={onCloseMobile}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-[1px]"
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
              <span className="text-sm font-extrabold text-[#141226]">
                Admin &amp; Ops Menu
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="min-h-0 flex-1">{renderNav(false, true)}</div>
          </aside>
        </div>
      )}
    </>
  );
}
