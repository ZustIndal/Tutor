"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, CheckCircle2, ChevronDown, Clock, Radio } from "lucide-react";
import { DASHBOARD_SEED } from "@/data";
import {
  usePlatformData,
  useToasts,
} from "@/components/providers/PlatformProvider";
import { TimezoneValue } from "@/components/ui/TimezoneValue";
import { cn } from "@/lib/utils";

export function NextLiveClassBanner() {
  const router = useRouter();
  const { prepChecklist, togglePrepChecklistItem } = usePlatformData();
  const { addToast } = useToasts();
  const [prepOpen, setPrepOpen] = useState(true);

  const { nextClass } = DASHBOARD_SEED;
  const completedPrep = prepChecklist.filter((c) => c.done).length;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-[#141226] via-[#1E1B4B] to-[#312E81] p-4 sm:p-6 text-white shadow-xl">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#FF6B4A]/25 blur-3xl"
      />
      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6B4A] px-3 py-1 text-xs font-bold text-white shadow-sm">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              NEXT LIVE CLASS
            </span>
            <span className="tabular-nums inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-200">
              <Clock className="h-3.5 w-3.5" />
              Starts in {nextClass.startsInMinutes}m
            </span>
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-slate-200 tabular-nums">
              Room: {nextClass.roomCode}
            </span>
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              {nextClass.studentName} · {nextClass.courseName}
            </h2>
            <p className="mt-1 text-sm text-slate-300">{nextClass.topic}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <span>Scheduled Time:</span>
            <div className="rounded-lg bg-white/95 px-2.5 py-1 text-slate-900">
              <TimezoneValue
                dateISO="2026-12-21"
                timeIST={nextClass.timeIST}
                studentTimezone={nextClass.studentTimezone}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => setPrepOpen((prev) => !prev)}
            aria-expanded={prepOpen}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/15"
          >
            <span>
              Prep Checklist ({completedPrep}/{prepChecklist.length})
            </span>
            <ChevronDown
              className={cn("h-4 w-4 transition-transform", prepOpen ? "rotate-180" : "")}
            />
          </button>
          <button
            type="button"
            onClick={() => {
              addToast({
                title: `Launching classroom ${nextClass.roomCode}`,
                description: `Opening secure host room for ${nextClass.studentName}...`,
                variant: "success",
              });
              router.push(
                `/classroom?room=${encodeURIComponent(nextClass.roomCode)}`
              );
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF6B4A] px-6 py-3 text-sm font-bold text-white shadow-lg transition-all hover:bg-[#EA580C]"
          >
            <span>Go Live</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {prepOpen && (
        <div className="relative z-10 mt-5 grid grid-cols-1 gap-2 border-t border-white/10 pt-4 sm:grid-cols-3">
          {prepChecklist.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => togglePrepChecklistItem(item.id)}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition-colors",
                item.done
                  ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-100"
                  : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
              )}
            >
              <CheckCircle2
                className={cn(
                  "h-4 w-4 shrink-0",
                  item.done ? "text-emerald-400" : "text-slate-400"
                )}
              />
              <span className={item.done ? "line-through opacity-85" : ""}>
                {item.label}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
