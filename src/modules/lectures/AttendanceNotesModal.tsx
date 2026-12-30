"use client";

import React, { useEffect, useState } from "react";
import { Copy, Sparkles } from "lucide-react";
import { AttendanceStatus, LectureRequest, LectureSlot } from "@/types";
import {
  usePlatformData,
  useToasts,
} from "@/components/providers/PlatformProvider";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { cn, copyTextToClipboard, formatShortDate } from "@/lib/utils";

interface AttendanceNotesModalProps {
  target: { lecture: LectureRequest; slot: LectureSlot } | null;
  onClose: () => void;
}

export function AttendanceNotesModal({ target, onClose }: AttendanceNotesModalProps) {
  const { markSlotAttendance } = usePlatformData();
  const { addToast } = useToasts();
  const [attStatus, setAttStatus] = useState<AttendanceStatus>("Present");
  const [attSummary, setAttSummary] = useState("");

  useEffect(() => {
    if (!target) return;
    setAttStatus(target.slot.attendance ?? "Present");
    setAttSummary(
      target.slot.sessionSummary ??
        `Covered "${target.slot.topic}" with ${target.lecture.studentName}. Strong conceptual engagement; assigned targeted practice problems.`
    );
  }, [target]);

  if (!target) return null;

  const copyParentSummary = async () => {
    const text = `MentorArc Class Summary (${formatShortDate(target.slot.date)})\nStudent: ${
      target.lecture.studentName
    } (${target.lecture.studentGrade})\nCourse: ${target.lecture.courseName}\nTopic: ${
      target.slot.topic
    }\nAttendance: ${attStatus}\nNotes: ${attSummary}`;
    const ok = await copyTextToClipboard(text);
    addToast(
      ok
        ? {
            title: "Copied Summary for Parent",
            description: "Ready to paste into WhatsApp, email, or Student Connect.",
            variant: "success",
          }
        : {
            title: "Could not access clipboard",
            description: "Select and copy the summary text manually.",
            variant: "warning",
          }
    );
  };

  return (
    <ModalDialog
      open={Boolean(target)}
      onClose={onClose}
      title="Attendance & Class Notes"
      subtitle={`${target.lecture.studentName} · ${target.slot.topic}`}
      closeLabel="Close attendance modal"
      zIndexClass="z-[60]"
    >
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
            Attendance Status
          </label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(["Present", "Late", "Absent"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setAttStatus(status)}
                className={cn(
                  "rounded-xl border py-2 text-xs font-bold transition-all",
                  attStatus === status
                    ? status === "Present"
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                      : status === "Late"
                      ? "border-amber-500 bg-amber-50 text-amber-700"
                      : "border-rose-500 bg-rose-50 text-rose-700"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                )}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="session-summary-textarea"
            className="block text-xs font-bold uppercase tracking-wider text-slate-500"
          >
            Session Summary &amp; Homework Plan
          </label>
          <textarea
            id="session-summary-textarea"
            rows={4}
            value={attSummary}
            onChange={(e) => setAttSummary(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-800 focus:border-[#0EA5E9] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <button
            type="button"
            onClick={copyParentSummary}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <Copy className="h-3.5 w-3.5 text-[#0EA5E9]" />
            Copy Summary for Parent
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                markSlotAttendance(
                  target.lecture.id,
                  target.slot.id,
                  attStatus,
                  attSummary
                );
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white hover:bg-[#4338CA]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Save Record
            </button>
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}
