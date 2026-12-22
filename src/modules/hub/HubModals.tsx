"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Download, Star } from "lucide-react";
import { BRAND_CONFIG } from "@/lib/brand";
import { CurriculumRegion, ReleaseNoteRegion, TestBlueprintDoc } from "@/types";
import { usePlatform } from "@/components/providers/PlatformProvider";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { cn, downloadTextFile } from "@/lib/utils";

interface HubModalsProps {
  selectedRegion: CurriculumRegion | null;
  onCloseRegion: () => void;
  selectedTestDoc: TestBlueprintDoc | null;
  onCloseTestDoc: () => void;
  selectedReleaseNote: ReleaseNoteRegion | null;
  onCloseReleaseNote: () => void;
  lessonPlansOpen: boolean;
  onCloseLessonPlans: () => void;
  feedbackOpen: boolean;
  onCloseFeedback: () => void;
}

export function HubModals({
  selectedRegion,
  onCloseRegion,
  selectedTestDoc,
  onCloseTestDoc,
  selectedReleaseNote,
  onCloseReleaseNote,
  lessonPlansOpen,
  onCloseLessonPlans,
  feedbackOpen,
  onCloseFeedback,
}: HubModalsProps) {
  const { addToast } = usePlatform();
  const [feedbackStars, setFeedbackStars] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState("");

  const handleDownloadSyllabus = (region: CurriculumRegion) => {
    const body = `# ${BRAND_CONFIG.brandName} Syllabus Blueprint — ${region.region} (${region.badge})\n\nGrades Covered: ${region.gradesCovered}\n\nSummary:\n${region.summary}\n\nCore Units:\n${region.units
      .map((u) => `- ${u}`)
      .join("\n")}\n\nLearning Outcomes:\n${region.learningOutcomes
      .map((o) => `- ${o}`)
      .join("\n")}\n\nGenerated ${BRAND_CONFIG.lastUpdated}`;
    downloadTextFile(`${region.id}-curriculum-syllabus.md`, body);
    addToast({ title: `${region.region} syllabus downloaded`, variant: "success" });
  };

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    addToast({
      title: `Thank you for your ${feedbackStars}-star feedback!`,
      description: "Academic Content Team has logged your curriculum review.",
      variant: "success",
    });
    setFeedbackComment("");
    onCloseFeedback();
  };

  return (
    <>
      <ModalDialog
        open={Boolean(selectedRegion)}
        onClose={onCloseRegion}
        title={selectedRegion ? `${selectedRegion.region} Curriculum Syllabus` : ""}
        subtitle={selectedRegion?.gradesCovered}
        closeLabel="Close syllabus modal"
        badge={
          selectedRegion && (
            <span className="rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-[#E61E2A]">
              {selectedRegion.badge}
            </span>
          )
        }
      >
        {selectedRegion && (
          <>
            <p className="text-xs leading-relaxed text-slate-600">
              {selectedRegion.summary}
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] font-bold uppercase text-slate-500">
                  Core Units
                </p>
                <ul className="mt-2 space-y-1 text-xs text-slate-800">
                  {selectedRegion.units.map((u) => (
                    <li key={u}>• {u}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] font-bold uppercase text-slate-500">
                  Learning Outcomes
                </p>
                <ul className="mt-2 space-y-1 text-xs text-slate-800">
                  {selectedRegion.learningOutcomes.map((o) => (
                    <li key={o}>• {o}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={onCloseRegion}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleDownloadSyllabus(selectedRegion)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EE4D62] px-4 py-2 text-xs font-bold text-white hover:bg-[#DF3B51]"
              >
                <Download className="h-3.5 w-3.5" />
                Download Syllabus (.md)
              </button>
            </div>
          </>
        )}
      </ModalDialog>

      <ModalDialog
        open={Boolean(selectedTestDoc)}
        onClose={onCloseTestDoc}
        title={selectedTestDoc?.title ?? ""}
        maxWidthClass="max-w-md"
        closeLabel="Close test blueprint"
        badge={
          selectedTestDoc && (
            <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
              {selectedTestDoc.exam}
            </span>
          )
        }
      >
        {selectedTestDoc && (
          <>
            <div className="space-y-2 text-xs text-slate-700">
              <p>
                <strong>Duration:</strong> {selectedTestDoc.duration}
              </p>
              <p>
                <strong>Sections:</strong> {selectedTestDoc.sections}
              </p>
              <p className="rounded-xl bg-slate-50 p-3 leading-relaxed">
                {selectedTestDoc.notes}
              </p>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  downloadTextFile(
                    `${selectedTestDoc.id}.md`,
                    `# ${selectedTestDoc.title}\n\nExam: ${selectedTestDoc.exam}\nDuration: ${selectedTestDoc.duration}\nSections: ${selectedTestDoc.sections}\n\n${selectedTestDoc.notes}`
                  );
                  addToast({ title: "Exam blueprint downloaded", variant: "success" });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1A84E6] px-4 py-2 text-xs font-bold text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Download Blueprint
              </button>
            </div>
          </>
        )}
      </ModalDialog>

      <ModalDialog
        open={Boolean(selectedReleaseNote)}
        onClose={onCloseReleaseNote}
        title={selectedReleaseNote?.title ?? ""}
        subtitle={
          selectedReleaseNote ? `Released ${selectedReleaseNote.date}` : undefined
        }
        maxWidthClass="max-w-md"
        closeLabel="Close release notes"
        badge={
          selectedReleaseNote && (
            <span className="rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-[#E61E2A]">
              {selectedReleaseNote.code} · {selectedReleaseNote.version}
            </span>
          )
        }
      >
        {selectedReleaseNote && (
          <ul className="space-y-2 rounded-xl bg-slate-50 p-4 text-xs text-slate-700">
            {selectedReleaseNote.highlights.map((h) => (
              <li key={h} className="leading-relaxed">
                • {h}
              </li>
            ))}
          </ul>
        )}
      </ModalDialog>

      <ModalDialog
        open={lessonPlansOpen}
        onClose={onCloseLessonPlans}
        title="Curated Lesson Plans Library"
        subtitle="Jump into Virtual AI Tutor or Resource Management to customize and deliver lesson blueprints straight to your students."
        closeLabel="Close lesson plans modal"
      >
        <div className="flex justify-end gap-2">
          <Link
            href="/virtual-tutor"
            onClick={onCloseLessonPlans}
            className="rounded-xl bg-[#EE4D62] px-4 py-2 text-xs font-bold text-white"
          >
            Open Virtual AI Tutor
          </Link>
          <Link
            href="/resources"
            onClick={onCloseLessonPlans}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700"
          >
            Open TMS Resources
          </Link>
        </div>
      </ModalDialog>

      <ModalDialog
        open={feedbackOpen}
        onClose={onCloseFeedback}
        title="Academic Content Feedback"
        subtitle="Rate syllabus packs and request missing worksheets"
        maxWidthClass="max-w-md"
        closeLabel="Close feedback modal"
      >
        <form onSubmit={handleSubmitFeedback} className="space-y-4">
          <div className="flex items-center justify-center gap-2 py-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`Rate ${star} stars`}
                onClick={() => setFeedbackStars(star)}
                className="p-1 transition-transform hover:scale-110"
              >
                <Star
                  className={cn(
                    "h-8 w-8",
                    star <= feedbackStars
                      ? "fill-amber-400 text-amber-400"
                      : "text-slate-300"
                  )}
                />
              </button>
            ))}
          </div>
          <textarea
            rows={3}
            value={feedbackComment}
            onChange={(e) => setFeedbackComment(e.target.value)}
            placeholder="Share notes on curriculum alignment, answer keys, or regional tests..."
            className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm focus:border-[#1A84E6] focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onCloseFeedback}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#EE4D62] px-5 py-2 text-xs font-bold text-white hover:bg-[#DF3B51]"
            >
              Submit Feedback
            </button>
          </div>
        </form>
      </ModalDialog>
    </>
  );
}
