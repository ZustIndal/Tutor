import React from "react";
import Link from "next/link";
import { DASHBOARD_SEED } from "@/data";
import { cn } from "@/lib/utils";

export const WeeklyClassLoadCard = React.memo(function WeeklyClassLoadCard() {
  const { weeklyClassLoad } = DASHBOARD_SEED;
  const maxDailyClasses = Math.max(...weeklyClassLoad.map((d) => d.classes));

  return (
    <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div>
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Weekly Class Load
            </span>
            <h2 className="mt-1 text-lg font-extrabold text-slate-900">
              29 Sessions Scheduled This Week
            </h2>
            <p className="text-xs text-slate-500">
              Peak teaching load highlighted on Wednesday (6 classes)
            </p>
          </div>
          <Link
            href="/availability"
            className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
          >
            Adjust Slots
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-7 items-end gap-1.5 sm:gap-3 h-40 pt-4">
          {weeklyClassLoad.map((d) => {
            const heightPct = Math.round((d.classes / maxDailyClasses) * 100);
            const isPeak = d.classes === maxDailyClasses;
            return (
              <div
                key={d.day}
                className="flex h-full flex-col items-center justify-end gap-2"
              >
                <span
                  className={cn(
                    "text-xs font-bold tabular-nums",
                    isPeak ? "text-[#E61E2A]" : "text-slate-600"
                  )}
                >
                  {d.classes}
                </span>
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    className={cn(
                      "w-full max-w-[36px] rounded-t-xl transition-all",
                      isPeak
                        ? "bg-gradient-to-t from-[#EE4D62] to-[#FF7B8C] shadow-sm"
                        : "bg-[#1A84E6]/25 hover:bg-[#1A84E6]/45"
                    )}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span
                  className={cn(
                    "text-xs font-semibold",
                    isPeak ? "text-slate-900" : "text-slate-500"
                  )}
                >
                  {d.day}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-600">
        <span>
          Buffer between sessions: <strong className="text-slate-900">10 mins</strong>
        </span>
        <span>
          Avg rating: <strong className="text-emerald-700 tabular-nums">4.96 ★</strong>
        </span>
      </div>
    </section>
  );
});
