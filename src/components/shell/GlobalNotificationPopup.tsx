"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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
  GlobalNotification,
  GlobalNotificationSeverity,
  loadGlobalNotifications,
  loadSeenPopupIds,
  markPopupSeen,
  subscribeGlobalNotifications,
} from "@/modules/notifications/global-notifications-store";
import { cn } from "@/lib/utils";

const SEVERITY_UI: Record<
  GlobalNotificationSeverity,
  {
    label: string;
    headerClass: string;
    badgeClass: string;
    iconWrap: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  urgent: {
    label: "Urgent Alert",
    headerClass: "bg-[#F05232] text-white",
    badgeClass: "bg-white/20 text-white",
    iconWrap: "bg-white/20 text-white",
    Icon: Megaphone,
  },
  warning: {
    label: "Important Warning",
    headerClass: "bg-amber-500 text-slate-950",
    badgeClass: "bg-slate-950/15 text-slate-950",
    iconWrap: "bg-slate-950/10 text-slate-950",
    Icon: AlertTriangle,
  },
  success: {
    label: "Announcement",
    headerClass: "bg-emerald-600 text-white",
    badgeClass: "bg-white/20 text-white",
    iconWrap: "bg-white/20 text-white",
    Icon: CheckCircle2,
  },
  info: {
    label: "New Notice",
    headerClass: "bg-[#4F46E5] text-white",
    badgeClass: "bg-white/20 text-white",
    iconWrap: "bg-white/20 text-white",
    Icon: Info,
  },
};

function boardHrefForRole(role: UserRole): string {
  if (role === "admin") return "/admin?tab=alerts";
  if (role === "parent") return "/parent?tab=noticeboard";
  if (role === "student") return "/student?tab=noticeboard";
  return "/noticeboard";
}

export function GlobalNotificationPopup({ role }: { role: UserRole }) {
  const router = useRouter();
  const [items, setItems] = useState<GlobalNotification[]>([]);
  const [seenIds, setSeenIds] = useState<Set<string>>(new Set());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSeenIds(loadSeenPopupIds(role));
    const sync = () => setItems(loadGlobalNotifications());
    sync();
    setReady(true);
    return subscribeGlobalNotifications(sync);
  }, [role]);

  const queue = useMemo(() => {
    if (!ready) return [];
    return items
      .filter((n) => n.active && n.targets.includes(role) && !seenIds.has(n.id))
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [ready, items, role, seenIds]);

  const active = queue[0];

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        markPopupSeen(role, active.id);
        setSeenIds((prev) => {
          const next = new Set(prev);
          next.add(active.id);
          return next;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, role]);

  if (!active) return null;

  const ui = SEVERITY_UI[active.severity];
  const Icon = ui.Icon;

  const acknowledge = () => {
    markPopupSeen(role, active.id);
    setSeenIds((prev) => {
      const next = new Set(prev);
      next.add(active.id);
      return next;
    });
  };

  const openNoticeboard = () => {
    acknowledge();
    router.push(boardHrefForRole(role));
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="global-notice-popup-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header Bar */}
        <div
          className={cn(
            "flex items-center justify-between gap-3 px-5 py-3.5",
            ui.headerClass
          )}
        >
          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                ui.iconWrap
              )}
            >
              <Icon className="h-4 w-4" />
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-extrabold uppercase tracking-wider">
                {ui.label}
              </span>
              {active.pinned && (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold",
                    ui.badgeClass
                  )}
                >
                  <Pin className="h-2.5 w-2.5" />
                  Pinned
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={acknowledge}
            aria-label="Close notice popup"
            className="rounded-lg p-1 opacity-85 transition-opacity hover:bg-black/10 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-3 p-5">
          <div>
            <h2
              id="global-notice-popup-title"
              className="text-base font-extrabold text-[#141226]"
            >
              {active.title}
            </h2>
            <p className="mt-0.5 text-[11px] font-medium text-slate-400 tabular-nums">
              Posted by Admin ·{" "}
              {new Date(active.createdAt).toLocaleString(undefined, {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>

          {active.message && (
            <p className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700">
              {active.message}
            </p>
          )}

          {queue.length > 1 && (
            <p className="text-[11px] font-semibold text-slate-500">
              +{queue.length - 1} more new notice
              {queue.length - 1 === 1 ? "" : "s"} waiting
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={openNoticeboard}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Open Noticeboard
            </button>
            <button
              type="button"
              onClick={acknowledge}
              className="rounded-xl bg-[#141226] px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              Got it
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
