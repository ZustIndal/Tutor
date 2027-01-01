"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Megaphone,
  Pin,
  X,
} from "lucide-react";
import { UserRole } from "@/types";
import {
  dismissNotificationForSession,
  GlobalNotification,
  GlobalNotificationSeverity,
  loadDismissedNotificationIds,
  loadGlobalNotifications,
  subscribeGlobalNotifications,
} from "@/modules/notifications/global-notifications-store";
import { cn } from "@/lib/utils";

const SEVERITY_STYLES: Record<
  GlobalNotificationSeverity,
  { wrap: string; iconClass: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  info: {
    wrap: "border-sky-200 bg-sky-50/95 text-sky-950",
    iconClass: "text-[#0EA5E9]",
    Icon: Info,
  },
  success: {
    wrap: "border-emerald-200 bg-emerald-50/95 text-emerald-950",
    iconClass: "text-emerald-600",
    Icon: CheckCircle2,
  },
  warning: {
    wrap: "border-amber-300 bg-amber-50/95 text-amber-950",
    iconClass: "text-amber-600",
    Icon: AlertTriangle,
  },
  urgent: {
    wrap: "border-rose-300 bg-[#F05232] text-white",
    iconClass: "text-white",
    Icon: Megaphone,
  },
};

function noticeboardHrefForRole(role: UserRole): string {
  if (role === "admin") return "/admin?tab=alerts";
  if (role === "parent") return "/parent?tab=noticeboard";
  if (role === "student") return "/student?tab=noticeboard";
  return "/noticeboard";
}

export function GlobalNotificationBanner({ role }: { role: UserRole }) {
  const [items, setItems] = useState<GlobalNotification[]>([]);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setDismissedIds(loadDismissedNotificationIds());
    const sync = () => setItems(loadGlobalNotifications());
    sync();
    return subscribeGlobalNotifications(sync);
  }, []);

  const scopedActive = useMemo(
    () =>
      items
        .filter((n) => n.active && n.targets.includes(role))
        .sort((a, b) => {
          if (Boolean(a.pinned) !== Boolean(b.pinned)) {
            return a.pinned ? -1 : 1;
          }
          return b.createdAt.localeCompare(a.createdAt);
        }),
    [items, role]
  );

  const visibleItems = useMemo(
    () => scopedActive.filter((n) => !dismissedIds.has(n.id)),
    [scopedActive, dismissedIds]
  );

  if (visibleItems.length === 0) return null;

  const extraCount = Math.max(0, visibleItems.length - 2);
  const boardHref = noticeboardHrefForRole(role);

  const handleDismiss = (id: string) => {
    dismissNotificationForSession(id);
    setDismissedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  return (
    <div
      role="region"
      aria-label="Global platform announcements"
      className="mx-auto w-full max-w-[1440px] space-y-2 px-3 pt-3 sm:px-5 lg:px-8"
    >
      {visibleItems.slice(0, 2).map((item) => {
        const style = SEVERITY_STYLES[item.severity];
        const Icon = style.Icon;
        return (
          <div
            key={item.id}
            role="status"
            className={cn(
              "flex items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs shadow-2xs",
              style.wrap
            )}
          >
            <div className="flex min-w-0 items-start gap-2.5">
              <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", style.iconClass)} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  {item.pinned && (
                    <span
                      className={cn(
                        "inline-flex items-center gap-0.5 rounded px-1.5 py-0.2 text-[9.5px] font-extrabold uppercase",
                        item.severity === "urgent"
                          ? "bg-white/25 text-white"
                          : "bg-[#141226] text-white"
                      )}
                    >
                      <Pin className="h-2.5 w-2.5" />
                      Pinned
                    </span>
                  )}
                  <span className="font-extrabold">{item.title}</span>
                  {item.message && (
                    <span className="opacity-90">{item.message}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <Link
                href={boardHref}
                className={cn(
                  "hidden sm:inline-flex rounded-lg px-2 py-1 text-[10.5px] font-bold whitespace-nowrap transition-colors",
                  item.severity === "urgent"
                    ? "bg-white/20 text-white hover:bg-white/30"
                    : "bg-white/80 text-slate-800 hover:bg-white border border-black/5"
                )}
              >
                {extraCount > 0 ? `Noticeboard (+${extraCount})` : "Noticeboard"}
              </Link>
              <button
                type="button"
                onClick={() => handleDismiss(item.id)}
                aria-label={`Dismiss announcement ${item.title}`}
                className={cn(
                  "shrink-0 rounded-lg p-1 transition-colors",
                  item.severity === "urgent"
                    ? "hover:bg-white/20"
                    : "hover:bg-black/5"
                )}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
