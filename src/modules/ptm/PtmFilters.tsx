import React from "react";
import { Search } from "lucide-react";

interface PtmFiltersProps {
  requestedByFilter: string;
  searchQuery: string;
  onRequestedByChange: (v: string) => void;
  onSearchChange: (v: string) => void;
}

export function PtmFilters({
  requestedByFilter,
  searchQuery,
  onRequestedByChange,
  onSearchChange,
}: PtmFiltersProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="relative min-w-0 flex-1 sm:max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search student, parent, subject, or ID..."
          className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-[#4F46E5] focus:bg-white"
        />
      </div>

      <div className="flex items-center gap-2">
        <label
          htmlFor="ptm-requested-by"
          className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-slate-500"
        >
          Requested By
        </label>
        <select
          id="ptm-requested-by"
          value={requestedByFilter}
          onChange={(e) => onRequestedByChange(e.target.value)}
          className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 outline-none focus:border-[#4F46E5]"
        >
          <option value="All">All</option>
          <option value="Parent">Parent</option>
          <option value="Counsellor">Counsellor</option>
        </select>
      </div>
    </div>
  );
}
