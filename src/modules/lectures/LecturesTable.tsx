import React from "react";
import { LectureRequest } from "@/types";
import { DensityMode } from "@/components/providers/PlatformProvider";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TimezoneValue } from "@/components/ui/TimezoneValue";
import { cn, formatShortDate } from "@/lib/utils";

const REQUEST_TYPE_BADGE: Record<LectureRequest["requestType"], string> = {
  "1-on-1 Live": "bg-rose-50 text-[#E61E2A] border-rose-200",
  "Exam Prep": "bg-blue-50 text-[#1A84E6] border-blue-200",
  "Crash Course": "bg-amber-50 text-amber-800 border-amber-200",
  Batch: "bg-cyan-50 text-[#0D94B0] border-cyan-200",
};

interface LecturesTableProps {
  rows: LectureRequest[];
  density: DensityMode;
  onViewSlots: (lectureId: string) => void;
}

export const LecturesTable = React.memo(function LecturesTable({
  rows,
  density,
  onViewSlots,
}: LecturesTableProps) {
  const rowPadding = density === "compact" ? "py-2.5" : "py-4";

  return (
    <div className="hidden xl:block overflow-x-auto thin-scrollbar">
      <table className="w-full min-w-[1160px] text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-4 py-3.5">Student</th>
            <th className="px-4 py-3.5">Course Name</th>
            <th className="px-4 py-3.5">Subject</th>
            <th className="px-4 py-3.5">Start Date</th>
            <th className="px-4 py-3.5">End Date</th>
            <th className="px-4 py-3.5">Preferred Timings</th>
            <th className="px-4 py-3.5 text-center">Failed</th>
            <th className="px-4 py-3.5 text-center">Total</th>
            <th className="px-4 py-3.5">Request Type</th>
            <th className="px-4 py-3.5 text-right">Slots</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((lec) => (
            <tr key={lec.id} className="deferred-row transition-colors hover:bg-slate-50/80">
              <td className={cn("px-4", rowPadding)}>
                <div className="font-semibold text-slate-900">{lec.studentName}</div>
                <div className="text-xs text-slate-500 tabular-nums">
                  {lec.studentId} · {lec.studentGrade}
                </div>
              </td>
              <td className={cn("px-4", rowPadding)}>
                <div className="font-medium text-slate-800">{lec.courseName}</div>
                <StatusBadge label={lec.status} className="mt-1 text-[10px]" />
              </td>
              <td className={cn("px-4 text-slate-700", rowPadding)}>{lec.subject}</td>
              <td className={cn("px-4 text-slate-700 tabular-nums", rowPadding)}>
                {formatShortDate(lec.startDate)}
              </td>
              <td className={cn("px-4 text-slate-700 tabular-nums", rowPadding)}>
                {formatShortDate(lec.endDate)}
              </td>
              <td className={cn("px-4", rowPadding)}>
                <div className="text-xs font-semibold text-slate-800">
                  {lec.preferredTimings.days.join(", ")}
                </div>
                <div className="mt-0.5">
                  <TimezoneValue
                    timeIST={lec.preferredTimings.timeIST}
                    studentTimezone={lec.studentTimezone}
                    showDate={false}
                    className="text-xs"
                  />
                </div>
                <div className="text-[11px] text-slate-500">
                  {lec.preferredTimings.occurrence}
                </div>
              </td>
              <td
                className={cn(
                  "px-4 text-center font-semibold tabular-nums",
                  lec.failedClassesCount > 0 ? "text-rose-600" : "text-slate-600",
                  rowPadding
                )}
              >
                {lec.failedClassesCount}
              </td>
              <td
                className={cn(
                  "px-4 text-center font-bold text-slate-900 tabular-nums",
                  rowPadding
                )}
              >
                {lec.totalClasses}
              </td>
              <td className={cn("px-4", rowPadding)}>
                <span
                  className={cn(
                    "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                    REQUEST_TYPE_BADGE[lec.requestType]
                  )}
                >
                  {lec.requestType}
                </span>
              </td>
              <td className={cn("px-4 text-right", rowPadding)}>
                <button
                  type="button"
                  onClick={() => onViewSlots(lec.id)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#1A84E6] transition-colors hover:bg-blue-50"
                >
                  <span>view Slots</span>
                  <span className="tabular-nums rounded bg-blue-100/80 px-1.5 py-0.5 text-[10px]">
                    {lec.slots.length}
                  </span>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});
