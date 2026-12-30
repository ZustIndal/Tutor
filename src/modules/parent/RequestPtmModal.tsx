"use client";

import React, { useEffect, useState } from "react";
import { CalendarPlus } from "lucide-react";
import { TIMEZONE_OPTIONS, TimezoneCode } from "@/lib/brand";
import { CreatePtmRequestPayload } from "@/services/contracts/tms.contract";
import { ModalDialog } from "@/components/ui/ModalDialog";

interface RequestPtmModalProps {
  open: boolean;
  onClose: () => void;
  defaultStudentName: string;
  defaultParentName: string;
  defaultGrade: string;
  defaultTimezone: TimezoneCode;
  onSubmit: (payload: CreatePtmRequestPayload) => void;
}

export function RequestPtmModal({
  open,
  onClose,
  defaultStudentName,
  defaultParentName,
  defaultGrade,
  defaultTimezone,
  onSubmit,
}: RequestPtmModalProps) {
  const [subject, setSubject] = useState("AP Calculus");
  const [meetingDate, setMeetingDate] = useState("2026-12-28");
  const [meetingTimeIST, setMeetingTimeIST] = useState("19:30");
  const [studentTimezone, setStudentTimezone] =
    useState<TimezoneCode>(defaultTimezone);
  const [performanceNote, setPerformanceNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setStudentTimezone(defaultTimezone);
    setPerformanceNote("");
    setError("");
  }, [open, defaultTimezone]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!performanceNote.trim()) {
      setError("Please share key topics or questions you want to discuss.");
      return;
    }

    onSubmit({
      studentName: defaultStudentName,
      studentId: "STU-8841",
      parentName: defaultParentName,
      grade: defaultGrade,
      subject: subject.trim() || "Mathematics",
      meetingDate,
      meetingTimeIST,
      studentTimezone,
      performanceNote: performanceNote.trim(),
    });
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Request Parent-Teacher Meeting"
      subtitle={`Child: ${defaultStudentName} (${defaultGrade}) · Routed to Academic Counsellor & Tutor`}
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="ptm-subject"
              className="block text-xs font-bold text-slate-700"
            >
              Subject Focus
            </label>
            <input
              id="ptm-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0EA5E9]"
            />
          </div>

          <div>
            <label
              htmlFor="ptm-tz"
              className="block text-xs font-bold text-slate-700"
            >
              Your Timezone
            </label>
            <select
              id="ptm-tz"
              value={studentTimezone}
              onChange={(e) => setStudentTimezone(e.target.value as TimezoneCode)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0EA5E9]"
            >
              {TIMEZONE_OPTIONS.map((tz) => (
                <option key={tz.code} value={tz.code}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="ptm-date"
              className="block text-xs font-bold text-slate-700"
            >
              Preferred Date
            </label>
            <input
              id="ptm-date"
              type="date"
              value={meetingDate}
              onChange={(e) => setMeetingDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0EA5E9]"
            />
          </div>

          <div>
            <label
              htmlFor="ptm-time"
              className="block text-xs font-bold text-slate-700"
            >
              Preferred Slot (IST Baseline)
            </label>
            <input
              id="ptm-time"
              type="time"
              value={meetingTimeIST}
              onChange={(e) => setMeetingTimeIST(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0EA5E9]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="ptm-note"
            className="block text-xs font-bold text-slate-700"
          >
            Discussion Agenda / Parent Note
          </label>
          <textarea
            id="ptm-note"
            rows={3}
            value={performanceNote}
            onChange={(e) => {
              setPerformanceNote(e.target.value);
              if (error) setError("");
            }}
            placeholder="e.g. Review mid-term mock scores and discuss pace for upcoming AP unit..."
            className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-900 outline-none focus:border-[#0EA5E9]"
          />
          {error && <p className="mt-1 text-xs font-semibold text-[#F05232]">{error}</p>}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
          >
            <CalendarPlus className="h-3.5 w-3.5" />
            Send PTM Request
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
