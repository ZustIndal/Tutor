"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CalendarCheck2,
  ClipboardCheck,
  Download,
  Eye,
  FilePlus2,
  FileText,
  Paperclip,
  Search,
  Trash2,
  User,
} from "lucide-react";
import dynamic from "next/dynamic";
import { PageHeader } from "@/components/ui/PageHeader";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { usePlatformData } from "@/components/providers/PlatformProvider";
import { DayWiseResourcesView } from "@/modules/notes/DayWiseResourcesView";
import { AttendanceRecordsView } from "@/modules/attendance/AttendanceRecordsView";

const ShareNoteModal = dynamic(
  () => import("@/modules/notes/ShareNoteModal").then((m) => m.ShareNoteModal),
  { ssr: false }
);
import {
  deleteSharedNote,
  formatFileSize,
  getNoteFileBlob,
  listSharedNotes,
  SharedNoteRecord,
  subscribeSharedNotes,
} from "@/modules/notes/shared-notes";
import { cn } from "@/lib/utils";

export function TutorNotesModule() {
  const searchParams = useSearchParams();
  const { currentAccount } = usePlatformData();
  const activeTutorName =
    currentAccount?.role === "tutor" ? currentAccount.name : undefined;
  const [sectionTab, setSectionTab] = useState<
    "notes" | "archives" | "attendance"
  >("notes");

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (
      tabParam === "notes" ||
      tabParam === "archives" ||
      tabParam === "attendance"
    ) {
      setSectionTab(tabParam);
    }
  }, [searchParams]);
  const [notes, setNotes] = useState<SharedNoteRecord[]>([]);
  const [studentFilter, setStudentFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [shareOpen, setShareOpen] = useState(false);

  const [previewNote, setPreviewNote] = useState<SharedNoteRecord | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setNotes(listSharedNotes());
    sync();
    return subscribeSharedNotes(sync);
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const students = useMemo(() => {
    const unique = new Map<string, string>();
    notes.forEach((n) => unique.set(n.studentId, n.studentName));
    return Array.from(unique.entries());
  }, [notes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((n) => {
      if (studentFilter !== "ALL" && n.studentId !== studentFilter) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.studentName.toLowerCase().includes(q) ||
        n.subject.toLowerCase().includes(q) ||
        n.message.toLowerCase().includes(q) ||
        (n.attachmentName?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [notes, studentFilter, query]);

  const handleOpenPreview = async (note: SharedNoteRecord) => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setPreviewNote(note);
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
    setPreviewNote(null);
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

  const handleDelete = async (id: string) => {
    await deleteSharedNote(id);
    setNotes(listSharedNotes());
  };

  const isPdf = previewNote?.attachmentType === "application/pdf";
  const isImage = previewNote?.attachmentType?.startsWith("image/") ?? false;

  return (
    <div className="space-y-5">
      <PageHeader
        section="Teacher Activity"
        title="Notes & Session Records"
        subtitle="Share private PDFs with students, and automatically review completed day-wise class boards (accessible until 15 days after course completion)."
        actions={
          sectionTab === "notes" ? (
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#4338CA]"
            >
              <FilePlus2 className="h-4 w-4" />
              Share Note / PDF
            </button>
          ) : undefined
        }
      />

      {/* Section Tabs: Personal Notes vs Day-Wise Completed Session Boards */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setSectionTab("notes")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors",
            sectionTab === "notes"
              ? "bg-[#141226] text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          )}
        >
          <FileText className="h-3.5 w-3.5" />
          Notes &amp; PDFs ({notes.length})
        </button>
        <button
          type="button"
          onClick={() => setSectionTab("archives")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors",
            sectionTab === "archives"
              ? "bg-[#4F46E5] text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          )}
        >
          <CalendarCheck2 className="h-3.5 w-3.5" />
          Day-Wise Session Records
        </button>
        <button
          type="button"
          onClick={() => setSectionTab("attendance")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors",
            sectionTab === "attendance"
              ? "bg-emerald-600 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          )}
        >
          <ClipboardCheck className="h-3.5 w-3.5" />
          Student Attendance
        </button>
      </div>

      {sectionTab === "attendance" ? (
        <AttendanceRecordsView
          role="tutor"
          tutorName={activeTutorName}
          tutorId={currentAccount?.id}
        />
      ) : sectionTab === "archives" ? (
        <DayWiseResourcesView role="tutor" filterTutorName={activeTutorName} />
      ) : (
        <>
          {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setStudentFilter("ALL")}
            className={cn(
              "rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors",
              studentFilter === "ALL"
                ? "bg-[#141226] text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            )}
          >
            All Students ({notes.length})
          </button>
          {students.map(([id, name]) => (
            <button
              key={id}
              type="button"
              onClick={() => setStudentFilter(id)}
              className={cn(
                "rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors",
                studentFilter === id
                  ? "bg-[#4F46E5] text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              )}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="relative min-w-0 sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, PDF, or student..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-[#4F46E5]"
          />
        </div>
      </div>

      {/* Notes Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
          <FileText className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-2 text-sm font-bold text-slate-900">
            No shared notes match this filter
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Click <strong>Share Note / PDF</strong> to send notes directly to any student.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((note) => {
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
                    <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-[#0284C7]">
                      <User className="h-3 w-3" />
                      {note.studentName}
                    </span>
                    <span className="rounded-lg bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-[#4338CA]">
                      {note.subject}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-sm font-extrabold text-[#141226]">
                    {note.title}
                  </h3>
                  {note.message && (
                    <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-slate-600">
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
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {dateLabel}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleOpenPreview(note)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                    >
                      <Eye className="h-3 w-3 text-[#4F46E5]" />
                      View
                    </button>
                    {note.attachmentName && (
                      <button
                        type="button"
                        aria-label={`Download ${note.attachmentName}`}
                        onClick={() => void handleDownload(note)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Delete ${note.title}`}
                      onClick={() => void handleDelete(note.id)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-[#F05232] hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ShareNoteModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        onShared={() => setNotes(listSharedNotes())}
      />

      {/* Preview Modal */}
      <ModalDialog
        open={Boolean(previewNote)}
        onClose={handleClosePreview}
        title={previewNote?.title ?? "Note Preview"}
        subtitle={
          previewNote
            ? `Shared with ${previewNote.studentName} · ${previewNote.subject}`
            : undefined
        }
        maxWidthClass="max-w-3xl"
      >
        {previewNote && (
          <div className="space-y-4">
            {previewNote.message && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700 whitespace-pre-wrap">
                {previewNote.message}
              </div>
            )}

            {previewUrl && isPdf && (
              <iframe
                src={previewUrl}
                title={previewNote.attachmentName ?? previewNote.title}
                className="h-[60vh] w-full rounded-xl border border-slate-200 bg-white"
              />
            )}

            {previewUrl && isImage && (
              <img
                src={previewUrl}
                alt={previewNote.attachmentName ?? previewNote.title}
                className="max-h-[60vh] w-full rounded-xl border border-slate-200 bg-white object-contain"
              />
            )}

            {previewNote.attachmentName && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                  <Paperclip className="h-4 w-4 text-[#4F46E5]" />
                  {previewNote.attachmentName}
                </span>
                <button
                  type="button"
                  onClick={() => void handleDownload(previewNote)}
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
        </>
      )}
    </div>
  );
}
