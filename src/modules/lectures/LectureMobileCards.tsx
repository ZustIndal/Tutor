import React from "react";
import { LectureRequest } from "@/types";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TimezoneValue } from "@/components/ui/TimezoneValue";
import { formatShortDate } from "@/lib/utils";

interface LectureMobileCardsProps {
  rows: LectureRequest[];
  onViewSlots: (lectureId: string) => void;
}

export function LectureMobileCards({ rows, onViewSlots }: LectureMobileCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2 xl:hidden">
      {rows.map((lec) => (
        <div
          key={lec.id}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-slate-900">{lec.studentName}</p>
              <p className="text-xs text-slate-500 tabular-nums">
                {lec.studentId} · {lec.subject} · {lec.studentGrade}
              </p>
            </div>
            <StatusBadge label={lec.status} />
          </div>

          <p className="mt-2.5 text-sm font-semibold text-slate-800">{lec.courseName}</p>

          <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">
                Dates
              </span>
              <p className="font-medium text-slate-700 tabular-nums">
                {formatShortDate(lec.startDate)} – {formatShortDate(lec.endDate)}
              </p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">
                Classes
              </span>
              <p className="font-semibold text-slate-800 tabular-nums">
                {lec.totalClasses} total · {lec.failedClassesCount} failed
              </p>
            </div>
            <div className="col-span-2">
              <span className="text-[10px] font-bold uppercase text-slate-400">
                Timings ({lec.preferredTimings.days.join(", ")})
              </span>
              <div className="mt-0.5">
                <TimezoneValue
                  timeIST={lec.preferredTimings.timeIST}
                  studentTimezone={lec.studentTimezone}
                  showDate={false}
                />
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              {lec.requestType}
            </span>
            <button
              type="button"
              onClick={() => onViewSlots(lec.id)}
              className="rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1A84E6] hover:bg-blue-100"
            >
              view Slots ({lec.slots.length})
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
