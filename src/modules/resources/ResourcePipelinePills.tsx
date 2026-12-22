import React from "react";
import { ResourceStatus } from "@/types";
import { cn } from "@/lib/utils";

const PIPELINE_STEPS: ResourceStatus[] = ["Requested", "In Review", "Ready"];

const STATUS_STYLE: Record<ResourceStatus, string> = {
  Ready: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "In Review": "bg-amber-50 text-amber-700 border-amber-200",
  Requested: "bg-blue-50 text-[#1A84E6] border-blue-200",
};

interface ResourcePipelinePillsProps {
  currentStatus: ResourceStatus;
  onAdvance: () => void;
}

export function ResourcePipelinePills({
  currentStatus,
  onAdvance,
}: ResourcePipelinePillsProps) {
  const currentIdx = PIPELINE_STEPS.indexOf(currentStatus);

  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-1">
      {PIPELINE_STEPS.map((step, i) => {
        const reached = i <= currentIdx;
        return (
          <React.Fragment key={step}>
            <button
              type="button"
              onClick={onAdvance}
              title="Click to advance approval pipeline stage"
              className={cn(
                "rounded-full border px-2 py-0.5 text-[10px] font-bold transition-colors",
                currentStatus === step
                  ? STATUS_STYLE[step]
                  : reached
                  ? "border-slate-200 bg-slate-100 text-slate-600"
                  : "border-slate-200/70 bg-white text-slate-400"
              )}
            >
              {step}
            </button>
            {i < PIPELINE_STEPS.length - 1 && (
              <span className="text-[10px] text-slate-300">→</span>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
