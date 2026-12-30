import React from "react";
import { cn } from "@/lib/utils";

type Tone = "emerald" | "amber" | "rose" | "blue" | "cyan" | "slate";

const STATUS_TONE_MAP: Record<string, Tone> = {
  Active: "emerald",
  Accepted: "emerald",
  Confirmed: "emerald",
  Submitted: "emerald",
  Approved: "emerald",
  Completed: "emerald",
  Ready: "emerald",
  Graded: "emerald",
  Present: "emerald",
  "Live Now": "rose",
  Open: "amber",
  Pending: "amber",
  "Pending Approval": "amber",
  Scheduled: "amber",
  "In Review": "amber",
  Assigned: "amber",
  "Starting Soon": "amber",
  Late: "amber",
  Rejected: "rose",
  Declined: "rose",
  Overdue: "rose",
  Missed: "rose",
  Absent: "rose",
  Rescheduled: "blue",
  Requested: "blue",
};

const TONE_STYLES: Record<Tone, string> = {
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  rose: "bg-rose-50 text-[#F05232] border-rose-200",
  blue: "bg-blue-50 text-[#0EA5E9] border-blue-200",
  cyan: "bg-cyan-50 text-[#0D94B0] border-cyan-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
};

interface StatusBadgeProps {
  label: string;
  tone?: Tone;
  className?: string;
}

export function StatusBadge({ label, tone, className }: StatusBadgeProps) {
  const resolved = tone ?? STATUS_TONE_MAP[label] ?? "slate";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
        TONE_STYLES[resolved],
        className
      )}
    >
      {label}
    </span>
  );
}
