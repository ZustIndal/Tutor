import React from "react";
import Link from "next/link";
import { Clock, MessageSquarePlus, Star, Video } from "lucide-react";
import { PtmRecord } from "@/types";
import { TimezoneValue } from "@/components/ui/TimezoneValue";
import { getPtmMeetingUrl, getPtmStage } from "@/lib/ptm-stage";
import { PtmStepTracker } from "@/modules/ptm/PtmStepTracker";

interface PtmMobileCardsProps {
  rows: PtmRecord[];
  onOpenFeedback: (row: PtmRecord) => void;
}

export function PtmMobileCards({
  rows,
  onOpenFeedback,
}: PtmMobileCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 p-3.5 md:hidden">
      {rows.map((row) => {
        const stage = getPtmStage(row);
        return (
          <div
            key={row.id}
            onClick={() => onOpenFeedback(row)}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                  {row.id} · By {row.requestedBy}
                </span>
                <h2 className="truncate text-sm font-extrabold text-slate-900">
                  {row.studentName}{" "}
                  <span className="text-xs font-medium text-slate-500">
                    ({row.grade})
                  </span>
                </h2>
                <p className="truncate text-xs text-slate-500">
                  Parent: {row.parentName} · {row.subject}
                </p>
              </div>
              {row.rating !== null && (
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-amber-600 tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {row.rating}/5
                </span>
              )}
            </div>

            <PtmStepTracker record={row} />

            <div className="rounded-xl bg-slate-50 p-2.5 text-xs">
              <TimezoneValue
                dateISO={row.meetingDate}
                timeIST={row.meetingTimeIST}
                studentTimezone={row.studentTimezone}
                className="text-[11px]"
              />
              <p className="mt-1 line-clamp-2 text-[11px] text-slate-600">
                {row.performanceNote}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2">
              {stage.step === 1 && (
                <span className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-bold text-amber-800">
                  <Clock className="h-3.5 w-3.5" />
                  Awaiting Counsellor
                </span>
              )}
              {stage.step === 2 && (
                <Link
                  href={getPtmMeetingUrl(row)}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#0EA5E9] px-3 py-1.5 text-xs font-bold text-white"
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
                className="inline-flex items-center gap-1 rounded-xl bg-[#4F46E5] px-3 py-1.5 text-xs font-bold text-white"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                {stage.step === 3 ? "View Report" : "Add Feedback"}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
