"use client";

import React, { startTransition, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import dynamic from "next/dynamic";
import { HomeworkItem, HomeworkStatus } from "@/types";
import {
  usePlatformData,
  usePreferences,
} from "@/components/providers/PlatformProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import { cn } from "@/lib/utils";
import { HomeworkTable } from "./HomeworkTable";

const AssignHomeworkModal = dynamic(
  () => import("./AssignHomeworkModal").then((m) => m.AssignHomeworkModal),
  { ssr: false }
);
const GradingDrawer = dynamic(
  () => import("./GradingDrawer").then((m) => m.GradingDrawer),
  { ssr: false }
);

const STATUS_PILLS = [
  { key: "Assigned", tone: "border-amber-200 bg-amber-50 text-amber-800" },
  { key: "Submitted", tone: "border-blue-200 bg-blue-50 text-[#0EA5E9]" },
  { key: "Graded", tone: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  { key: "Overdue", tone: "border-rose-200 bg-rose-50 text-[#F05232]" },
] as const;

export function HomeworkModule() {
  const searchParams = useSearchParams();
  const { homework } = usePlatformData();
  const { density } = usePreferences();

  const [statusFilter, setStatusFilter] = useState<"All" | HomeworkStatus>("All");
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [gradingItem, setGradingItem] = useState<HomeworkItem | null>(null);

  useEffect(() => {
    if (searchParams.get("action") === "new") setAssignModalOpen(true);
  }, [searchParams]);

  const counts = useMemo(
    () => ({
      Assigned: homework.filter((h) => h.status === "Assigned").length,
      Submitted: homework.filter((h) => h.status === "Submitted").length,
      Graded: homework.filter((h) => h.status === "Graded").length,
      Overdue: homework.filter((h) => h.status === "Overdue").length,
    }),
    [homework]
  );

  const visibleItems = useMemo(() => {
    if (statusFilter === "All") return homework;
    return homework.filter((h) => h.status === statusFilter);
  }, [homework, statusFilter]);

  return (
    <div className="space-y-5">
      <PageHeader
        section="Teacher Activity"
        title="Homework & Assignments Hub"
        actions={
          <button
            type="button"
            onClick={() => setAssignModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#4338CA]"
          >
            <Plus className="h-4 w-4" />
            Assign Homework
          </button>
        }
      />

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setStatusFilter("All")}
          className={cn(
            "rounded-full border px-4 py-2 text-xs font-bold transition-all",
            statusFilter === "All"
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
          )}
        >
          All ({homework.length})
        </button>
        {STATUS_PILLS.map((pill) => {
          const active = statusFilter === pill.key;
          return (
            <button
              key={pill.key}
              type="button"
              onClick={() => startTransition(() => setStatusFilter(pill.key))}
              className={cn(
                "tabular-nums rounded-full border px-4 py-2 text-xs font-bold transition-all",
                active
                  ? cn(pill.tone, "ring-2 ring-slate-300 ring-offset-1")
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
              )}
            >
              {pill.key} ({counts[pill.key]})
            </button>
          );
        })}
      </div>

      <HomeworkTable
        items={visibleItems}
        density={density}
        onGrade={setGradingItem}
      />

      {assignModalOpen && (
        <AssignHomeworkModal
          open={assignModalOpen}
          onClose={() => setAssignModalOpen(false)}
        />
      )}

      {gradingItem && (
        <GradingDrawer
          item={gradingItem}
          onClose={() => setGradingItem(null)}
        />
      )}
    </div>
  );
}
