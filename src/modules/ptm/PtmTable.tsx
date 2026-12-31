import React from "react";
import Link from "next/link";
import { Clock, MessageSquarePlus, Star, Video } from "lucide-react";
import { PtmRecord } from "@/types";
import { DensityMode } from "@/components/providers/PlatformProvider";
import { TimezoneValue } from "@/components/ui/TimezoneValue";
import { getPtmMeetingUrl, getPtmStage } from "@/lib/ptm-stage";
import { PtmStepTracker } from "@/modules/ptm/PtmStepTracker";
import { cn, formatShortDate } from "@/lib/utils";

interface PtmTableProps {
  rows: PtmRecord[];
  density: DensityMode;
  onOpenFeedback: (row: PtmRecord) => void;
}

export const PtmTable = React.memo(function PtmTable({
  rows,
  density,
  onOpenFeedback,
}: PtmTableProps) {
  const rowPad = density === "compact" ? "py-2.5" : "py-3.5";

  return (
    <div className="hidden overflow-x-auto thin-scrollbar md:block">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-slate-200 bg-slate-50/80 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-4 py-3">Student &amp; Parent</th>
            <th className="px-4 py-3">Subject &amp; Meeting Slot</th>
            <th className="px-4 py-3">Source</th>
            <th className="px-4 py-3">Progress (3 Steps)</th>
            <th className="px-4 py-3">Agenda / Rating</th>
            <th className="px-4 py-3 text-right">Next Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => {
            const stage = getPtmStage(row);
            return (
              <tr
                key={row.id}
                onClick={() => onOpenFeedback(row)}
                className="cursor-pointer transition-colors hover:bg-indigo-50/35"
              >
                <td className={cn("px-4", rowPad)}>
                  <p className="font-bold text-slate-900">
                    {row.studentName}{" "}
                    <span className="font-medium text-slate-400">
                      ({row.grade})
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Parent: {row.parentName} ·{" "}
                    <span className="tabular-nums">{row.id}</span>
                  </p>
                </td>

                <td className={cn("px-4", rowPad)}>
                  <p className="font-semibold text-slate-800">{row.subject}</p>
                  <TimezoneValue
                    dateISO={row.meetingDate}
                    timeIST={row.meetingTimeIST}
                    studentTimezone={row.studentTimezone}
                    className="mt-0.5 text-[11px]"
                  />
                </td>

                <td className={cn("px-4", rowPad)}>
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-bold",
                      row.requestedBy === "Parent"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-indigo-50 text-[#4338CA]"
                    )}
                  >
                    {row.requestedBy}
                  </span>
                  <p className="mt-0.5 text-[10.5px] text-slate-400 tabular-nums">
                    {formatShortDate(row.requestDate)}
                  </p>
                </td>

                <td className={cn("px-4", rowPad)}>
                  <PtmStepTracker record={row} compact />
                </td>

                <td className={cn("px-4 max-w-[220px]", rowPad)}>
                  <p className="line-clamp-2 text-[11px] text-slate-600">
                    {row.performanceNote}
                  </p>
                  {row.rating !== null && (
                    <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 tabular-nums">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {row.rating}/5
                    </span>
                  )}
                </td>

                <td className={cn("px-4 text-right", rowPad)}>
                  <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                    {stage.step === 1 && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[10.5px] font-bold text-amber-800">
                        <Clock className="h-3 w-3" />
                        Awaiting Counsellor
                      </span>
                    )}

                    {stage.step === 2 && (
                      <Link
                        href={getPtmMeetingUrl(row)}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0EA5E9] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-2xs hover:bg-sky-600"
                      >
                        <Video className="h-3.5 w-3.5" />
                        Join PTM
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenFeedback(row);
                      }}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors",
                        stage.step === 2
                          ? "bg-[#4F46E5] text-white hover:bg-[#4338CA]"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      )}
                    >
                      <MessageSquarePlus className="h-3.5 w-3.5" />
                      {stage.step === 3 ? "View Report" : "Add Feedback"}
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
});
