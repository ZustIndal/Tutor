"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  CalendarClock,
  CheckCheck,
  FileCheck2,
  Sparkles,
} from "lucide-react";
import { NotificationItem, UserRole } from "@/types";
import {
  usePlatformData,
  usePreferences,
} from "@/components/providers/PlatformProvider";
import { cn } from "@/lib/utils";

/**
 * Ensures clicking a notification NEVER kicks a user into another role's portal.
 * Resolves to the exact matching page/tab inside the active portal.
 */
function resolveNotificationHref(
  item: NotificationItem,
  role: UserRole
): string {
  const titleLower = item.title.toLowerCase();
  const isAttendance = titleLower.includes("attendance");
  const isTutorApplication =
    titleLower.includes("tutor application") ||
    titleLower.includes("registered");

  if (role === "parent") {
    if (isAttendance) return "/parent?tab=attendance";
    if (item.category === "ptm") return "/parent?tab=ptm";
    if (item.category === "demo") return "/parent?tab=demos";
    if (item.category === "homework") return "/parent?tab=homework";
    if (item.href === "/lectures") return "/parent?tab=attendance";
    return "/parent?tab=overview";
  }

  if (role === "student") {
    if (isAttendance) return "/student?tab=attendance";
    if (item.category === "homework") return "/student?tab=homework";
    if (item.category === "resource") return "/student?tab=resources";
    if (item.href === "/lectures" || item.category === "ptm") {
      return "/student?tab=classes";
    }
    return "/student?tab=classes";
  }

  if (role === "admin") {
    if (isAttendance) return "/admin?tab=attendance";
    if (item.category === "ptm") return "/admin?tab=counsellor";
    if (item.category === "resource") return "/admin?tab=resources";
    if (isTutorApplication || item.href === "/admin") return "/admin?tab=tutors";
    if (item.href === "/students") return "/admin?tab=assignments";
    if (item.category === "demo") return "/admin?tab=overview";
    return "/admin?tab=overview";
  }

  // Tutor TMS — never redirect Tutor into /admin, /parent, or /student
  if (isAttendance) return "/notes?tab=attendance";
  if (
    item.href.startsWith("/admin") ||
    item.href.startsWith("/parent") ||
    item.href.startsWith("/student")
  ) {
    if (item.category === "ptm") return "/ptm";
    if (item.category === "homework") return "/homework";
    if (item.category === "resource") return "/resources";
    if (item.category === "demo") return "/demos";
    return "/lectures";
  }

  return item.href || "/lectures";
}

export function NotificationPopover({
  portalRole,
}: {
  portalRole?: UserRole;
}) {
  const router = useRouter();
  const { activeRole } = usePreferences();
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePlatformData();

  const effectiveRole = portalRole ?? activeRole;

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const iconForCategory = (cat: string) => {
    switch (cat) {
      case "demo":
        return <Sparkles className="h-4 w-4 text-[#4F46E5]" />;
      case "homework":
        return <FileCheck2 className="h-4 w-4 text-emerald-600" />;
      case "ptm":
        return <CalendarClock className="h-4 w-4 text-[#0EA5E9]" />;
      default:
        return <BookOpen className="h-4 w-4 text-[#0D94B0]" />;
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open notifications"
        aria-expanded={open}
        className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-slate-200/90 bg-white/80 text-slate-600 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-900"
      >
        <Bell className="h-4 w-4" />
        {unreadNotificationsCount > 0 && (
          <span className="tabular-nums absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#4F46E5] px-1 text-[10px] font-bold text-white shadow-sm">
            {unreadNotificationsCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="glass-modal fixed inset-x-3 top-16 z-50 rounded-2xl border border-slate-200/90 p-3 shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2.5 sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 px-1">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Notifications</h3>
              <p className="text-[11px] text-slate-500 tabular-nums">
                {unreadNotificationsCount} unread updates
              </p>
            </div>
            <button
              type="button"
              onClick={markAllNotificationsRead}
              disabled={unreadNotificationsCount === 0}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#0EA5E9] transition-colors hover:bg-blue-50 disabled:opacity-40"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </button>
          </div>

          <div className="mt-2 max-h-80 space-y-1.5 overflow-y-auto thin-scrollbar pr-0.5">
            {notifications.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  markNotificationRead(item.id);
                  setOpen(false);
                  router.push(resolveNotificationHref(item, effectiveRole));
                }}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl p-2.5 text-left transition-colors",
                  item.read
                    ? "bg-white/60 hover:bg-slate-50"
                    : "bg-rose-50/45 hover:bg-rose-50/80 border border-rose-100"
                )}
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white shadow-xs border border-slate-100">
                  {iconForCategory(item.category)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-semibold text-slate-900">
                      {item.title}
                    </p>
                    {!item.read && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#4F46E5]" />
                    )}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600">
                    {item.description}
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-slate-400 tabular-nums">
                    {item.timeLabel}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
