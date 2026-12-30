"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, FileText, GraduationCap } from "lucide-react";
import { HomeworkItem } from "@/types";
import { usePlatformData } from "@/components/providers/PlatformProvider";
import { SlideDrawer } from "@/components/ui/SlideDrawer";

interface GradingDrawerProps {
  item: HomeworkItem | null;
  onClose: () => void;
}

export function GradingDrawer({ item, onClose }: GradingDrawerProps) {
  const { gradeHomework } = usePlatformData();
  const [score, setScore] = useState(92);
  const [feedbackNote, setFeedbackNote] = useState("");

  useEffect(() => {
    if (!item) return;
    setScore(item.score ?? 92);
    setFeedbackNote(
      item.feedbackNote ??
        "Clear reasoning and strong command of core methods. Review highlighted notation nuances."
    );
  }, [item]);

  if (!item) return null;

  return (
    <SlideDrawer
      open={Boolean(item)}
      onClose={onClose}
      title={item.title}
      subtitle={`${item.studentName} · ${item.courseName}`}
      closeLabel="Close grading drawer"
      headerMeta={
        <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700 tabular-nums">
          <GraduationCap className="h-3.5 w-3.5 text-[#4F46E5]" />
          {item.id}
        </span>
      }
      footer={
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              gradeHomework(item.id, score, feedbackNote);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
          >
            <CheckCircle2 className="h-4 w-4" />
            Return Graded Work
          </button>
        </div>
      }
    >
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
          <FileText className="h-3.5 w-3.5 text-[#0EA5E9]" />
          Student Submission &amp; Instructions
        </p>
        <p className="mt-2 text-xs text-slate-700">
          <strong>Instructions:</strong> {item.instructions}
        </p>
        <p className="mt-2 text-xs text-slate-700">
          <strong>Submission:</strong>{" "}
          {item.submissionSummary ??
            `Attachment ${item.attachmentLabel} awaiting final score.`}
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="score-slider"
            className="text-xs font-bold uppercase tracking-wider text-slate-600"
          >
            Score (0–100)
          </label>
          <span className="tabular-nums rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1 text-base font-extrabold text-emerald-700">
            {score} / 100
          </span>
        </div>
        <input
          id="score-slider"
          type="range"
          min={0}
          max={100}
          value={score}
          onChange={(e) => setScore(Number(e.target.value))}
          className="mt-3 w-full accent-[#4F46E5]"
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
          Educator Feedback Note
        </label>
        <textarea
          rows={4}
          value={feedbackNote}
          onChange={(e) => setFeedbackNote(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm focus:border-[#0EA5E9] focus:outline-none"
        />
      </div>
    </SlideDrawer>
  );
}
