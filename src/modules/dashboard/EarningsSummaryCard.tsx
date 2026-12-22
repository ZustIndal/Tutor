import React from "react";
import { DollarSign } from "lucide-react";
import { DASHBOARD_SEED } from "@/data";
import { formatShortDate } from "@/lib/utils";

export const EarningsSummaryCard = React.memo(function EarningsSummaryCard() {
  const { earnings } = DASHBOARD_SEED;
  const hoursPct = Math.round(
    (earnings.billableHoursCompleted / earnings.billableHoursTarget) * 100
  );
  const maxSparkAmount = Math.max(...earnings.sixMonthHistory.map((m) => m.amount));

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
            Earnings &amp; Payout Summary
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="fluid-card-kpi font-extrabold text-slate-900 tabular-nums">
              ${earnings.monthlyTotal.toLocaleString()}
            </span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 tabular-nums">
              +11.2% vs Nov
            </span>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Next Payout
          </span>
          <p className="mt-0.5 text-sm font-bold text-slate-800 tabular-nums">
            {formatShortDate(earnings.nextPayoutDate)}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-slate-600">Billable Hours Completed</span>
          <span className="text-slate-900 tabular-nums">
            {earnings.billableHoursCompleted} / {earnings.billableHoursTarget} hrs ({hoursPct}%)
          </span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#1A84E6] to-[#0D94B0]"
            style={{ width: `${hoursPct}%` }}
          />
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700">6-Month Payout Trend</span>
          <span className="text-[11px] text-slate-400 tabular-nums">Jul – Dec 2026</span>
        </div>
        <svg
          viewBox="0 0 360 110"
          className="h-28 w-full overflow-visible"
          role="img"
          aria-label="6-month earnings bar sparkline"
        >
          {earnings.sixMonthHistory.map((pt, i) => {
            const barW = 36;
            const gap = 22;
            const x = 14 + i * (barW + gap);
            const maxBarH = 68;
            const barH = Math.round((pt.amount / maxSparkAmount) * maxBarH);
            const y = 80 - barH;
            const isCurrent = i === earnings.sixMonthHistory.length - 1;
            return (
              <g key={pt.month}>
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={barH}
                  rx={8}
                  fill={isCurrent ? "#EE4D62" : "#CBD5E1"}
                />
                <text
                  x={x + barW / 2}
                  y={y - 6}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill={isCurrent ? "#E61E2A" : "#64748B"}
                >
                  ${pt.amount}
                </text>
                <text
                  x={x + barW / 2}
                  y={98}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="#475569"
                >
                  {pt.month}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
});
