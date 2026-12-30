"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CalendarCheck2, Download, Eye, FileText, Paperclip } from "lucide-react";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { DayWiseResourcesView } from "@/modules/notes/DayWiseResourcesView";
import { cn } from "@/lib/utils";
import {
  formatFileSize,
  getNoteFileBlob,
  listSharedNotes,
  SharedNoteRecord,
  subscribeSharedNotes,
} from "@/modules/notes/shared-notes";

interface StudentNotesTabProps {
  studentName: string;
  studentId?: string;
}

export function StudentNotesTab({
  studentName,
  studentId,
}: StudentNotesTabProps) {
  const [subTab, setSubTab] = useState<"notes" | "archives">("notes");
  const [allNotes, setAllNotes] = useState<SharedNoteRecord[]>([]);
  const [activeNote, setActiveNote] = useState<SharedNoteRecord | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setAllNotes(listSharedNotes());
    sync();
    return subscribeSharedNotes(sync);
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Privacy-scoped strictly to this particular student
  const myNotes = useMemo(
    () =>
      allNotes.filter(
        (n) =>
          n.studentName.toLowerCase() === studentName.toLowerCase() ||
          (studentId ? n.studentId === studentId : false)
      ),
    [allNotes, studentName, studentId]
  );

  const handleOpenPreview = async (note: SharedNoteRecord) => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setActiveNote(note);
    if (note.attachmentName) {
      const blob = await getNoteFileBlob(note.id);
      if (blob) {
        setPreviewUrl(URL.createObjectURL(blob));
      }
    }
  };

  const handleClosePreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setActiveNote(null);
  };

  const handleDownload = async (note: SharedNoteRecord) => {
    const blob = await getNoteFileBlob(note.id);
    if (!blob || !note.attachmentName) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = note.attachmentName;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const isPdf = activeNote?.attachmentType === "application/pdf";
  const isImage = activeNote?.attachmentType?.startsWith("image/") ?? false;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSubTab("notes")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors",
            subTab === "notes"
              ? "bg-[#141226] text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          )}
        >
          <FileText className="h-3.5 w-3.5" />
          Personal Notes &amp; PDFs ({myNotes.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("archives")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors",
            subTab === "archives"
              ? "bg-[#4F46E5] text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          )}
        >
          <CalendarCheck2 className="h-3.5 w-3.5" />
          Day-Wise Session Records (+15d)
        </button>
      </div>

      {subTab === "archives" ? (
        <DayWiseResourcesView role="student" filterStudentName={studentName} />
      ) : myNotes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
          <FileText className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-sm font-extrabold text-[#141226]">
            No personal notes shared yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
            Whenever your tutor sends private lecture notes or PDFs to{" "}
            <strong>{studentName}</strong>, they will appear right here instantly.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {myNotes.map((note) => {
          const dateLabel = new Date(note.createdAt).toLocaleString(undefined, {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          });
          return (
            <article
              key={note.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-lg bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-[#4338CA]">
                    {note.subject}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400 tabular-nums">
                    {dateLabel}
                  </span>
                </div>

                <h3 className="mt-2 text-sm font-extrabold text-[#141226]">
                  {note.title}
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  From <strong className="text-slate-700">{note.tutorName}</strong>
                </p>

                {note.message && (
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                    {note.message}
                  </p>
                )}

                {note.attachmentName && (
                  <div className="mt-3 flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700">
                    <Paperclip className="h-3.5 w-3.5 shrink-0 text-[#4F46E5]" />
                    <span className="truncate">{note.attachmentName}</span>
                    {note.attachmentSize && (
                      <span className="ml-auto shrink-0 text-[10px] text-slate-400 tabular-nums">
                        {formatFileSize(note.attachmentSize)}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => void handleOpenPreview(note)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#4338CA]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Read / Preview
                </button>

                {note.attachmentName && (
                  <button
                    type="button"
                    onClick={() => void handleDownload(note)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <Download className="h-3.5 w-3.5 text-[#0EA5E9]" />
                    Download
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
      )}

      <ModalDialog
        open={Boolean(activeNote)}
        onClose={handleClosePreview}
        title={activeNote?.title ?? "Tutor Notes"}
        subtitle={
          activeNote
            ? `Shared by ${activeNote.tutorName} · ${activeNote.subject}`
            : undefined
        }
        maxWidthClass="max-w-3xl"
      >
        {activeNote && (
          <div className="space-y-4">
            {activeNote.message && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700 whitespace-pre-wrap">
                {activeNote.message}
              </div>
            )}

            {previewUrl && isPdf && (
              <iframe
                src={previewUrl}
                title={activeNote.attachmentName ?? activeNote.title}
                className="h-[60vh] w-full rounded-xl border border-slate-200 bg-white"
              />
            )}

            {previewUrl && isImage && (
              <img
                src={previewUrl}
                alt={activeNote.attachmentName ?? activeNote.title}
                className="max-h-[60vh] w-full rounded-xl border border-slate-200 bg-white object-contain"
              />
            )}

            {activeNote.attachmentName && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                  <Paperclip className="h-4 w-4 text-[#4F46E5]" />
                  {activeNote.attachmentName}
                </span>
                <button
                  type="button"
                  onClick={() => void handleDownload(activeNote)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-3.5 py-2 font-bold text-white hover:bg-[#4338CA]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download File
                </button>
              </div>
            )}
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
