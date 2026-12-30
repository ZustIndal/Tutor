"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { CalendarCheck2, GraduationCap, Sparkles, Users } from "lucide-react";
import { usePlatformData } from "@/components/providers/PlatformProvider";

export function DashboardKpiStrip() {
  const { lectures, demos, homework, ptms } = usePlatformData();

  const cards = useMemo(
    () => [
      {
        label: "Open Lectures",
        value: lectures.filter((l) => l.status === "Open").length,
        hint: "Review schedules & accept slots →",
        href: "/lectures",
        icon: <CalendarCheck2 className="h-4 w-4 text-[#4F46E5]" />,
        hoverClass: "hover:border-[#4F46E5]/40 group-hover:text-[#F05232]",
      },
      {
        label: "Open Demo Trials",
        value: demos.filter((d) => d.status === "Open").length,
        hint: "Inspect student briefs & respond →",
        href: "/demos",
        icon: <Sparkles className="h-4 w-4 text-[#0EA5E9]" />,
        hoverClass: "hover:border-[#0EA5E9]/40 group-hover:text-[#0EA5E9]",
      },
      {
        label: "Homework To Grade",
        value: homework.filter((h) => h.status === "Submitted" || h.status === "Overdue")
          .length,
        hint: "Open grading drawer & return scores →",
        href: "/homework",
        icon: <GraduationCap className="h-4 w-4 text-amber-600" />,
        hoverClass: "hover:border-amber-400/50 group-hover:text-amber-700",
      },
      {
        label: "Pending PTM Notes",
        value: ptms.filter((p) => p.feedbackStatus === "Pending").length,
        hint: "Auto-draft AI parent talking points →",
        href: "/ptm",
        icon: <Users className="h-4 w-4 text-[#0D94B0]" />,
        hoverClass: "hover:border-[#0D94B0]/50 group-hover:text-[#0D94B0]",
      },
    ],
    [lectures, demos, homework, ptms]
  );

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <Link
          key={card.href}
          href={card.href}
          className={`group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all hover:shadow-md ${card.hoverClass}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {card.label}
            </span>
            {card.icon}
          </div>
          <p className="fluid-card-kpi mt-2 font-extrabold text-slate-900 tabular-nums">
            {card.value}
          </p>
          <p className="mt-1 text-xs text-slate-500">{card.hint}</p>
        </Link>
      ))}
    </div>
  );
}
