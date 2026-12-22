"use client";

import React, { useState } from "react";
import { BRAND_CONFIG, TimezoneCode } from "@/lib/brand";
import { AVAILABILITY_HOURS, DAYS_OF_WEEK } from "@/data";
import { cn, convertTime } from "@/lib/utils";

interface SlotCellProps {
  day: string;
  hourIST: string;
  formattedTime: string;
  active: boolean;
  compactMobile?: boolean;
  onToggle: (day: string, hourIST: string) => void;
}

const SlotCell = React.memo(function SlotCell({
  day,
  hourIST,
  formattedTime,
  active,
  compactMobile = false,
  onToggle,
}: SlotCellProps) {
  if (compactMobile) {
    return (
      <button
        type="button"
        onClick={() => onToggle(day, hourIST)}
        aria-pressed={active}
        className={cn(
          "flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors",
          active
            ? "border-emerald-300 bg-emerald-50 text-emerald-700"
            : "border-slate-200 bg-slate-50 text-slate-500"
        )}
      >
        <span className="tabular-nums">{formattedTime}</span>
        <span>{active ? "Open" : "Off"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onToggle(day, hourIST)}
      aria-pressed={active}
      aria-label={`${day} at ${formattedTime} ${active ? "Available" : "Blocked"}`}
      className={cn(
        "h-9 w-full rounded-xl border text-[11px] font-bold transition-colors",
        active
          ? "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
          : "border-slate-200/80 bg-slate-50 text-slate-400 hover:border-slate-300 hover:bg-slate-100"
      )}
    >
      {active ? "Open" : "—"}
    </button>
  );
});

interface AvailabilityWeeklyGridProps {
  grid: Record<string, boolean>;
  timezone: TimezoneCode;
  onToggleSlot: (day: string, hour: string) => void;
}

export const AvailabilityWeeklyGrid = React.memo(function AvailabilityWeeklyGrid({
  grid,
  timezone,
  onToggleSlot,
}: AvailabilityWeeklyGridProps) {
  const [mobileDay, setMobileDay] = useState<string>("Mon");

  return (
    <section className="isolated-widget overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5">
        <h2 className="text-sm font-bold text-slate-900">
          Weekly Slot Matrix (Displayed in {timezone})
        </h2>
        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <span className="h-3 w-3 rounded bg-emerald-500" />
            Available
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <span className="h-3 w-3 rounded border border-slate-300 bg-slate-100" />
            Blocked
          </span>
        </div>
      </div>

      {/* Mobile Day-Picker + Touch Slot Grid */}
      <div className="p-4 md:hidden">
        <div className="flex gap-1.5 overflow-x-auto pb-2 no-scrollbar">
          {DAYS_OF_WEEK.map((day) => {
            const dayOpenCount = AVAILABILITY_HOURS.filter(
              (h) => grid[`${day}-${h}`]
            ).length;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setMobileDay(day)}
                className={cn(
                  "shrink-0 rounded-xl border px-3 py-2 text-xs font-bold transition-colors",
                  mobileDay === day
                    ? "border-[#EE4D62] bg-rose-50 text-[#E61E2A]"
                    : "border-slate-200 bg-white text-slate-600"
                )}
              >
                {day} ({dayOpenCount})
              </button>
            );
          })}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {AVAILABILITY_HOURS.map((hourIST) => {
            const converted = convertTime(
              hourIST,
              BRAND_CONFIG.defaultTeacher.primaryTimezone,
              timezone
            );
            return (
              <SlotCell
                key={`m-${mobileDay}-${hourIST}`}
                day={mobileDay}
                hourIST={hourIST}
                formattedTime={converted.formattedTime}
                active={Boolean(grid[`${mobileDay}-${hourIST}`])}
                compactMobile
                onToggle={onToggleSlot}
              />
            );
          })}
        </div>
      </div>

      {/* Desktop & Tablet 7-Day Weekly Matrix */}
      <div className="hidden md:block overflow-x-auto thin-scrollbar p-4">
        <table className="w-full min-w-[680px] border-separate border-spacing-1.5 text-center text-xs">
          <thead>
            <tr>
              <th className="w-28 py-2 text-left text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Hour ({timezone})
              </th>
              {DAYS_OF_WEEK.map((day) => (
                <th
                  key={day}
                  className="py-2 text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {AVAILABILITY_HOURS.map((hourIST) => {
              const converted = convertTime(
                hourIST,
                BRAND_CONFIG.defaultTeacher.primaryTimezone,
                timezone
              );
              return (
                <tr key={hourIST}>
                  <td className="pr-2 text-left font-semibold text-slate-600 tabular-nums">
                    {converted.formattedTime}
                    {converted.shiftBadge && (
                      <span className="ml-1 text-[10px] text-amber-600">
                        {converted.shiftBadge}
                      </span>
                    )}
                  </td>
                  {DAYS_OF_WEEK.map((day) => (
                    <td key={`${day}-${hourIST}`}>
                      <SlotCell
                        day={day}
                        hourIST={hourIST}
                        formattedTime={converted.formattedTime}
                        active={Boolean(grid[`${day}-${hourIST}`])}
                        onToggle={onToggleSlot}
                      />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
});
