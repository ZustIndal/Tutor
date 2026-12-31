"use client";

import React, { startTransition, useDeferredValue, useEffect, useMemo, useState } from "react";
import { Database, Download, MessageSquare } from "lucide-react";
import dynamic from "next/dynamic";
import { PtmRecord } from "@/types";
import {
  usePlatformData,
  usePreferences,
  useToasts,
} from "@/components/providers/PlatformProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPtmStage, PtmStageKey } from "@/lib/ptm-stage";
import { cn, exportToCsv } from "@/lib/utils";
import { PtmFilters } from "./PtmFilters";
import { PtmTable } from "./PtmTable";
import { PtmMobileCards } from "./PtmMobileCards";
import { PtmPagination } from "./PtmPagination";

const PtmFeedbackDrawer = dynamic(
  () => import("./PtmFeedbackDrawer").then((m) => m.PtmFeedbackDrawer),
  { ssr: false }
);
const CounsellorDeskDrawer = dynamic(
  () => import("./CounsellorDeskDrawer").then((m) => m.CounsellorDeskDrawer),
  { ssr: false }
);

type StageTab = "all" | PtmStageKey;

export function PtmModule() {
  const { ptms, clearPtms, loadSamplePtms } = usePlatformData();
  const { density } = usePreferences();
  const { addToast } = useToasts();

  const [tab, setTab] = useState<StageTab>("all");
  const [requestedByFilter, setRequestedByFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const [itemsPerPage, setItemsPerPage] = useState(8);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPtmId, setSelectedPtmId] = useState<string | null>(null);
  const [counsellorOpen, setCounsellorOpen] = useState(false);

  const selectedPtm = useMemo<PtmRecord | null>(
    () => ptms.find((p) => p.id === selectedPtmId) ?? null,
    [ptms, selectedPtmId]
  );

  const baseFiltered = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();
    return ptms.filter((row) => {
      if (requestedByFilter !== "All" && row.requestedBy !== requestedByFilter)
        return false;
      if (
        q &&
        !row.studentName.toLowerCase().includes(q) &&
        !row.studentId.toLowerCase().includes(q) &&
        !row.parentName.toLowerCase().includes(q) &&
        !row.subject.toLowerCase().includes(q) &&
        !row.id.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [ptms, requestedByFilter, deferredSearchQuery]);

  const counts = useMemo(
    () => ({
      all: baseFiltered.length,
      requested: baseFiltered.filter((r) => getPtmStage(r).key === "requested")
        .length,
      confirmed: baseFiltered.filter((r) => getPtmStage(r).key === "confirmed")
        .length,
      completed: baseFiltered.filter((r) => getPtmStage(r).key === "completed")
        .length,
    }),
    [baseFiltered]
  );

  const filteredPtms = useMemo(() => {
    if (tab === "all") return baseFiltered;
    return baseFiltered.filter((row) => getPtmStage(row).key === tab);
  }, [baseFiltered, tab]);

  const totalPages = Math.max(1, Math.ceil(filteredPtms.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage;
    return filteredPtms.slice(start, start + itemsPerPage);
  }, [filteredPtms, safePage, itemsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [tab, requestedByFilter, searchQuery, itemsPerPage]);

  const handleDownloadCsv = () => {
    exportToCsv(
      `mentorarc-ptm-report-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "PTM ID",
        "Student",
        "Parent",
        "Subject",
        "Source",
        "Meeting Date",
        "Time (IST)",
        "Stage",
        "Rating",
      ],
      filteredPtms.map((r) => [
        r.id,
        r.studentName,
        r.parentName,
        r.subject,
        r.requestedBy,
        r.meetingDate,
        r.meetingTimeIST,
        getPtmStage(r).label,
        r.rating ?? "",
      ])
    );
    addToast({
      title: "PTM CSV Report Downloaded",
      description: `Exported ${filteredPtms.length} rows.`,
      variant: "success",
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        section="Teacher Activity"
        title="Parent-Teacher Meetings"
        subtitle="Hosted via Counsellor: 1. Requested → 2. Counsellor Confirmed (Join PTM) → 3. Completed"
        actions={
          <>
            <button
              type="button"
              onClick={() => setCounsellorOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-[#4338CA] hover:bg-indigo-100"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Contact Counsellor</span>
            </button>

            <button
              type="button"
              onClick={() => (ptms.length > 0 ? clearPtms() : loadSamplePtms())}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Database className="h-3.5 w-3.5 text-[#0D94B0]" />
              <span>{ptms.length > 0 ? "Clear Rows" : "Load Sample Rows"}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={filteredPtms.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#4338CA] disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
          </>
        }
      />

      <PtmFilters
        requestedByFilter={requestedByFilter}
        searchQuery={searchQuery}
        onRequestedByChange={setRequestedByFilter}
        onSearchChange={setSearchQuery}
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div
          role="tablist"
          aria-label="Filter PTMs by step"
          className="flex flex-nowrap overflow-x-auto border-b border-slate-200 bg-slate-50/60 px-3 no-scrollbar"
        >
          {(
            [
              { key: "all", label: "All", count: counts.all },
              {
                key: "requested",
                label: "1. Requested",
                count: counts.requested,
              },
              {
                key: "confirmed",
                label: "2. Confirmed",
                count: counts.confirmed,
              },
              {
                key: "completed",
                label: "3. Completed",
                count: counts.completed,
              },
            ] as const
          ).map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => startTransition(() => setTab(item.key))}
                className={cn(
                  "relative flex shrink-0 items-center gap-1.5 px-3.5 py-3 text-xs font-bold transition-colors sm:text-sm",
                  active
                    ? "text-[#4F46E5]"
                    : "text-slate-500 hover:text-slate-800"
                )}
              >
                <span>{item.label}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums",
                    item.key === "requested" && item.count > 0
                      ? "bg-amber-400 text-slate-950"
                      : active
                        ? "bg-indigo-100 text-[#4338CA]"
                        : "bg-slate-200/70 text-slate-600"
                  )}
                >
                  {item.count}
                </span>
                {active && (
                  <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-t-full bg-[#4F46E5]" />
                )}
              </button>
            );
          })}
        </div>

        {paginatedRows.length === 0 ? (
          <div className="bg-slate-50 px-6 py-10 text-center">
            <p className="text-sm font-bold text-slate-700">
              No PTM meetings in this step
            </p>
            {ptms.length === 0 && (
              <button
                type="button"
                onClick={loadSamplePtms}
                className="mt-3 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white"
              >
                Load Sample PTM Rows
              </button>
            )}
          </div>
        ) : (
          <>
            <PtmTable
              rows={paginatedRows}
              density={density}
              onOpenFeedback={(row) => setSelectedPtmId(row.id)}
            />
            <PtmMobileCards
              rows={paginatedRows}
              onOpenFeedback={(row) => setSelectedPtmId(row.id)}
            />
          </>
        )}

        <PtmPagination
          itemsPerPage={itemsPerPage}
          currentPage={safePage}
          totalPages={totalPages}
          visibleCount={paginatedRows.length}
          totalCount={filteredPtms.length}
          onItemsPerPageChange={setItemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>

      {selectedPtm && (
        <PtmFeedbackDrawer
          record={selectedPtm}
          onClose={() => setSelectedPtmId(null)}
        />
      )}

      {counsellorOpen && (
        <CounsellorDeskDrawer
          open={counsellorOpen}
          onClose={() => setCounsellorOpen(false)}
        />
      )}
    </div>
  );
}
