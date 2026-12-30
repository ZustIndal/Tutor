"use client";

import React, { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { TIMEZONE_OPTIONS, TimezoneCode } from "@/lib/brand";
import { DemoRequest } from "@/types";
import { CreateDemoRequestPayload } from "@/services/contracts/tms.contract";
import { ModalDialog } from "@/components/ui/ModalDialog";

interface RequestDemoModalProps {
  open: boolean;
  onClose: () => void;
  defaultStudentName: string;
  defaultParentName: string;
  defaultGrade: string;
  defaultTimezone: TimezoneCode;
  onSubmit: (payload: CreateDemoRequestPayload) => void;
}

export function RequestDemoModal({
  open,
  onClose,
  defaultStudentName,
  defaultParentName,
  defaultGrade,
  defaultTimezone,
  onSubmit,
}: RequestDemoModalProps) {
  const [subject, setSubject] = useState("Honors Chemistry");
  const [topic, setTopic] = useState("Chemical Equilibrium & Kinetics");
  const [date, setDate] = useState("2026-12-29");
  const [timeIST, setTimeIST] = useState("18:30");
  const [studentTimezone, setStudentTimezone] =
    useState<TimezoneCode>(defaultTimezone);
  const [preferredPace, setPreferredPace] =
    useState<DemoRequest["preferredPace"]>("Steady");
  const [goalsInput, setGoalsInput] = useState(
    "Exam Readiness, Concept Visualization"
  );
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setStudentTimezone(defaultTimezone);
    setNotes("");
    setError("");
  }, [open, defaultTimezone]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !topic.trim()) {
      setError("Please specify a subject and trial topic.");
      return;
    }

    const learningGoals = goalsInput
      .split(",")
      .map((g) => g.trim())
      .filter(Boolean);

    onSubmit({
      studentName: defaultStudentName,
      parentName: defaultParentName,
      grade: defaultGrade,
      subject: subject.trim(),
      topic: topic.trim(),
      date,
      timeIST,
      studentTimezone,
      learningGoals:
        learningGoals.length > 0 ? learningGoals : ["Concept Clarity"],
      preferredPace,
      notes:
        notes.trim() ||
        `Parent trial demo request for ${defaultStudentName} (${defaultGrade}).`,
    });
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Book a Trial Demo Class"
      subtitle={`Request a 1-on-1 trial session for ${defaultStudentName} (queued in Tutor /demos)`}
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="demo-subject"
              className="block text-xs font-bold text-slate-700"
            >
              Subject
            </label>
            <input
              id="demo-subject"
              type="text"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (error) setError("");
              }}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0EA5E9]"
            />
          </div>

          <div>
            <label
              htmlFor="demo-pace"
              className="block text-xs font-bold text-slate-700"
            >
              Preferred Learning Pace
            </label>
            <select
              id="demo-pace"
              value={preferredPace}
              onChange={(e) =>
                setPreferredPace(e.target.value as DemoRequest["preferredPace"])
              }
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0EA5E9]"
            >
              <option value="Foundational">Foundational</option>
              <option value="Steady">Steady</option>
              <option value="Accelerated">Accelerated</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="demo-topic"
            className="block text-xs font-bold text-slate-700"
          >
            Trial Session Topic
          </label>
          <input
            id="demo-topic"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0EA5E9]"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label
              htmlFor="demo-date"
              className="block text-xs font-bold text-slate-700"
            >
              Date
            </label>
            <input
              id="demo-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0EA5E9]"
            />
          </div>

          <div>
            <label
              htmlFor="demo-time"
              className="block text-xs font-bold text-slate-700"
            >
              Time (IST)
            </label>
            <input
              id="demo-time"
              type="time"
              value={timeIST}
              onChange={(e) => setTimeIST(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0EA5E9]"
            />
          </div>

          <div>
            <label
              htmlFor="demo-tz"
              className="block text-xs font-bold text-slate-700"
            >
              Timezone
            </label>
            <select
              id="demo-tz"
              value={studentTimezone}
              onChange={(e) => setStudentTimezone(e.target.value as TimezoneCode)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0EA5E9]"
            >
              {TIMEZONE_OPTIONS.map((tz) => (
                <option key={tz.code} value={tz.code}>
                  {tz.code}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="demo-goals"
            className="block text-xs font-bold text-slate-700"
          >
            Learning Goals (comma-separated)
          </label>
          <input
            id="demo-goals"
            type="text"
            value={goalsInput}
            onChange={(e) => setGoalsInput(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0EA5E9]"
          />
        </div>

        <div>
          <label
            htmlFor="demo-notes"
            className="block text-xs font-bold text-slate-700"
          >
            Additional Notes for Tutor
          </label>
          <textarea
            id="demo-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Share school syllabus, target exam date, or areas where your child needs help..."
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
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#F05232]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Book Trial Demo
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
