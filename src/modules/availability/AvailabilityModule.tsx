"use client";

import React, { useMemo, useState } from "react";
import { Copy, Save } from "lucide-react";
import {
  usePlatformData,
  usePreferences,
} from "@/components/providers/PlatformProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import { cn } from "@/lib/utils";
import { AvailabilityWeeklyGrid } from "./AvailabilityWeeklyGrid";
import { BlockedDatesSection } from "./BlockedDatesSection";

export function AvailabilityModule() {
  const {
    availability,
    toggleAvailabilitySlot,
    copyMondayToWeekdays,
    updateAvailabilitySettings,
    addBlockedDate,
    removeBlockedDate,
  } = usePlatformData();
  const { timezone } = usePreferences();

  const [bufferMinutes, setBufferMinutes] = useState<0 | 10 | 15>(
    availability.bufferMinutes
  );
  const [maxDailyClasses, setMaxDailyClasses] = useState<number>(
    availability.maxDailyClasses
  );

  const totalOpenHours = useMemo(
    () => Object.values(availability.grid).filter(Boolean).length,
    [availability.grid]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        section="Teacher Acceptance"
        title="Availability & Leave Manager"
        subtitle={
          <>
            Click any hourly block to toggle open teaching slots ·{" "}
            <strong className="text-slate-800 tabular-nums">
              {totalOpenHours} hrs/week
            </strong>{" "}
            currently open.
          </>
        }
        actions={
          <>
            <button
              type="button"
              onClick={copyMondayToWeekdays}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Copy className="h-3.5 w-3.5 text-[#0EA5E9]" />
              Copy Monday to Weekdays
            </button>
            <button
              type="button"
              onClick={() => updateAvailabilitySettings(bufferMinutes, maxDailyClasses)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#4338CA]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Preferences
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Buffer Time Between Classes
          </label>
          <p className="mt-0.5 text-xs text-slate-500">
            Automatic recovery gap enforced between back-to-back sessions
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {([0, 10, 15] as const).map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setBufferMinutes(mins)}
                className={cn(
                  "rounded-xl border py-2.5 text-xs font-bold tabular-nums transition-all",
                  bufferMinutes === mins
                    ? "border-[#0EA5E9] bg-blue-50 text-[#0EA5E9]"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                )}
              >
                {mins} min
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <label
            htmlFor="max-daily-classes"
            className="text-xs font-bold uppercase tracking-wider text-slate-500"
          >
            Maximum Daily Classes
          </label>
          <p className="mt-0.5 text-xs text-slate-500">
            Cap daily bookings to prevent educator fatigue across timezones
          </p>
          <div className="mt-3 flex items-center gap-4">
            <input
              id="max-daily-classes"
              type="range"
              min={1}
              max={10}
              value={maxDailyClasses}
              onChange={(e) => setMaxDailyClasses(Number(e.target.value))}
              className="flex-1 accent-[#4F46E5]"
            />
            <span className="tabular-nums rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-extrabold text-slate-900">
              {maxDailyClasses} / day
            </span>
          </div>
        </div>
      </div>

      <AvailabilityWeeklyGrid
        grid={availability.grid}
        timezone={timezone}
        onToggleSlot={toggleAvailabilitySlot}
      />

      <BlockedDatesSection
        blockedDates={availability.blockedDates}
        onAdd={addBlockedDate}
        onRemove={removeBlockedDate}
      />
    </div>
  );
}
