"use client";

import React, { startTransition, useDeferredValue, useEffect, useMemo, useState } from "react";
import { Database, Download } from "lucide-react";
import dynamic from "next/dynamic";
import { PtmRecord } from "@/types";
import {
  usePlatformData,
  usePreferences,
  useToasts,
} from "@/components/providers/PlatformProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import { cn, exportToCsv } from "@/lib/utils";
import { PtmFilters } from "./PtmFilters";
import { PtmTable } from "./PtmTable";
import { PtmMobileCards } from "./PtmMobileCards";
import { PtmPagination } from "./PtmPagination";

const PtmFeedbackDrawer = dynamic(
  () => import("./PtmFeedbackDrawer").then((m) => m.PtmFeedbackDrawer),
  { ssr: false }
);

type PtmTab = "All" | "Counsellor" | "Parent";

export function PtmModule() {
  const { ptms, clearPtms, loadSamplePtms } = usePlatformData();
  const { density } = usePreferences();
  const { addToast } = useToasts();

  const [tab, setTab] = useState<PtmTab>("All");
  const [requestStatusFilter, setRequestStatusFilter] = useState("All");
  const [meetingStatusFilter, setMeetingStatusFilter] = useState("All");
  const [feedbackStatusFilter, setFeedbackStatusFilter] = useState("All");
  const [requestedByFilter, setRequestedByFilter] = useState("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [forceMobileTable, setForceMobileTable] = useState(false);

  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPtmId, setSelectedPtmId] = useState<string | null>(null);

  const selectedPtm = useMemo<PtmRecord | null>(
    () => ptms.find((p) => p.id === selectedPtmId) ?? null,
    [ptms, selectedPtmId]
  );

  const filteredPtms = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();
    return ptms.filter((row) => {
      if (tab === "Counsellor" && row.requestedBy !== "Counsellor") return false;
      if (tab === "Parent" && row.requestedBy !== "Parent") return false;
      if (requestStatusFilter !== "All" && row.requestStatus !== requestStatusFilter)
        return false;
      if (meetingStatusFilter !== "All" && row.meetingStatus !== meetingStatusFilter)
        return false;
      if (feedbackStatusFilter !== "All" && row.feedbackStatus !== feedbackStatusFilter)
        return false;
      if (requestedByFilter !== "All" && row.requestedBy !== requestedByFilter)
        return false;
      if (dateFrom && row.meetingDate < dateFrom) return false;
      if (dateTo && row.meetingDate > dateTo) return false;
      if (
        q &&
        !row.studentName.toLowerCase().includes(q) &&
        !row.studentId.toLowerCase().includes(q) &&
        !row.parentName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [
    ptms,
    tab,
    requestStatusFilter,
    meetingStatusFilter,
    feedbackStatusFilter,
    requestedByFilter,
    dateFrom,
    dateTo,
    deferredSearchQuery,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredPtms.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage;
    return filteredPtms.slice(start, start + itemsPerPage);
  }, [filteredPtms, safePage, itemsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    tab,
    requestStatusFilter,
    meetingStatusFilter,
    feedbackStatusFilter,
    requestedByFilter,
    dateFrom,
    dateTo,
    searchQuery,
    itemsPerPage,
  ]);

  const handleDownloadCsv = () => {
    exportToCsv(
      `mentorarc-ptm-report-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "PTM ID",
        "Student Name",
        "Student ID",
        "Parent Name",
        "Grade",
        "Subject",
        "Counsellor",
        "Requested By",
        "Request Date",
        "Meeting Date",
        "Meeting Time (IST)",
        "Request Status",
        "Meeting Status",
        "Feedback Status",
      ],
      filteredPtms.map((r) => [
        r.id,
        r.studentName,
        r.studentId,
        r.parentName,
        r.grade,
        r.subject,
        r.counsellor,
        r.requestedBy,
        r.requestDate,
        r.meetingDate,
        r.meetingTimeIST,
        r.requestStatus,
        r.meetingStatus,
        r.feedbackStatus,
      ])
    );
    addToast({
      title: "PTM CSV Report Downloaded",
      description: `Exported ${filteredPtms.length} PTM rows.`,
      variant: "success",
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        section="Teacher Activity"
        title="Parent-Teacher Meetings"
        actions={
          <>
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
              <span>Download Report (CSV)</span>
            </button>
          </>
        }
      />

      <PtmFilters
        requestStatusFilter={requestStatusFilter}
        meetingStatusFilter={meetingStatusFilter}
        feedbackStatusFilter={feedbackStatusFilter}
        requestedByFilter={requestedByFilter}
        dateFrom={dateFrom}
        dateTo={dateTo}
        searchQuery={searchQuery}
        onRequestStatusChange={setRequestStatusFilter}
        onMeetingStatusChange={setMeetingStatusFilter}
        onFeedbackStatusChange={setFeedbackStatusFilter}
        onRequestedByChange={setRequestedByFilter}
        onDateFromChange={setDateFrom}
        onDateToChange={setDateTo}
        onSearchChange={setSearchQuery}
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/50 px-3">
          <div
            role="tablist"
            aria-label="Filter PTMs by requester"
            className="flex flex-nowrap overflow-x-auto no-scrollbar"
          >
            {(
              [
                { key: "All", label: "All requests" },
                { key: "Counsellor", label: "Request raised by Counsellor" },
                { key: "Parent", label: "Request by parents" },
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
                    "relative shrink-0 px-3 py-3 text-xs sm:px-4 sm:text-sm font-semibold transition-colors",
                    active ? "text-[#F05232]" : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  {item.label}
                  {active && (
                    <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-t-full bg-[#F05232]" />
                  )}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setForceMobileTable((prev) => !prev)}
            className="my-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 md:hidden"
          >
            {forceMobileTable ? "Card View" : "14-Col Table"}
          </button>
        </div>

        {paginatedRows.length === 0 ? (
          <div className="bg-[#0D94B0] px-6 py-10 text-center text-white">
            <p className="text-base font-bold">No PTM meetings match your criteria</p>
            <button
              type="button"
              onClick={loadSamplePtms}
              className="mt-3 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#0D94B0]"
            >
              Load Sample PTM Rows
            </button>
          </div>
        ) : (
          <>
            <PtmTable
              rows={paginatedRows}
              density={density}
              forceMobileTable={forceMobileTable}
              onOpenFeedback={(row) => setSelectedPtmId(row.id)}
            />
            {!forceMobileTable && (
              <PtmMobileCards
                rows={paginatedRows}
                onOpenFeedback={(row) => setSelectedPtmId(row.id)}
              />
            )}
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
    </div>
  );
}
