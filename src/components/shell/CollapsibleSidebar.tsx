"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BookOpen,
  Bot,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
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

export const CollapsibleSidebar = React.memo(function CollapsibleSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: CollapsibleSidebarProps) {
  const pathname = usePathname();
  const { setCommandPaletteOpen } = useOverlays();
  const [activityOpen, setActivityOpen] = useState(true);
  const [acceptanceOpen, setAcceptanceOpen] = useState(true);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [mobileOpen, onCloseMobile]);

  const navLinkClass = (active: boolean) =>
    cn(
      "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
      active
        ? "bg-indigo-50 text-[#4338CA] font-semibold shadow-2xs border border-indigo-100"
        : "text-slate-600 hover:bg-indigo-50/50 hover:text-[#141226] border border-transparent"
    );

  const subLinkClass = (active: boolean) =>
    cn(
      "flex items-center gap-2.5 rounded-lg py-2 pl-9 pr-3 text-[13px] font-medium transition-colors",
      active
        ? "bg-indigo-50/90 text-[#4338CA] font-semibold"
        : "text-slate-600 hover:bg-indigo-50/40 hover:text-[#141226]"
    );

  const renderNavContent = (isCollapsed: boolean, isMobile = false) => (
    <div className="flex h-full flex-col justify-between py-4">
      <nav aria-label="TMS Primary Navigation" className="space-y-1.5 px-3 overflow-y-auto thin-scrollbar">
        {/* Dashboard */}
        <Link
          href="/dashboard"
          onClick={() => isMobile && onCloseMobile()}
          title={isCollapsed ? "Dashboard" : undefined}
          className={navLinkClass(pathname === "/dashboard")}
        >
          <LayoutDashboard className="h-4.5 w-4.5 shrink-0" />
          {!isCollapsed && <span>Dashboard</span>}
        </Link>

        {/* My Students (assigned by Admin) */}
        <Link
          href="/students"
          onClick={() => isMobile && onCloseMobile()}
          title={isCollapsed ? "My Students" : undefined}
          className={navLinkClass(pathname === "/students")}
        >
          <Users className="h-4.5 w-4.5 shrink-0" />
          {!isCollapsed && <span>My Students</span>}
        </Link>

        {/* Teacher Activity (expandable) */}
        <div className="pt-1">
          <button
            type="button"
            aria-expanded={activityOpen}
            onClick={() => {
              if (isCollapsed) {
                onToggleCollapse();
                setActivityOpen(true);
              } else {
                setActivityOpen((prev) => !prev);
              }
            }}
            title={isCollapsed ? "Teacher Activity" : undefined}
            className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100/80"
          >
            <span className="flex items-center gap-3">
              <Activity className="h-4.5 w-4.5 shrink-0 text-slate-500" />
              {!isCollapsed && <span>Teacher Activity</span>}
            </span>
            {!isCollapsed && (
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-slate-400 transition-transform",
                  activityOpen ? "rotate-180" : ""
                )}
              />
            )}
          </button>
          {!isCollapsed && activityOpen && (
            <div className="mt-1 space-y-0.5">
              <Link
                href="/resources"
                onClick={() => isMobile && onCloseMobile()}
                className={subLinkClass(pathname === "/resources")}
              >
                <FolderKanban className="h-4 w-4 shrink-0" />
                <span>Resource Management</span>
              </Link>
              <Link
                href="/ptm"
                onClick={() => isMobile && onCloseMobile()}
                className={subLinkClass(pathname === "/ptm")}
              >
                <Users className="h-4 w-4 shrink-0" />
                <span>PTM</span>
              </Link>
              <Link
                href="/homework"
                onClick={() => isMobile && onCloseMobile()}
                className={subLinkClass(pathname === "/homework")}
              >
                <GraduationCap className="h-4 w-4 shrink-0" />
                <span className="flex-1">Homework &amp; Grading</span>
                <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#F05232]">
                  New
                </span>
              </Link>
              <Link
                href="/notes"
                onClick={() => isMobile && onCloseMobile()}
                className={subLinkClass(pathname === "/notes")}
              >
                <FileText className="h-4 w-4 shrink-0" />
                <span className="flex-1">Notes &amp; Session Records</span>
                <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#4338CA]">
                  New
                </span>
              </Link>
            </div>
          )}
        </div>

        {/* Teacher Acceptance (expandable) */}
        <div className="pt-1">
          <button
            type="button"
            aria-expanded={acceptanceOpen}
            onClick={() => {
              if (isCollapsed) {
                onToggleCollapse();
                setAcceptanceOpen(true);
              } else {
                setAcceptanceOpen((prev) => !prev);
              }
            }}
            title={isCollapsed ? "Teacher Acceptance" : undefined}
            className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100/80"
          >
            <span className="flex items-center gap-3">
              <ClipboardCheck className="h-4.5 w-4.5 shrink-0 text-slate-500" />
              {!isCollapsed && <span>Teacher Acceptance</span>}
            </span>
            {!isCollapsed && (
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-slate-400 transition-transform",
                  acceptanceOpen ? "rotate-180" : ""
                )}
              />
            )}
          </button>
          {!isCollapsed && acceptanceOpen && (
            <div className="mt-1 space-y-0.5">
              <Link
                href="/demos"
                onClick={() => isMobile && onCloseMobile()}
                className={subLinkClass(pathname === "/demos")}
              >
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>Demo Requests</span>
              </Link>
              <Link
                href="/lectures"
                onClick={() => isMobile && onCloseMobile()}
                className={subLinkClass(pathname === "/lectures")}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Lectures Acceptance</span>
              </Link>
              <Link
                href="/availability"
                onClick={() => isMobile && onCloseMobile()}
                className={subLinkClass(pathname === "/availability")}
              >
                <CalendarClock className="h-4 w-4 shrink-0" />
                <span className="flex-1">Availability &amp; Leave</span>
                <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#F05232]">
                  New
                </span>
              </Link>
            </div>
          )}
        </div>

        {/* Standalone Bottom Modules */}
        <div className="pt-2 border-t border-slate-200/70 space-y-1">
          <Link
            href="/tutor-connect"
            onClick={() => isMobile && onCloseMobile()}
            title={isCollapsed ? "Tutor Connect" : undefined}
            className={navLinkClass(pathname === "/tutor-connect")}
          >
            <Video className="h-4.5 w-4.5 shrink-0" />
            {!isCollapsed && <span>Tutor Connect</span>}
          </Link>
          <Link
            href="/ai-tools"
            onClick={() => isMobile && onCloseMobile()}
            title={isCollapsed ? "AI Tools" : undefined}
            className={navLinkClass(pathname === "/ai-tools")}
          >
            <Wrench className="h-4.5 w-4.5 shrink-0" />
            {!isCollapsed && <span>AI Tools</span>}
          </Link>
          <Link
            href="/virtual-tutor"
            onClick={() => isMobile && onCloseMobile()}
            title={isCollapsed ? "Virtual AI Tutor" : undefined}
            className={navLinkClass(pathname === "/virtual-tutor")}
          >
            <Bot className="h-4.5 w-4.5 shrink-0" />
            {!isCollapsed && <span>Virtual AI Tutor</span>}
          </Link>
        </div>
      </nav>

      {/* Desktop Collapse Toggle */}
      {!isMobile && (
        <div className="px-3 pt-3 border-t border-slate-200/70">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!isCollapsed}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white/80 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex shrink-0 flex-col border-r border-slate-200/80 bg-white/95 isolated-widget transition-[width] duration-200 ease-out",
          collapsed ? "w-[72px]" : "w-[256px]"
        )}
      >
        {renderNavContent(collapsed, false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-slate-900/40"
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
              <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900">
                <FileText className="h-4 w-4 text-[#4F46E5]" />
                Workspace Menu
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
            <div className="flex-1 min-h-0 overflow-y-auto">
              {renderNavContent(false, true)}
            </div>
          </aside>
        </div>
      )}
    </>
  );
});
