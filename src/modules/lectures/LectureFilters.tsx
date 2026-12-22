"use client";

import React from "react";
import { Filter, Search } from "lucide-react";

interface LectureFiltersProps {
  subjects: string[];
  responders: string[];
  months: string[];
  subjectFilter: string;
  respondedByFilter: string;
  monthFilter: string;
  searchQuery: string;
  onSubjectChange: (v: string) => void;
  onRespondedByChange: (v: string) => void;
  onMonthChange: (v: string) => void;
  onSearchChange: (v: string) => void;
}

export function LectureFilters({
  subjects,
  responders,
  months,
  subjectFilter,
  respondedByFilter,
  monthFilter,
  searchQuery,
  onSubjectChange,
  onRespondedByChange,
  onMonthChange,
  onSearchChange,
}: LectureFiltersProps) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="min-w-0">
          <label className="mb-1 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <Filter className="h-3 w-3" /> Subject
          </label>
          <select
            value={subjectFilter}
            onChange={(e) => onSubjectChange(e.target.value)}
            className="h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-800 focus:border-[#1A84E6] focus:bg-white focus:outline-none"
          >
            {subjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub === "All" ? "All Subjects" : sub}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-0">
          <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Responded by
          </label>
          <select
            value={respondedByFilter}
            onChange={(e) => onRespondedByChange(e.target.value)}
            className="h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-800 focus:border-[#1A84E6] focus:bg-white focus:outline-none"
          >
            {responders.map((res) => (
              <option key={res} value={res}>
                {res === "All" ? "Anyone" : res}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-0">
          <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Month
          </label>
          <select
            value={monthFilter}
            onChange={(e) => onMonthChange(e.target.value)}
            className="h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-800 focus:border-[#1A84E6] focus:bg-white focus:outline-none"
          >
            {months.map((m) => (
              <option key={m} value={m}>
                {m === "All" ? "All Months" : m}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-0">
          <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Student Name / ID
          </label>
          <div className="relative min-w-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Aarav, STU-8841..."
              className="h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#1A84E6] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
