"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Megaphone,
  PauseCircle,
  Pin,
  PlayCircle,
  Send,
  Trash2,
} from "lucide-react";
import { UserRole } from "@/types";
import {
  createGlobalNotification,
  deleteGlobalNotification,
  GlobalNotification,
  GlobalNotificationSeverity,
  loadGlobalNotifications,
  subscribeGlobalNotifications,
  toggleGlobalNotificationActive,
  toggleGlobalNotificationPinned,
} from "@/modules/notifications/global-notifications-store";
import { cn } from "@/lib/utils";

const ALL_ROLES: Array<{ role: UserRole; label: string }> = [
  { role: "tutor", label: "Tutor" },
  { role: "student", label: "Student" },
  { role: "parent", label: "Parent" },
  { role: "admin", label: "Admin" },
];

const SEVERITIES: Array<{
  id: GlobalNotificationSeverity;
  label: string;
  previewClass: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "info",
    label: "Info",
    previewClass: "border-sky-200 bg-sky-50 text-sky-950",
    Icon: Info,
  },
  {
    id: "success",
    label: "Success",
    previewClass: "border-emerald-200 bg-emerald-50 text-emerald-950",
    Icon: CheckCircle2,
  },
  {
    id: "warning",
    label: "Warning",
    previewClass: "border-amber-300 bg-amber-50 text-amber-950",
    Icon: AlertTriangle,
  },
  {
    id: "urgent",
    label: "Urgent",
    previewClass: "border-rose-300 bg-[#F05232] text-white",
    Icon: Megaphone,
  },
];

export function AdminGlobalNotificationsTab() {
  const [items, setItems] = useState<GlobalNotification[]>([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [severity, setSeverity] = useState<GlobalNotificationSeverity>("info");
  const [pinned, setPinned] = useState(false);
  const [targets, setTargets] = useState<UserRole[]>([
    "tutor",
    "student",
    "parent",
    "admin",
  ]);
  const [error, setError] = useState("");

  useEffect(() => {
    const sync = () => setItems(loadGlobalNotifications());
    sync();
    return subscribeGlobalNotifications(sync);
  }, []);

  const toggleTarget = (role: UserRole) => {
    setTargets((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please enter a notification title.");
      return;
    }
    if (targets.length === 0) {
      setError("Select at least one target portal.");
      return;
    }
    setError("");
    createGlobalNotification({ title, message, severity, targets, pinned });
    setTitle("");
    setMessage("");
    setPinned(false);
  };

  const activeSeverityMeta =
    SEVERITIES.find((s) => s.id === severity) ?? SEVERITIES[0];
  const PreviewIcon = activeSeverityMeta.Icon;

  return (
    <div className="space-y-5">
      {/* Publish Form */}
      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="border-b border-slate-100 pb-3">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#141226]">
              <Megaphone className="h-4 w-4 text-[#4F46E5]" />
              Global Noticeboard &amp; Broadcast Manager
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Post pinned notices or urgent banners — they appear both as a top
              banner AND inside every selected portal&apos;s permanent{" "}
              <strong>Noticeboard</strong>.
            </p>
        </div>

        <form onSubmit={handlePublish} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="gn-title"
                className="block text-xs font-bold text-slate-700"
              >
                Headline *
              </label>
              <input
                id="gn-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError("");
                }}
                placeholder="e.g. Scheduled Maintenance Tonight (11:00 PM IST)"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#4F46E5]"
              />
            </div>

            <div>
              <label
                htmlFor="gn-severity"
                className="block text-xs font-bold text-slate-700"
              >
                Banner Style
              </label>
              <select
                id="gn-severity"
                value={severity}
                onChange={(e) =>
                  setSeverity(e.target.value as GlobalNotificationSeverity)
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#4F46E5]"
              >
                {SEVERITIES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="gn-msg"
              className="block text-xs font-bold text-slate-700"
            >
              Details (optional)
            </label>
            <textarea
              id="gn-msg"
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Short helpful message displayed right after the headline..."
              className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#4F46E5]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-bold text-slate-600">
                Target Portals:
              </span>
              <button
                type="button"
                onClick={() =>
                  setTargets(["tutor", "student", "parent", "admin"])
                }
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors",
                  targets.length === 4
                    ? "border-[#141226] bg-[#141226] text-white"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                )}
              >
                All Portals
              </button>
              {ALL_ROLES.map((r) => {
                const selected = targets.includes(r.role);
                return (
                  <button
                    key={r.role}
                    type="button"
                    onClick={() => toggleTarget(r.role)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors",
                      selected
                        ? "border-[#4F46E5] bg-indigo-50 text-[#4338CA]"
                        : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                    )}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#141226]"
                />
                <Pin className="h-3 w-3" />
                Pin to top
              </label>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#4338CA]"
              >
                <Send className="h-3.5 w-3.5" />
                Post to Noticeboard
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs font-semibold text-[#F05232]">{error}</p>
          )}

          {/* Live Preview */}
          {(title.trim() || message.trim()) && (
            <div className="space-y-1.5 border-t border-slate-100 pt-3">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Live Banner Preview
              </p>
              <div
                className={cn(
                  "flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs",
                  activeSeverityMeta.previewClass
                )}
              >
                <PreviewIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <span className="font-extrabold">
                    {title.trim() || "Headline preview"}
                  </span>
                  {message.trim() && (
                    <span className="ml-1.5 opacity-90">{message.trim()}</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </form>
      </section>

      {/* Active & Past Alerts */}
      <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-extrabold text-[#141226]">
          Published Global Notifications ({items.length})
        </h3>

        {items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-8 text-center text-xs text-slate-500">
            No global notifications published yet. Use the form above to send a
            banner to any or all portals.
          </p>
        ) : (
          <div className="space-y-2.5">
            {items.map((item) => {
              const sev =
                SEVERITIES.find((s) => s.id === item.severity) ?? SEVERITIES[0];
              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex flex-wrap items-start justify-between gap-3 rounded-xl border p-3.5 text-xs",
                    item.active
                      ? "border-slate-200 bg-white"
                      : "border-slate-200 bg-slate-50/80 opacity-70"
                  )}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[10px] font-extrabold capitalize",
                          sev.previewClass
                        )}
                      >
                        {item.severity}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-bold",
                          item.active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-200 text-slate-600"
                        )}
                      >
                        {item.active ? "Live" : "Paused"}
                      </span>
                      {item.targets.map((role) => (
                        <span
                          key={role}
                          className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold capitalize text-[#4338CA]"
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                    <p className="font-bold text-slate-900">{item.title}</p>
                    {item.message && (
                      <p className="text-slate-600">{item.message}</p>
                    )}
                    <p className="text-[10.5px] text-slate-400 tabular-nums">
                      Published{" "}
                      {new Date(item.createdAt).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleGlobalNotificationPinned(item.id)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors",
                        item.pinned
                          ? "border-[#141226] bg-[#141226] text-white"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      <Pin className="h-3 w-3" />
                      {item.pinned ? "Pinned" : "Pin"}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleGlobalNotificationActive(item.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                    >
                      {item.active ? (
                        <>
                          <PauseCircle className="h-3.5 w-3.5 text-amber-600" />
                          Pause
                        </>
                      ) : (
                        <>
                          <PlayCircle className="h-3.5 w-3.5 text-emerald-600" />
                          Resume
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete alert ${item.title}`}
                      onClick={() => deleteGlobalNotification(item.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-[#F05232]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
