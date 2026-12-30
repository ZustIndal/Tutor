"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Globe, RotateCcw, Sliders, X } from "lucide-react";
import { TIMEZONE_OPTIONS } from "@/lib/brand";
import {
  useOverlays,
  usePlatformData,
  usePreferences,
} from "@/components/providers/PlatformProvider";
import { cn } from "@/lib/utils";

export function AccountSettingsModal() {
  const router = useRouter();
  const { isAccountSettingsOpen, setAccountSettingsOpen } = useOverlays();
  const { teacher, timezone, setTimezone, density, setDensity } =
    usePreferences();
  const { resetDemoData } = usePlatformData();

  useEffect(() => {
    if (!isAccountSettingsOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccountSettingsOpen(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isAccountSettingsOpen, setAccountSettingsOpen]);

  if (!isAccountSettingsOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/40 p-4"
      onClick={() => setAccountSettingsOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-settings-title"
        className="glass-modal max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/80 p-5 shadow-2xl sm:p-6 thin-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/70 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#4F46E5] to-[#F05232] text-sm font-bold text-white shadow-sm">
              {teacher.initials}
            </div>
            <div>
              <h2 id="account-settings-title" className="text-lg font-bold text-slate-900">
                Account & Preferences
              </h2>
              <p className="text-xs text-slate-500">
                {teacher.name} · {teacher.role} · {teacher.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAccountSettingsOpen(false)}
            aria-label="Close account settings"
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Timezone setting */}
          <div>
            <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Globe className="h-3.5 w-3.5 text-[#0EA5E9]" />
              Active Workspace Timezone
            </label>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {TIMEZONE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setTimezone(opt.code)}
                  className={cn(
                    "rounded-xl border py-2 text-xs font-semibold transition-all",
                    timezone === opt.code
                      ? "border-[#4F46E5] bg-rose-50 text-[#F05232] shadow-xs"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  )}
                >
                  {opt.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Density setting */}
          <div>
            <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Sliders className="h-3.5 w-3.5 text-[#0D94B0]" />
              Table & Workspace Density
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              {(["comfortable", "compact"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setDensity(mode)}
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-left transition-all",
                    density === mode
                      ? "border-[#0EA5E9] bg-blue-50/70 text-slate-900"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  )}
                >
                  <p className="text-xs font-bold capitalize">{mode}</p>
                  <p className="text-[11px] text-slate-500">
                    {mode === "comfortable"
                      ? "Generous row spacing & glass breathability"
                      : "Tighter rows for high-volume review"}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Quick link to Availability */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5">
            <div className="flex items-center gap-2.5">
              <CalendarClock className="h-4 w-4 text-[#4F46E5]" />
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Weekly Teaching Slots & Time Off
                </p>
                <p className="text-[11px] text-slate-500">
                  Manage hourly availability, buffers, and vacation dates
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setAccountSettingsOpen(false);
                router.push("/availability");
              }}
              className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#0EA5E9] border border-slate-200 shadow-2xs hover:bg-slate-50"
            >
              Open Manager
            </button>
          </div>

          {/* Reset Demo Data */}
          <div className="flex items-center justify-between rounded-xl border border-rose-200/70 bg-rose-50/40 p-3.5">
            <div>
              <p className="text-xs font-semibold text-slate-900">Reset Demo Data</p>
              <p className="text-[11px] text-slate-600">
                Restore original schedules, grades, resources, and notifications
              </p>
            </div>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#F05232] transition-colors hover:bg-rose-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
