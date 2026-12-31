"use client";

import React from "react";
import { Check } from "lucide-react";
import { PtmRecord } from "@/types";
import { getPtmStage } from "@/lib/ptm-stage";
import { cn } from "@/lib/utils";

const STEPS = [
  { step: 1 as const, label: "Requested" },
  { step: 2 as const, label: "Confirmed" },
  { step: 3 as const, label: "Completed" },
];

export function PtmStepTracker({
  record,
  compact = false,
}: {
  record: PtmRecord;
  compact?: boolean;
}) {
  const stage = getPtmStage(record);

  if (compact) {
    return (
      <div className="space-y-1">
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-bold",
            stage.badgeClass
          )}
        >
          {stage.step}. {stage.label}
        </span>
        <div className="flex items-center gap-1" aria-hidden="true">
          {STEPS.map((s) => (
            <span
              key={s.step}
              className={cn(
                "h-1 w-6 rounded-full",
                s.step <= stage.step
                  ? stage.step === 3
                    ? "bg-emerald-500"
                    : stage.step === 2
                      ? "bg-[#0EA5E9]"
                      : "bg-amber-400"
                  : "bg-slate-200"
              )}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5" aria-label={`Step ${stage.step} of 3: ${stage.label}`}>
      {STEPS.map((s, idx) => {
        const done = s.step < stage.step || stage.step === 3;
        const current = s.step === stage.step && stage.step !== 3;
        return (
          <React.Fragment key={s.step}>
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold",
                  done
                    ? "bg-emerald-600 text-white"
                    : current
                      ? "bg-[#4F46E5] text-white"
                      : "bg-slate-200 text-slate-500"
                )}
              >
                {done ? <Check className="h-3 w-3" /> : s.step}
              </span>
              <span
                className={cn(
                  "text-[11px] font-bold",
                  done
                    ? "text-emerald-700"
                    : current
                      ? "text-[#4F46E5]"
                      : "text-slate-400"
                )}
              >
                {s.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <span
                className={cn(
                  "h-0.5 flex-1 min-w-3 rounded-full",
                  s.step < stage.step ? "bg-emerald-500" : "bg-slate-200"
                )}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
