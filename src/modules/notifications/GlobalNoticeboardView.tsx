"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Megaphone,
  Pin,
  Search,
} from "lucide-react";
import { UserRole } from "@/types";
import {
  GlobalNotification,
  GlobalNotificationSeverity,
  loadGlobalNotifications,
  subscribeGlobalNotifications,
} from "@/modules/notifications/global-notifications-store";
import { cn } from "@/lib/utils";

const SEVERITY_META: Record<
  GlobalNotificationSeverity,
  {
    label: string;
    cardClass: string;
    badgeClass: string;
    iconClass: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  urgent: {
    label: "Urgent",
    cardClass: "border-rose-300 bg-rose-50/50",
    badgeClass: "bg-[#F05232] text-white",
    iconClass: "text-[#F05232]",
    Icon: Megaphone,
  },
  warning: {
    label: "Warning",
    cardClass: "border-amber-300 bg-amber-50/50",
    badgeClass: "bg-amber-500 text-white",
    iconClass: "text-amber-600",
    Icon: AlertTriangle,
  },
  success: {
    label: "Success",
    cardClass: "border-emerald-200 bg-emerald-50/45",
    badgeClass: "bg-emerald-600 text-white",
    iconClass: "text-emerald-600",
    Icon: CheckCircle2,
  },
  info: {
    label: "Info",
    cardClass: "border-sky-200 bg-sky-50/45",
    badgeClass: "bg-[#0EA5E9] text-white",
    iconClass: "text-[#0EA5E9]",
    Icon: Info,
  },
};

export function GlobalNoticeboardView({ role }: { role: UserRole }) {
  const [items, setItems] = useState<GlobalNotification[]>([]);
  const [severityFilter, setSeverityFilter] = useState<
    "all" | GlobalNotificationSeverity
  >("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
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

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scopedActive.filter((n) => {
      if (severityFilter !== "all" && n.severity !== severityFilter) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.message.toLowerCase().includes(q)
      );
    });
  }, [scopedActive, severityFilter, query]);

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#141226]">
            <Megaphone className="h-4 w-4 text-[#4F46E5]" />
            Global Noticeboard ({visible.length})
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            All official announcements posted by Admin for your portal — stays
            readable here even if you dismiss the top banner.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(["all", "urgent", "warning", "success", "info"] as const).map(
              (sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setSeverityFilter(sev)}
                  className={cn(
                    "rounded-lg px-2.5 py-1.5 text-[11px] font-bold capitalize transition-colors",
                    severityFilter === sev
                      ? "bg-[#141226] text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                  )}
                >
                  {sev}
                </button>
              )
            )}
          </div>

          <div className="relative min-w-0 flex-1 sm:w-52 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notices..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none focus:border-[#4F46E5] focus:bg-white"
            />
          </div>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
          <Megaphone className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2 text-xs font-bold text-slate-700">
            No notices on the board right now
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Admin announcements targeting your portal will appear here live.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {visible.map((item) => {
            const meta = SEVERITY_META[item.severity];
            const Icon = meta.Icon;
            return (
              <article
                key={item.id}
                className={cn(
                  "flex flex-col justify-between rounded-2xl border p-4 text-xs shadow-2xs",
                  meta.cardClass
                )}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Icon className={cn("h-4 w-4 shrink-0", meta.iconClass)} />
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-extrabold",
                          meta.badgeClass
                        )}
                      >
                        {meta.label}
                      </span>
                      {item.pinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#141226] px-2 py-0.5 text-[10px] font-bold text-white">
                          <Pin className="h-2.5 w-2.5" />
                          Pinned
                        </span>
                      )}
                    </div>
                    <span className="text-[10.5px] font-medium text-slate-500 tabular-nums">
                      {new Date(item.createdAt).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-sm font-extrabold text-slate-900">
                    {item.title}
                  </h3>
                  {item.message && (
                    <p className="mt-1 leading-relaxed text-slate-700">
                      {item.message}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
