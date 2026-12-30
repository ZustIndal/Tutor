"use client";

import React, { useEffect, useState } from "react";
import { FileUp, Paperclip, Send } from "lucide-react";
import { HomeworkItem } from "@/types";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface SubmitHomeworkModalProps {
  item: HomeworkItem | null;
  onClose: () => void;
  onSubmit: (id: string, submissionSummary: string) => void;
}

export function SubmitHomeworkModal({
  item,
  onClose,
  onSubmit,
}: SubmitHomeworkModalProps) {
  const [attachmentName, setAttachmentName] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!item) return;
    setAttachmentName(`${item.id.toLowerCase()}-solution.pdf`);
    setNotes("");
    setError("");
  }, [item]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;
    if (!notes.trim()) {
      setError("Please add a brief note about your completed work before submitting.");
      return;
    }

    const summary = attachmentName.trim()
      ? `[Attachment: ${attachmentName.trim()}] ${notes.trim()}`
      : notes.trim();

    onSubmit(item.id, summary);
    onClose();
  };

  return (
    <ModalDialog
      open={Boolean(item)}
      onClose={onClose}
      title="Submit Homework"
      subtitle={
        item ? `${item.title} · ${item.courseName}` : "Upload solution summary"
      }
      badge={item ? <StatusBadge label={item.status} /> : undefined}
      maxWidthClass="max-w-lg"
    >
      {item && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 text-xs text-slate-600">
            <p className="font-bold text-slate-900">Tutor Instructions</p>
            <p className="mt-1 leading-relaxed">{item.instructions}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#0EA5E9]">
              <Paperclip className="h-3.5 w-3.5" />
              Worksheet: {item.attachmentLabel}
            </p>
          </div>

          <div>
            <label
              htmlFor="hw-attachment"
              className="block text-xs font-bold text-slate-700"
            >
              Solution File Label
            </label>
            <div className="relative mt-1">
              <FileUp className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="hw-attachment"
                type="text"
                value={attachmentName}
                onChange={(e) => setAttachmentName(e.target.value)}
                placeholder="e.g. aarav-calculus-solutions.pdf"
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-[#0EA5E9]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="hw-notes"
              className="block text-xs font-bold text-slate-700"
            >
              Work Summary &amp; Questions for Tutor
            </label>
            <textarea
              id="hw-notes"
              rows={4}
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                if (error) setError("");
              }}
              placeholder="Summarize completed questions or mention where you want step-by-step review..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-900 outline-none focus:border-[#0EA5E9]"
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#F05232]"
            >
              <Send className="h-3.5 w-3.5" />
              Submit to Tutor
            </button>
          </div>
        </form>
      )}
    </ModalDialog>
  );
}
