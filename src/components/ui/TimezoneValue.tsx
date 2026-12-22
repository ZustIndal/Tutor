"use client";

import React from "react";
import { BRAND_CONFIG, TimezoneCode } from "@/lib/brand";
import { convertTime, format24To12, formatShortDate } from "@/lib/utils";
import { useTimezone } from "@/components/providers/PlatformProvider";

interface TimezoneValueProps {
  dateISO?: string;
  timeIST: string;
  studentTimezone: TimezoneCode;
  showDate?: boolean;
  className?: string;
}

export const TimezoneValue = React.memo(function TimezoneValue({
  dateISO,
  timeIST,
  studentTimezone,
  showDate = true,
  className = "",
}: TimezoneValueProps) {
  const timezone = useTimezone();
  const baseTz = BRAND_CONFIG.defaultTeacher.primaryTimezone;
  const converted = convertTime(timeIST, baseTz, timezone, dateISO);
  const studentLocal = convertTime(timeIST, baseTz, studentTimezone, dateISO);

  const tooltip = `Student local (${studentTimezone}): ${
    dateISO ? `${studentLocal.formattedDate} · ` : ""
  }${studentLocal.formattedTime}`;

  return (
    <span
      title={tooltip}
      className={`inline-flex flex-wrap items-center gap-1 tabular-nums cursor-help ${className}`}
    >
      {showDate && dateISO && (
        <span className="font-medium text-slate-800">{converted.formattedDate}</span>
      )}
      {showDate && dateISO && <span className="text-slate-300">·</span>}
      <span className="font-semibold text-slate-900">{converted.formattedTime}</span>
      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
        {converted.tzCode}
      </span>
      {converted.shiftBadge && (
        <span className="rounded bg-amber-50 px-1 py-0.5 text-[10px] font-semibold text-amber-700">
          {converted.shiftBadge}
        </span>
      )}
    </span>
  );
});

export function StudentOriginalHint({
  timeIST,
  studentTimezone,
  dateISO,
}: {
  timeIST: string;
  studentTimezone: TimezoneCode;
  dateISO?: string;
}) {
  const baseTz = BRAND_CONFIG.defaultTeacher.primaryTimezone;
  const studentLocal = convertTime(timeIST, baseTz, studentTimezone, dateISO);
  return (
    <span className="text-[11px] text-slate-500 tabular-nums">
      Student ({studentTimezone}):{" "}
      {dateISO ? `${formatShortDate(studentLocal.dateISO)} · ` : ""}
      {format24To12(studentLocal.time24)}
    </span>
  );
}
