import React from "react";
import { Paperclip } from "lucide-react";
import { HomeworkItem } from "@/types";
import { DensityMode } from "@/components/providers/PlatformProvider";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn, formatShortDate } from "@/lib/utils";

interface HomeworkTableProps {
  items: HomeworkItem[];
  density: DensityMode;
  onGrade: (item: HomeworkItem) => void;
}

export const HomeworkTable = React.memo(function HomeworkTable({
  items,
  density,
  onGrade,
}: HomeworkTableProps) {
  const rowPad = density === "compact" ? "py-2.5" : "py-4";

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3.5">Assignment</th>
              <th className="px-4 py-3.5">Student</th>
              <th className="px-4 py-3.5">Course</th>
              <th className="px-4 py-3.5">Due Date</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Score</th>
              <th className="px-4 py-3.5 text-right">Grading</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((hw) => (
              <tr key={hw.id} className="hover:bg-slate-50/70">
                <td className={cn("px-4", rowPad)}>
                  <p className="font-bold text-slate-900">{hw.title}</p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                    <Paperclip className="h-3 w-3" />
                    {hw.attachmentLabel}
                  </p>
                </td>
                <td className={cn("px-4", rowPad)}>
                  <p className="font-semibold text-slate-800">{hw.studentName}</p>
                  <p className="text-xs text-slate-500 tabular-nums">{hw.studentId}</p>
                </td>
                <td className={cn("px-4 text-xs font-medium text-slate-700", rowPad)}>
                  {hw.courseName}
                </td>
                <td className={cn("px-4 text-xs text-slate-600 tabular-nums", rowPad)}>
                  {formatShortDate(hw.dueDate)}
                </td>
                <td className={cn("px-4", rowPad)}>
                  <StatusBadge label={hw.status} />
                </td>
                <td className={cn("px-4 font-extrabold text-slate-900 tabular-nums", rowPad)}>
                  {hw.score !== undefined ? `${hw.score}/100` : "—"}
                </td>
                <td className={cn("px-4 text-right", rowPad)}>
                  <button
                    type="button"
                    onClick={() => onGrade(hw)}
                    className="rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1A84E6] hover:bg-blue-100"
                  >
                    {hw.status === "Graded" ? "Review Grade" : "Grade Work"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="grid grid-cols-1 gap-3 p-4 lg:hidden">
        {items.map((hw) => (
          <div key={hw.id} className="rounded-2xl border border-slate-200 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900">{hw.title}</h2>
                <p className="text-xs text-slate-500">
                  {hw.studentName} · Due {formatShortDate(hw.dueDate)}
                </p>
              </div>
              <StatusBadge label={hw.status} />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 tabular-nums">
                {hw.score !== undefined ? `Score: ${hw.score}/100` : "Pending review"}
              </span>
              <button
                type="button"
                onClick={() => onGrade(hw)}
                className="rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1A84E6]"
              >
                {hw.status === "Graded" ? "Review Grade" : "Grade Work"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});
