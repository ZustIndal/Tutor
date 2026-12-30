"use client";

import React, { useState } from "react";
import { FileUp, UploadCloud } from "lucide-react";
import { ResourceItem } from "@/types";
import { usePlatformData } from "@/components/providers/PlatformProvider";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { cn } from "@/lib/utils";

interface RequestResourceModalProps {
  open: boolean;
  onClose: () => void;
}

export function RequestResourceModal({ open, onClose }: RequestResourceModalProps) {
  const { addResource } = usePlatformData();

  const [dragActive, setDragActive] = useState(false);
  const [courseName, setCourseName] = useState("AP Calculus BC Mastery");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ResourceItem["type"]>("Worksheet");
  const [source, setSource] = useState<ResourceItem["source"]>("Custom Upload");
  const [subject, setSubject] = useState("AP Calculus");
  const [chapter, setChapter] = useState("");
  const [grade, setGrade] = useState("Grade 11");
  const [attachmentName, setAttachmentName] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addResource({
      courseName,
      title: title.trim(),
      type,
      source,
      subject,
      chapter: chapter.trim() || "Core Unit",
      grade,
      attachmentName:
        attachmentName || `${title.trim().toLowerCase().replace(/\s+/g, "-")}.pdf`,
      contentPreview: `Custom ${type} requested for ${courseName} (${subject} · ${grade}). Prepared for live classroom delivery and student post-class review.`,
    });
    setTitle("");
    setChapter("");
    setAttachmentName("");
    onClose();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    setAttachmentName(file ? file.name : "uploaded-study-packet.pdf");
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Request Teaching Resource"
      subtitle="Submit a new material request or attach a draft file for academic review"
      maxWidthClass="max-w-xl"
      closeLabel="Close request resource modal"
    >
      <form onSubmit={handleCreate} className="space-y-3.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Resource Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Integration by Parts Drill"
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm focus:border-[#0EA5E9] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Course Name</label>
            <input
              type="text"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm focus:border-[#0EA5E9] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as ResourceItem["type"])}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            >
              <option>Worksheet</option>
              <option>Slide Deck</option>
              <option>Video Guide</option>
              <option>Lab Sheet</option>
              <option>Practice Test</option>
              <option>AI Lesson Blueprint</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Source</label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value as ResourceItem["source"])}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            >
              <option>Custom Upload</option>
              <option>MentorArc Library</option>
              <option>Curriculum Board</option>
              <option>Virtual AI Tutor</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Chapter</label>
            <input
              type="text"
              value={chapter}
              onChange={(e) => setChapter(e.target.value)}
              placeholder="e.g., Ch. 7 · Techniques"
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700">Grade</label>
            <input
              type="text"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            />
          </div>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() =>
            setAttachmentName(attachmentName || "educator-draft-worksheet-v1.pdf")
          }
          className={cn(
            "cursor-pointer rounded-2xl border-2 border-dashed p-5 text-center transition-colors",
            dragActive
              ? "border-[#0EA5E9] bg-blue-50/70"
              : "border-slate-300 bg-slate-50/80 hover:border-[#4F46E5]"
          )}
        >
          <UploadCloud className="mx-auto h-7 w-7 text-[#0EA5E9]" />
          {attachmentName ? (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              <FileUp className="h-3.5 w-3.5" />
              Attached: {attachmentName}
            </p>
          ) : (
            <>
              <p className="mt-2 text-xs font-bold text-slate-700">
                Drag &amp; drop PDF, PPTX, or DOCX here (or click to attach sample)
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Automatically queued into Academic Review pipeline
              </p>
            </>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-[#4F46E5] px-5 py-2 text-xs font-bold text-white hover:bg-[#4338CA]"
          >
            Submit Resource Request
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
