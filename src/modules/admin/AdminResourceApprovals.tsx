"use client";

import React, { useMemo, useState } from "react";
import { ArrowRightCircle, BookOpenCheck, FileText, Search } from "lucide-react";
import { ResourceItem, ResourceStatus } from "@/types";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/utils";

interface AdminResourceApprovalsProps {
  resources: ResourceItem[];
  onAdvanceStatus: (id: string) => void;
}

const FILTER_OPTIONS: Array<"All" | ResourceStatus> = [
  "All",
  "Requested",
  "In Review",
  "Ready",
];

const NEXT_STAGE_LABEL: Record<ResourceStatus, string> = {
  Requested: "Move to In Review",
  "In Review": "Approve as Ready",
  Ready: "Reopen Stage",
};

export function AdminResourceApprovals({
  resources,
  onAdvanceStatus,
}: AdminResourceApprovalsProps) {
  const [filter, setFilter] = useState<"All" | ResourceStatus>("All");
  const [query, setQuery] = useState("");

  const counts = useMemo(
    () => ({
      All: resources.length,
      Requested: resources.filter((r) => r.status === "Requested").length,
      "In Review": resources.filter((r) => r.status === "In Review").length,
      Ready: resources.filter((r) => r.status === "Ready").length,
    }),
    [resources]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((r) => {
      if (filter !== "All" && r.status !== filter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        r.courseName.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
      );
    });
  }, [resources, filter, query]);

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-extrabold text-[#141226]">
            Curriculum &amp; Resource Pipeline ({filtered.length})
          </h2>
          <p className="text-xs text-slate-500">
            Review tutor-submitted worksheets, AI lesson blueprints, and lab
            sheets before publishing to students.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1.5">
            {FILTER_OPTIONS.map((stage) => (
              <button
                key={stage}
                type="button"
                onClick={() => setFilter(stage)}
                className={cn(
                  "rounded-xl px-3 py-1.5 text-xs font-bold transition-colors",
                  filter === stage
                    ? "bg-[#141226] text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                )}
              >
                {stage}{" "}
                <span className="tabular-nums opacity-75">
                  ({counts[stage]})
                </span>
              </button>
            ))}
          </div>

          <div className="relative min-w-0 flex-1 sm:w-56 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, subject, ID..."
              className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-[#4F46E5]"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
          <BookOpenCheck className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-xs font-bold text-slate-700">
            No resources found in &ldquo;{filter}&rdquo; stage.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0EA5E9]">
                    <FileText className="h-4 w-4 shrink-0" />
                    <span>
                      {item.subject} · {item.grade}
                    </span>
                  </div>
                  <StatusBadge label={item.status} />
                </div>

                <h3 className="mt-2 text-sm font-extrabold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {item.courseName} · {item.type} ({item.source})
                </p>
                <p className="mt-2.5 line-clamp-2 rounded-xl border border-slate-100 bg-white p-2.5 text-xs text-slate-600">
                  {item.contentPreview}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3">
                <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                  {item.id} · Updated {item.requestedDate}
                </span>
                <button
                  type="button"
                  onClick={() => onAdvanceStatus(item.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors",
                    item.status === "In Review"
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : item.status === "Requested"
                        ? "bg-[#4F46E5] text-white hover:bg-[#4338CA]"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                  )}
                >
                  <ArrowRightCircle className="h-3.5 w-3.5" />
                  {NEXT_STAGE_LABEL[item.status]}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
