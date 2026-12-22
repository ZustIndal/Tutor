import React from "react";
import { MessageSquarePlus } from "lucide-react";
import { PtmRecord } from "@/types";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TimezoneValue } from "@/components/ui/TimezoneValue";

interface PtmMobileCardsProps {
  rows: PtmRecord[];
  onOpenFeedback: (row: PtmRecord) => void;
}

export function PtmMobileCards({ rows, onOpenFeedback }: PtmMobileCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 p-3.5 md:hidden">
      {rows.map((row) => (
        <div
          key={row.id}
          onClick={() => onOpenFeedback(row)}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                {row.id} · {row.studentId}
              </span>
              <h2 className="text-sm font-extrabold text-slate-900">
                {row.studentName}{" "}
                <span className="text-xs font-medium text-slate-500">({row.grade})</span>
              </h2>
              <p className="text-xs text-slate-500">
                Parent: {row.parentName} · {row.subject}
              </p>
            </div>
            <StatusBadge label={row.feedbackStatus} className="text-[10px]" />
          </div>

          <div className="mt-3 space-y-1 rounded-xl bg-slate-50 p-2.5 text-xs">
            <TimezoneValue
              dateISO={row.meetingDate}
              timeIST={row.meetingTimeIST}
              studentTimezone={row.studentTimezone}
              className="text-[11px]"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              <StatusBadge label={`Req: ${row.requestStatus}`} tone="slate" className="text-[10px]" />
              <StatusBadge label={`Mtg: ${row.meetingStatus}`} tone="slate" className="text-[10px]" />
              <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                By {row.requestedBy}
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-[11px] text-slate-500">Counsellor: {row.counsellor}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenFeedback(row);
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1A84E6]"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              {row.feedbackStatus === "Submitted" ? "View / Edit" : "Add Feedback"}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
