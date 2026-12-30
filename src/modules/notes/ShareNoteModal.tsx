"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { FileUp, Paperclip, Send, X } from "lucide-react";
import { usePlatformData } from "@/components/providers/PlatformProvider";
import { BRAND_CONFIG } from "@/lib/brand";
import { ModalDialog } from "@/components/ui/ModalDialog";
import {
  createSharedNote,
  formatFileSize,
  SharedNoteRecord,
} from "@/modules/notes/shared-notes";

interface ShareNoteModalProps {
  open: boolean;
  onClose: () => void;
  defaultStudentId?: string;
  onShared?: (record: SharedNoteRecord) => void;
}

export interface StudentOption {
  id: string;
  name: string;
  subjectHint?: string;
}

export function ShareNoteModal({
  open,
  onClose,
  defaultStudentId,
  onShared,
}: ShareNoteModalProps) {
  const { accounts, lectures, currentAccount } = usePlatformData();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const studentOptions: StudentOption[] = useMemo(() => {
    const map = new Map<string, StudentOption>();
    lectures.forEach((l) => {
      if (!map.has(l.studentName.toLowerCase())) {
        map.set(l.studentName.toLowerCase(), {
          id: l.studentId,
          name: l.studentName,
          subjectHint: l.subject,
        });
      }
    });
    accounts
      .filter((a) => a.role === "student")
      .forEach((a) => {
        if (!map.has(a.name.toLowerCase())) {
          map.set(a.name.toLowerCase(), {
            id: a.id,
            name: a.name,
            subjectHint: a.grade,
          });
        }
      });
    return Array.from(map.values());
  }, [accounts, lectures]);

  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [subject, setSubject] = useState("AP Calculus");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const initialStudent =
      studentOptions.find((s) => s.id === defaultStudentId) ?? studentOptions[0];
    setSelectedStudentId(initialStudent?.id ?? "STU-8841");
    setSubject(initialStudent?.subjectHint ?? "Mathematics");
    setTitle("");
    setMessage("");
    setSelectedFile(null);
    setError("");
    setSubmitting(false);
  }, [open, defaultStudentId, studentOptions]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setError("File size must be under 15 MB.");
      return;
    }
    setSelectedFile(file);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetStudent = studentOptions.find((s) => s.id === selectedStudentId);
    if (!targetStudent) {
      setError("Please select a student to share these notes with.");
      return;
    }
    if (!title.trim()) {
      setError("Please enter a note or PDF title.");
      return;
    }
    if (!message.trim() && !selectedFile) {
      setError("Please write a note or attach a PDF / file.");
      return;
    }

    setSubmitting(true);
    const created = await createSharedNote(
      {
        studentId: targetStudent.id,
        studentName: targetStudent.name,
        tutorName:
          currentAccount?.role === "tutor"
            ? currentAccount.name
            : BRAND_CONFIG.defaultTeacher.name,
        subject: subject.trim() || "General",
        title: title.trim(),
        message: message.trim(),
      },
      selectedFile
    );
    setSubmitting(false);
    onShared?.(created);
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Share Notes or PDF with Student"
      subtitle="Send private study notes, formula sheets, or PDFs directly to a specific learner's portal."
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="share-note-student"
              className="block text-xs font-bold text-slate-700"
            >
              Select Student
            </label>
            <select
              id="share-note-student"
              value={selectedStudentId}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedStudentId(nextId);
                const found = studentOptions.find((s) => s.id === nextId);
                if (found?.subjectHint) setSubject(found.subjectHint);
              }}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#4F46E5]"
            >
              {studentOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="share-note-subject"
              className="block text-xs font-bold text-slate-700"
            >
              Subject
            </label>
            <input
              id="share-note-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. AP Calculus"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#4F46E5]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="share-note-title"
            className="block text-xs font-bold text-slate-700"
          >
            Note / PDF Title
          </label>
          <input
            id="share-note-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError("");
            }}
            placeholder="e.g. Chapter 5 Integration Summary PDF"
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#4F46E5]"
          />
        </div>

        <div>
          <label
            htmlFor="share-note-message"
            className="block text-xs font-bold text-slate-700"
          >
            Written Notes / Instructions
          </label>
          <textarea
            id="share-note-message"
            rows={4}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (error) setError("");
            }}
            placeholder="Write formulas, revision pointers, or instructions for the student..."
            className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-900 outline-none focus:border-[#4F46E5]"
          />
        </div>

        {/* File / PDF Upload */}
        <div>
          <span className="block text-xs font-bold text-slate-700">
            Attach PDF / Image / Document (Optional)
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.doc,.docx"
            onChange={handleFilePick}
            className="hidden"
          />

          {selectedFile ? (
            <div className="mt-1.5 flex items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-xs">
              <span className="flex min-w-0 items-center gap-2 font-semibold text-[#4338CA]">
                <Paperclip className="h-4 w-4 shrink-0" />
                <span className="truncate">{selectedFile.name}</span>
                <span className="shrink-0 text-[10px] text-indigo-600 tabular-nums">
                  {formatFileSize(selectedFile.size)}
                </span>
              </span>
              <button
                type="button"
                aria-label="Remove attached file"
                onClick={() => {
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="rounded-lg p-1 text-indigo-700 hover:bg-indigo-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-1.5 flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-center text-xs transition-colors hover:border-[#4F46E5] hover:bg-indigo-50/50"
            >
              <FileUp className="h-5 w-5 text-[#4F46E5]" />
              <span className="mt-1.5 font-bold text-slate-800">
                Click to choose PDF, image, or doc
              </span>
              <span className="text-[11px] text-slate-500">
                Stored securely in browser IndexedDB (max 15 MB)
              </span>
            </button>
          )}
        </div>

        {error && (
          <p className="text-xs font-semibold text-[#F05232]">{error}</p>
        )}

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
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#4338CA] disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" />
            {submitting ? "Sharing..." : "Share with Student"}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
