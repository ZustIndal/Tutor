"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { usePlatform } from "@/components/providers/PlatformProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import { NextLiveClassBanner } from "./NextLiveClassBanner";
import { DashboardKpiStrip } from "./DashboardKpiStrip";
import { EarningsSummaryCard } from "./EarningsSummaryCard";
import { WeeklyClassLoadCard } from "./WeeklyClassLoadCard";

export function DashboardModule() {
  const { teacher } = usePlatform();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Educator Command Center"
        title={`Welcome back, ${teacher.name}`}
        actions={
          <Link
            href="/lectures"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-2xs transition-colors hover:border-[#EE4D62]/40 hover:text-[#E61E2A]"
          >
            <span>Manage Lecture Requests</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        }
      />

      <NextLiveClassBanner />
      <DashboardKpiStrip />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <EarningsSummaryCard />
        <WeeklyClassLoadCard />
      </div>
    </div>
  );
}
