"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  BookOpen,
  Bot,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Search,
  Sparkles,
  Users,
  Video,
  Wrench,
  X,
} from "lucide-react";
import { useOverlays } from "@/components/providers/PlatformProvider";
import { cn } from "@/lib/utils";

interface CollapsibleSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface TeacherNavItem {
  label: string;
  href: string;
  matchPath: string;
  matchTab?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TEACHER_GROUPS: Array<{ title: string; items: TeacherNavItem[] }> = [
  {
    title: "Students & Classes",
    items: [
      {
        label: "My Students",
        href: "/students",
        matchPath: "/students",
        icon: Users,
      },
      {
        label: "Tutor Connect",
        href: "/tutor-connect",
        matchPath: "/tutor-connect",
        icon: Video,
      },
      {
        label: "Attendance",
        href: "/notes?tab=attendance",
        matchPath: "/notes",
        matchTab: "attendance",
        icon: ClipboardCheck,
      },
      {
        label: "Notes & Sessions",
        href: "/notes?tab=notes",
        matchPath: "/notes",
        matchTab: "notes",
        icon: FileText,
      },
      {
        label: "Session Records",
        href: "/notes?tab=archives",
        matchPath: "/notes",
        matchTab: "archives",
        icon: CalendarCheck2,
      },
    ],
  },
  {
    title: "Schedule & Activity",
    items: [
      {
        label: "Lectures Acceptance",
        href: "/lectures",
        matchPath: "/lectures",
        icon: CheckCircle2,
      },
      {
        label: "Demo Requests",
        href: "/demos",
        matchPath: "/demos",
        icon: Sparkles,
      },
      {
        label: "Availability & Leave",
        href: "/availability",
        matchPath: "/availability",
        icon: CalendarClock,
      },
      {
        label: "Homework & Grading",
        href: "/homework",
        matchPath: "/homework",
        icon: GraduationCap,
      },
      {
        label: "PTM & Counsellor",
        href: "/ptm",
        matchPath: "/ptm",
        icon: MessageSquare,
      },
    ],
  },
  {
    title: "Resources & AI",
    items: [
      {
        label: "Noticeboard",
        href: "/noticeboard",
        matchPath: "/noticeboard",
        icon: Megaphone,
      },
      {
        label: "Resource Management",
        href: "/resources",
        matchPath: "/resources",
        icon: FolderKanban,
      },
      {
        label: "AI Tools",
        href: "/ai-tools",
        matchPath: "/ai-tools",
        icon: Wrench,
      },
      {
        label: "Virtual AI Tutor",
        href: "/virtual-tutor",
        matchPath: "/virtual-tutor",
        icon: Bot,
      },
    ],
  },
];

export const CollapsibleSidebar = React.memo(function CollapsibleSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: CollapsibleSidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { setCommandPaletteOpen } = useOverlays();
  const currentTab = searchParams.get("tab") ?? "notes";

  useEffect(() => {
    if (!mobileOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [mobileOpen, onCloseMobile]);

  const isItemActive = (item: TeacherNavItem) => {
    if (pathname !== item.matchPath) return false;
    if (item.matchTab) return currentTab === item.matchTab;
    return true;
  };

  const navLinkClass = (active: boolean) =>
    cn(
      "group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all",
      active
        ? "border border-indigo-100 bg-indigo-50 font-semibold text-[#4338CA] shadow-2xs"
        : "border border-transparent text-slate-600 hover:bg-indigo-50/50 hover:text-[#141226]"
    );

  const renderNavContent = (isCollapsed: boolean, isMobile = false) => (
    <div className="flex h-full flex-col justify-between py-4">
      <nav
        aria-label="TMS Primary Navigation"
        className="space-y-4 overflow-y-auto px-3 thin-scrollbar"
      >
        {/* Top-level Dashboard */}
        <Link
          href="/dashboard"
          onClick={() => isMobile && onCloseMobile()}
          title={isCollapsed ? "Dashboard" : undefined}
          className={navLinkClass(pathname === "/dashboard")}
        >
          <LayoutDashboard className="h-[18px] w-[18px] shrink-0" />
          {!isCollapsed && <span className="truncate">Dashboard</span>}
        </Link>

        {/* Clean Grouped Sections */}
        {TEACHER_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1">
            {!isCollapsed && (
              <p className="px-3 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                {group.title}
              </p>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => isMobile && onCloseMobile()}
                  title={isCollapsed ? item.label : undefined}
                  className={navLinkClass(isItemActive(item))}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  {!isCollapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Desktop Collapse Toggle */}
      {!isMobile && (
        <div className="border-t border-slate-100 px-3 pt-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!isCollapsed}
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
      {/* Desktop Sticky Floating Sidebar (matches Admin / Student / Parent pixel-for-pixel) */}
      <aside
        className={cn(
          "hidden shrink-0 lg:sticky lg:top-20 lg:block lg:h-[calc(100dvh-6.5rem)]",
          "overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-[width] duration-200 ease-out",
          collapsed ? "lg:w-[70px]" : "lg:w-[248px]"
        )}
      >
        {renderNavContent(collapsed, false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-900/40 lg:hidden"
          onClick={onCloseMobile}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className="flex h-[100dvh] w-[min(18rem,85vw)] flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
              <span className="inline-flex items-center gap-2 text-sm font-extrabold text-[#141226]">
                <FileText className="h-4 w-4 text-[#4F46E5]" />
                Teacher Menu
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-2.5 sm:hidden">
              <button
                type="button"
                onClick={() => {
                  onCloseMobile();
                  setCommandPaletteOpen(true);
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700"
              >
                <Search className="h-3.5 w-3.5 text-slate-500" />
                Quick Search
              </button>
              <Link
                href="/hub"
                onClick={onCloseMobile}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 py-2 text-xs font-bold text-[#F05232]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Resource Hub
              </Link>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {renderNavContent(false, true)}
            </div>
          </aside>
        </div>
      )}
    </>
  );
});
