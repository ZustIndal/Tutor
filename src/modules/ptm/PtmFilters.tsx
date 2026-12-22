import React from "react";
import { Search } from "lucide-react";

interface PtmFiltersProps {
  requestStatusFilter: string;
  meetingStatusFilter: string;
  feedbackStatusFilter: string;
  requestedByFilter: string;
  dateFrom: string;
  dateTo: string;
  searchQuery: string;
  onRequestStatusChange: (v: string) => void;
  onMeetingStatusChange: (v: string) => void;
  onFeedbackStatusChange: (v: string) => void;
  onRequestedByChange: (v: string) => void;
  onDateFromChange: (v: string) => void;
  onDateToChange: (v: string) => void;
  onSearchChange: (v: string) => void;
}

export function PtmFilters({
  requestStatusFilter,
  meetingStatusFilter,
  feedbackStatusFilter,
  requestedByFilter,
  dateFrom,
  dateTo,
  searchQuery,
  onRequestStatusChange,
  onMeetingStatusChange,
  onFeedbackStatusChange,
  onRequestedByChange,
  onDateFromChange,
  onDateToChange,
  onSearchChange,
}: PtmFiltersProps) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="min-w-0">
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
            Request Status
          </label>
          <select
            value={requestStatusFilter}
            onChange={(e) => onRequestStatusChange(e.target.value)}
            className="h-9 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs"
          >
            <option value="All">All</option>
            <option value="Approved">Approved</option>
            <option value="Pending">Pending</option>
            <option value="Rescheduled">Rescheduled</option>
          </select>
        </div>

        <div className="min-w-0">
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
            Meeting Status
          </label>
          <select
            value={meetingStatusFilter}
            onChange={(e) => onMeetingStatusChange(e.target.value)}
            className="h-9 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs"
          >
            <option value="All">All</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Completed">Completed</option>
            <option value="Missed">Missed</option>
          </select>
        </div>

        <div className="min-w-0">
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
            Feedback Status
          </label>
          <select
            value={feedbackStatusFilter}
            onChange={(e) => onFeedbackStatusChange(e.target.value)}
            className="h-9 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs"
          >
            <option value="All">All</option>
            <option value="Submitted">Submitted</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        <div className="min-w-0">
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
            Requested By
          </label>
          <select
            value={requestedByFilter}
            onChange={(e) => onRequestedByChange(e.target.value)}
            className="h-9 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs"
          >
            <option value="All">All</option>
            <option value="Counsellor">Counsellor</option>
            <option value="Parent">Parent</option>
          </select>
        </div>

        <div className="min-w-0">
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
            Date From
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => onDateFromChange(e.target.value)}
            className="h-9 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs"
          />
        </div>

        <div className="min-w-0">
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
            Date To
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => onDateToChange(e.target.value)}
            className="h-9 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs"
          />
        </div>

        <div className="min-w-0 sm:col-span-2">
          <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
            Student / Parent Search
          </label>
          <div className="relative min-w-0">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search student name, ID, or parent..."
              className="h-9 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs focus:border-[#1A84E6] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
