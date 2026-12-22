import React from "react";
import { Check, XCircle } from "lucide-react";
import { DemoRequest } from "@/types";
import { TimezoneValue } from "@/components/ui/TimezoneValue";
import { cn } from "@/lib/utils";

const PACE_STYLE: Record<DemoRequest["preferredPace"], string> = {
  Accelerated: "bg-rose-50 text-[#E61E2A] border-rose-200",
  Foundational: "bg-amber-50 text-amber-800 border-amber-200",
  Steady: "bg-blue-50 text-[#1A84E6] border-blue-200",
};

interface DemoCardProps {
  demo: DemoRequest;
  onUpdateStatus: (id: string, status: DemoRequest["status"]) => void;
}

export const DemoCard = React.memo(function DemoCard({
  demo,
  onUpdateStatus,
}: DemoCardProps) {
  return (
    <article className="deferred-card flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
      <div>
        <div className="flex items-center gap-2">
          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600 tabular-nums">
            {demo.id}
          </span>
          <span
            className={cn(
              "rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
              PACE_STYLE[demo.preferredPace]
            )}
          >
            {demo.preferredPace} Pace
          </span>
        </div>

        <h2 className="mt-2 text-base font-extrabold text-slate-900">
          {demo.studentName}{" "}
          <span className="text-xs font-medium text-slate-500">· {demo.grade}</span>
        </h2>
        <p className="text-xs text-slate-500">
          Parent: {demo.parentName} · Subject:{" "}
          <strong className="text-slate-700">{demo.subject}</strong>
        </p>

        <div className="mt-3.5 rounded-xl bg-slate-50/90 p-3">
          <p className="text-xs font-bold text-slate-800">{demo.topic}</p>
          <div className="mt-1.5">
            <TimezoneValue
              dateISO={demo.date}
              timeIST={demo.timeIST}
              studentTimezone={demo.studentTimezone}
              className="text-xs"
            />
          </div>
        </div>

        <div className="mt-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Learning Goals &amp; Brief
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {demo.learningGoals.map((goal) => (
              <span
                key={goal}
                className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-700"
              >
                {goal}
              </span>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-600">{demo.notes}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3.5">
        {demo.status !== "Declined" && (
          <button
            type="button"
            onClick={() => onUpdateStatus(demo.id, "Declined")}
            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-[#E61E2A] transition-colors hover:bg-rose-100"
          >
            <XCircle className="h-3.5 w-3.5" />
            Decline
          </button>
        )}
        {demo.status !== "Accepted" && (
          <button
            type="button"
            onClick={() => onUpdateStatus(demo.id, "Accepted")}
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-2xs transition-colors hover:bg-emerald-700"
          >
            <Check className="h-3.5 w-3.5" />
            Accept Demo
          </button>
        )}
      </div>
    </article>
  );
});
