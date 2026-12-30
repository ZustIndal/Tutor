"use client";

import React, { useMemo, useState } from "react";
import { Calendar, Database, RefreshCw, Sparkles } from "lucide-react";
import { DemoRequest } from "@/types";
import { DemoEmptyStateIllustration } from "@/components/brand/HeroIllustrations";
import {
  usePlatformData,
  useToasts,
} from "@/components/providers/PlatformProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import { cn } from "@/lib/utils";
import { DemoCard } from "./DemoCard";

export function DemosModule() {
  const { demos, updateDemoStatus, clearDemos, loadSampleDemos } =
    usePlatformData();
  const { addToast } = useToasts();

  const [activeStatus, setActiveStatus] = useState<DemoRequest["status"]>("Open");
  const [dateFilter, setDateFilter] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("Today at 14:10");

  const dateFiltered = useMemo(() => {
    if (!dateFilter) return demos;
    return demos.filter((d) => d.date === dateFilter);
  }, [demos, dateFilter]);

  const counts = useMemo(
    () => ({
      Open: dateFiltered.filter((d) => d.status === "Open").length,
      Accepted: dateFiltered.filter((d) => d.status === "Accepted").length,
      Declined: dateFiltered.filter((d) => d.status === "Declined").length,
    }),
    [dateFiltered]
  );

  const visibleDemos = useMemo(
    () => dateFiltered.filter((d) => d.status === activeStatus),
    [dateFiltered, activeStatus]
  );

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      const now = new Date();
      setLastUpdated(
        `Today at ${String(now.getHours()).padStart(2, "0")}:${String(
          now.getMinutes()
        ).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`
      );
      setRefreshing(false);
      addToast({
        title: "Demo queue refreshed",
        description: "Synced latest trial assignments.",
        variant: "info",
      });
    }, 450);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        section="Teacher Acceptance"
        title="Demo Requests"
        subtitle={
          <span className="tabular-nums">Last updated at {lastUpdated}</span>
        }
        actions={
          <>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5">
              <Calendar className="h-4 w-4 text-slate-400" />
              <input
                type="date"
                aria-label="Filter demos by date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="text-xs font-medium text-slate-700 focus:outline-none"
              />
              {dateFilter && (
                <button
                  type="button"
                  onClick={() => setDateFilter("")}
                  className="text-[11px] font-bold text-[#0EA5E9] hover:underline"
                >
                  Clear
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5 text-[#0EA5E9]", refreshing && "animate-spin")}
              />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => (demos.length > 0 ? clearDemos() : loadSampleDemos())}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Database className="h-3.5 w-3.5 text-[#4F46E5]" />
              <span>{demos.length > 0 ? "Show Empty State" : "Load Sample Demos"}</span>
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {(
          [
            {
              key: "Open",
              label: "Open Demos",
              count: counts.Open,
              accent: "border-[#F59E0B]",
              badge: "bg-amber-50 text-amber-700",
            },
            {
              key: "Accepted",
              label: "Accepted Demos",
              count: counts.Accepted,
              accent: "border-emerald-500",
              badge: "bg-emerald-50 text-emerald-700",
            },
            {
              key: "Declined",
              label: "Declined Demos",
              count: counts.Declined,
              accent: "border-[#4F46E5]",
              badge: "bg-rose-50 text-[#F05232]",
            },
          ] as const
        ).map((tab) => {
          const active = activeStatus === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveStatus(tab.key)}
              className={cn(
                "relative flex items-center justify-between rounded-2xl border bg-white p-5 text-left transition-all",
                active
                  ? "border-slate-300 shadow-md"
                  : "border-slate-200/80 hover:border-slate-300"
              )}
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {tab.label}
                </p>
                <p className="fluid-card-kpi mt-1.5 font-extrabold text-slate-900 tabular-nums">
                  {tab.count}
                </p>
              </div>
              <span className={cn("rounded-full px-3 py-1 text-xs font-bold", tab.badge)}>
                {tab.key}
              </span>
              {active && (
                <span
                  className={cn(
                    "absolute bottom-0 left-4 right-4 h-1 rounded-t-full border-b-4",
                    tab.accent
                  )}
                />
              )}
            </button>
          );
        })}
      </div>

      {visibleDemos.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-xs">
          <DemoEmptyStateIllustration />
          <h2 className="mt-4 text-lg font-extrabold text-slate-900">
            No {activeStatus.toLowerCase()} demo requests right now
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
            {demos.length === 0
              ? "Your demo queue is currently empty. Load sample trial requests to explore pre-demo student briefs and quick acceptance actions."
              : "Check another demo tab above or clear any active date filter."}
          </p>
          <div className="mt-5 flex justify-center gap-2.5">
            {demos.length === 0 ? (
              <button
                type="button"
                onClick={loadSampleDemos}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white hover:bg-[#4338CA]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Load Sample Demos
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setDateFilter("");
                  setActiveStatus("Open");
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                View Open Demos
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visibleDemos.map((demo) => (
            <DemoCard
              key={demo.id}
              demo={demo}
              onUpdateStatus={updateDemoStatus}
            />
          ))}
        </div>
      )}
    </div>
  );
}
