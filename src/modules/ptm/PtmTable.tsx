import React from "react";
import { MessageSquarePlus } from "lucide-react";
import { PtmRecord } from "@/types";
import { DensityMode } from "@/components/providers/PlatformProvider";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TimezoneValue } from "@/components/ui/TimezoneValue";
import { cn, formatShortDate } from "@/lib/utils";

interface PtmTableProps {
  rows: PtmRecord[];
  density: DensityMode;
  forceMobileTable: boolean;
  onOpenFeedback: (row: PtmRecord) => void;
}

export const PtmTable = React.memo(function PtmTable({
  rows,
  density,
  forceMobileTable,
  onOpenFeedback,
}: PtmTableProps) {
  const rowPad = density === "compact" ? "py-2.5" : "py-3.5";

  return (
    <div
      className={cn(
        forceMobileTable ? "block" : "hidden md:block",
        "overflow-x-auto thin-scrollbar"
      )}
    >
      <table className="w-full min-w-[1560px] text-left text-xs">
        <thead className="border-b border-slate-200 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-3.5 py-3">PTM ID</th>
            <th className="px-3.5 py-3">Student Name</th>
            <th className="px-3.5 py-3">Student ID</th>
            <th className="px-3.5 py-3">Parent Name</th>
            <th className="px-3.5 py-3">Grade</th>
            <th className="px-3.5 py-3">Subject</th>
            <th className="px-3.5 py-3">Counsellor</th>
            <th className="px-3.5 py-3">Requested By</th>
            <th className="px-3.5 py-3">Request Date</th>
            <th className="px-3.5 py-3">Meeting Slot</th>
            <th className="px-3.5 py-3">Request Status</th>
            <th className="px-3.5 py-3">Meeting Status</th>
            <th className="px-3.5 py-3">Feedback Status</th>
            <th className="px-3.5 py-3 text-right">Teacher Feedback</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr
              key={row.id}
              onClick={() => onOpenFeedback(row)}
              className="deferred-row cursor-pointer transition-colors hover:bg-blue-50/35"
            >
              <td className={cn("px-3.5 font-bold text-slate-700 tabular-nums", rowPad)}>
                {row.id}
              </td>
              <td className={cn("px-3.5 font-semibold text-slate-900", rowPad)}>
                {row.studentName}
              </td>
              <td className={cn("px-3.5 text-slate-600 tabular-nums", rowPad)}>
                {row.studentId}
              </td>
              <td className={cn("px-3.5 text-slate-700", rowPad)}>{row.parentName}</td>
              <td className={cn("px-3.5 text-slate-600", rowPad)}>{row.grade}</td>
              <td className={cn("px-3.5 font-medium text-slate-800", rowPad)}>
                {row.subject}
              </td>
              <td className={cn("px-3.5 text-slate-600", rowPad)}>{row.counsellor}</td>
              <td className={cn("px-3.5 font-medium text-slate-700", rowPad)}>
                {row.requestedBy}
              </td>
              <td className={cn("px-3.5 text-slate-600 tabular-nums", rowPad)}>
                {formatShortDate(row.requestDate)}
              </td>
              <td className={cn("px-3.5", rowPad)}>
                <TimezoneValue
                  dateISO={row.meetingDate}
                  timeIST={row.meetingTimeIST}
                  studentTimezone={row.studentTimezone}
                  className="text-[11px]"
                />
              </td>
              <td className={cn("px-3.5", rowPad)}>
                <StatusBadge label={row.requestStatus} className="text-[10px]" />
              </td>
              <td className={cn("px-3.5", rowPad)}>
                <StatusBadge label={row.meetingStatus} className="text-[10px]" />
              </td>
              <td className={cn("px-3.5", rowPad)}>
                <StatusBadge label={row.feedbackStatus} className="text-[10px]" />
              </td>
              <td className={cn("px-3.5 text-right", rowPad)}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenFeedback(row);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-[#1A84E6] hover:bg-blue-100"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  {row.feedbackStatus === "Submitted" ? "View / Edit" : "Add Feedback"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});
