"use client";

import React, { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { PtmRecord } from "@/types";
import {
  usePlatformData,
  useToasts,
} from "@/components/providers/PlatformProvider";
import { SlideDrawer } from "@/components/ui/SlideDrawer";

interface PtmFeedbackDrawerProps {
  record: PtmRecord | null;
  onClose: () => void;
}

export function PtmFeedbackDrawer({ record, onClose }: PtmFeedbackDrawerProps) {
  const { submitPtmFeedback } = usePlatformData();
  const { addToast } = useToasts();

  const [strengths, setStrengths] = useState("");
  const [focusAreas, setFocusAreas] = useState("");
  const [actionItems, setActionItems] = useState("");
  const [rating, setRating] = useState(5);

  useEffect(() => {
    if (!record) return;
    setStrengths(record.feedback?.strengths ?? "");
    setFocusAreas(record.feedback?.focusAreas ?? "");
    setActionItems(record.feedback?.actionItems ?? "");
    setRating(record.rating ?? 5);
  }, [record]);

  if (!record) return null;

  const handleAutoDraftAi = () => {
    setStrengths(
      `${record.studentName} demonstrates strong analytical curiosity in ${record.subject} (${record.grade}). Recent class baseline: ${record.performanceNote}`
    );
    setFocusAreas(
      "Maintain consistent step-by-step justification under timed assessments and review edge-case formulas before moving to next unit."
    );
    setActionItems(
      `1) Complete 2 timed checkpoint sets before next week; 2) Review summary worksheet with parent (${record.parentName}) on Sunday; 3) Re-verify goals with counsellor ${record.counsellor}.`
    );
    addToast({
      title: "AI Talking Points Drafted",
      description: `Generated structured feedback tailored for ${record.studentName}.`,
      variant: "info",
    });
  };

  return (
    <SlideDrawer
      open={Boolean(record)}
      onClose={onClose}
      title={`PTM Feedback · ${record.studentName}`}
      subtitle={`Parent: ${record.parentName} · Counsellor: ${record.counsellor}`}
      closeLabel="Close PTM feedback drawer"
      headerMeta={
        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700 tabular-nums">
          {record.id}
        </span>
      }
      footer={
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              submitPtmFeedback(
                record.id,
                {
                  strengths: strengths.trim() || "Consistent effort.",
                  focusAreas: focusAreas.trim() || "Timed practice.",
                  actionItems: actionItems.trim() || "Follow weekly checklist.",
                },
                rating
              );
              onClose();
            }}
            className="rounded-xl bg-[#4F46E5] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#4338CA]"
          >
            Submit Teacher Feedback
          </button>
        </div>
      }
    >
      <div className="rounded-2xl border border-blue-200/80 bg-blue-50/50 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0EA5E9]">
            Prep Context ({record.subject})
          </span>
          <button
            type="button"
            onClick={handleAutoDraftAi}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-slate-800"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#4F46E5]" />
            Auto-Draft with AI
          </button>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-700">
          {record.performanceNote}
        </p>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700">Key Strengths</label>
        <textarea
          rows={3}
          value={strengths}
          onChange={(e) => setStrengths(e.target.value)}
          placeholder="Highlight concepts mastered, participation, and study habits..."
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm focus:border-[#0EA5E9] focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700">Focus Areas</label>
        <textarea
          rows={3}
          value={focusAreas}
          onChange={(e) => setFocusAreas(e.target.value)}
          placeholder="Identify pacing, notation, or foundational gaps..."
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm focus:border-[#0EA5E9] focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700">
          Action Items (Next 2 Weeks)
        </label>
        <textarea
          rows={3}
          value={actionItems}
          onChange={(e) => setActionItems(e.target.value)}
          placeholder="Specific practice sets, parent check-ins, and targets..."
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm focus:border-[#0EA5E9] focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700">
          Progress Rating ({rating}/5)
        </label>
        <input
          type="range"
          min={1}
          max={5}
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
          className="mt-1.5 w-full accent-[#4F46E5]"
        />
      </div>
    </SlideDrawer>
  );
}
