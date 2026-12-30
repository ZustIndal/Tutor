"use client";

import React, { startTransition, useDeferredValue, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { LectureRequest, LectureSlot, LectureStatus } from "@/types";
import {
  usePlatformData,
  usePreferences,
} from "@/components/providers/PlatformProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import { cn } from "@/lib/utils";
import { LectureFilters } from "./LectureFilters";
import { LecturesTable } from "./LecturesTable";
import { LectureMobileCards } from "./LectureMobileCards";

const LectureSlotsDrawer = dynamic(
  () => import("./LectureSlotsDrawer").then((m) => m.LectureSlotsDrawer),
  { ssr: false }
);
const AttendanceNotesModal = dynamic(
  () => import("./AttendanceNotesModal").then((m) => m.AttendanceNotesModal),
  { ssr: false }
);

type TabFilter = "All" | LectureStatus;

export function LecturesModule() {
  const searchParams = useSearchParams();
  const { lectures } = usePlatformData();
  const { density, timezone } = usePreferences();

  const [activeTab, setActiveTab] = useState<TabFilter>("All");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [respondedByFilter, setRespondedByFilter] = useState("All");
  const [monthFilter, setMonthFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const [selectedLectureId, setSelectedLectureId] = useState<string | null>(null);
  const [attendanceTarget, setAttendanceTarget] = useState<{
    lecture: LectureRequest;
    slot: LectureSlot;
  } | null>(null);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) setSearchQuery(q);
  }, [searchParams]);

  const selectedLecture = useMemo(
    () => lectures.find((l) => l.id === selectedLectureId) ?? null,
    [lectures, selectedLectureId]
  );

  const subjects = useMemo(
    () => ["All", ...Array.from(new Set(lectures.map((l) => l.subject)))],
    [lectures]
  );
  const responders = useMemo(
    () => ["All", ...Array.from(new Set(lectures.map((l) => l.respondedBy)))],
    [lectures]
  );
  const months = useMemo(
    () => ["All", ...Array.from(new Set(lectures.map((l) => l.month)))],
    [lectures]
  );

  const baseFiltered = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();
    return lectures.filter((l) => {
      if (subjectFilter !== "All" && l.subject !== subjectFilter) return false;
      if (respondedByFilter !== "All" && l.respondedBy !== respondedByFilter) return false;
      if (monthFilter !== "All" && l.month !== monthFilter) return false;
      if (
        q &&
        !l.studentName.toLowerCase().includes(q) &&
        !l.studentId.toLowerCase().includes(q) &&
        !l.courseName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [lectures, subjectFilter, respondedByFilter, monthFilter, deferredSearchQuery]);

  const tabCounts = useMemo(
    () => ({
      All: baseFiltered.length,
      Open: baseFiltered.filter((l) => l.status === "Open").length,
      Accepted: baseFiltered.filter((l) => l.status === "Accepted").length,
      Rejected: baseFiltered.filter((l) => l.status === "Rejected").length,
    }),
    [baseFiltered]
  );

  const visibleRows = useMemo(() => {
    if (activeTab === "All") return baseFiltered;
    return baseFiltered.filter((l) => l.status === activeTab);
  }, [baseFiltered, activeTab]);

  return (
    <div className="space-y-5">
      <PageHeader
        section="Teacher Acceptance"
        title="Lectures Acceptance"
        actions={
          <div className="text-xs font-medium text-slate-500">
            Showing times in{" "}
            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-bold text-[#0EA5E9]">
              {timezone}
            </span>{" "}
            (hover times for student local tz)
          </div>
        }
      />

      <LectureFilters
        subjects={subjects}
        responders={responders}
        months={months}
        subjectFilter={subjectFilter}
        respondedByFilter={respondedByFilter}
        monthFilter={monthFilter}
        searchQuery={searchQuery}
        onSubjectChange={setSubjectFilter}
        onRespondedByChange={setRespondedByFilter}
        onMonthChange={setMonthFilter}
        onSearchChange={setSearchQuery}
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div
          role="tablist"
          aria-label="Filter lecture requests by status"
          className="flex flex-nowrap overflow-x-auto no-scrollbar border-b border-slate-200 bg-slate-50/50 px-2 sm:px-4"
        >
          {(
            [
              { key: "All", label: "All requests", count: tabCounts.All },
              { key: "Open", label: "Open", count: tabCounts.Open },
              { key: "Accepted", label: "Accepted", count: tabCounts.Accepted },
              { key: "Rejected", label: "Rejected", count: tabCounts.Rejected },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => startTransition(() => setActiveTab(tab.key))}
                className={cn(
                  "relative flex shrink-0 items-center gap-2 px-3 py-3 text-xs sm:px-4 sm:py-3.5 sm:text-sm font-semibold transition-colors",
                  active ? "text-[#F05232]" : "text-slate-500 hover:text-slate-800"
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "tabular-nums rounded-full px-2 py-0.5 text-xs font-bold",
                    active ? "bg-rose-100 text-[#F05232]" : "bg-slate-200/80 text-slate-600"
                  )}
                >
                  {tab.count}
                </span>
                {active && (
                  <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-t-full bg-[#F05232]" />
                )}
              </button>
            );
          })}
        </div>

        {visibleRows.length === 0 ? (
          <div className="bg-[#0D94B0] px-6 py-10 text-center text-white">
            <p className="text-base font-bold">No matching lecture requests found</p>
            <p className="mt-1 text-xs text-cyan-50">
              Try clearing your subject, month, or student search filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab("All");
                setSubjectFilter("All");
                setRespondedByFilter("All");
                setMonthFilter("All");
                setSearchQuery("");
              }}
              className="mt-4 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#0D94B0] shadow-xs hover:bg-cyan-50"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <LecturesTable
              rows={visibleRows}
              density={density}
              onViewSlots={setSelectedLectureId}
            />
            <LectureMobileCards rows={visibleRows} onViewSlots={setSelectedLectureId} />
          </>
        )}
      </div>

      {selectedLecture && (
        <LectureSlotsDrawer
          lecture={selectedLecture}
          onClose={() => setSelectedLectureId(null)}
          onOpenAttendance={(lecture, slot) => setAttendanceTarget({ lecture, slot })}
        />
      )}

      {attendanceTarget && (
        <AttendanceNotesModal
          target={attendanceTarget}
          onClose={() => setAttendanceTarget(null)}
        />
      )}
    </div>
  );
}
