"use client";

import React, { useEffect, useState } from "react";
import { Paperclip, Send, Sparkles, X } from "lucide-react";
import {
  useOverlays,
  usePlatformData,
  useToasts,
} from "@/components/providers/PlatformProvider";
import { TimezoneValue } from "@/components/ui/TimezoneValue";
import { cn } from "@/lib/utils";

const QUICK_REPLIES = [
  "Notes uploaded!",
  "See you in 5 mins",
  "Reschedule confirmed",
];

const SAMPLE_ATTACHMENTS = [
  "polar-practice-notes.pdf",
  "worked-solutions-key.pdf",
  "formula-cheatsheet.pdf",
];

export function StudentConnectDrawer() {
  const {
    isStudentConnectOpen,
    closeStudentConnect,
    activeThreadId,
    setActiveThreadId,
  } = useOverlays();
  const { threads, markThreadRead, sendThreadMessage } = usePlatformData();
  const { addToast } = useToasts();

  const [draft, setDraft] = useState("");
  const [selectedAttachment, setSelectedAttachment] = useState<string | null>(null);
  const [showAttachmentPicker, setShowAttachmentPicker] = useState(false);

  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0];

  useEffect(() => {
    if (!isStudentConnectOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeStudentConnect();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isStudentConnectOpen, closeStudentConnect]);

  if (!isStudentConnectOpen || !activeThread) return null;

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed && !selectedAttachment) return;
    const attachmentName = selectedAttachment ?? undefined;
    sendThreadMessage(
      activeThread.id,
      trimmed || `Shared attachment: ${selectedAttachment}`,
      attachmentName
    );
    addToast({
      title: attachmentName
        ? `Sent file to ${activeThread.studentName.split(" ")[0]}`
        : `Message sent to ${activeThread.studentName.split(" ")[0]}`,
      description: attachmentName ? attachmentName : undefined,
      variant: "success",
    });
    setDraft("");
    setSelectedAttachment(null);
    setShowAttachmentPicker(false);
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex justify-end bg-slate-900/35"
      onClick={closeStudentConnect}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Student Connect messaging drawer"
        className="glass-modal flex h-[100dvh] w-full max-w-md flex-col border-l border-white/70 bg-white/95 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-3 sm:px-5 sm:py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Student Connect</h2>
            <p className="text-xs text-slate-500">
              Direct messaging & pre-class file sharing
            </p>
          </div>
          <button
            type="button"
            onClick={closeStudentConnect}
            aria-label="Close Student Connect drawer"
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Thread Switcher Pills */}
        <div className="flex gap-2 overflow-x-auto border-b border-slate-100 px-4 py-3 thin-scrollbar">
          {threads.map((thread) => {
            const isActive = thread.id === activeThread.id;
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => {
                  setActiveThreadId(thread.id);
                  markThreadRead(thread.id);
                }}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
                  isActive
                    ? "border-[#4F46E5] bg-rose-50 text-[#F05232] shadow-2xs"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                )}
              >
                <span>{thread.studentName.split(" ")[0]}</span>
                {thread.unreadCount > 0 && (
                  <span className="tabular-nums flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#4F46E5] px-1 text-[10px] font-bold text-white">
                    {thread.unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Student Mini-Profile Bar */}
        <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                {activeThread.initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">
                  {activeThread.studentName}{" "}
                  <span className="text-xs font-medium text-slate-500">
                    ({activeThread.grade})
                  </span>
                </p>
                <p className="truncate text-xs text-slate-600">{activeThread.course}</p>
              </div>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-600">
            <span className="font-medium text-slate-500">Next Class:</span>
            <TimezoneValue
              dateISO={activeThread.nextClassDate}
              timeIST={activeThread.nextClassTimeIST}
              studentTimezone={activeThread.studentTimezone}
            />
          </div>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4 thin-scrollbar">
          {activeThread.messages.map((msg) => {
            const isTeacher = msg.sender === "teacher";
            return (
              <div
                key={msg.id}
                className={cn("flex flex-col", isTeacher ? "items-end" : "items-start")}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-2xs",
                    isTeacher
                      ? "rounded-br-sm bg-[#4F46E5] text-white"
                      : "rounded-bl-sm border border-slate-200/80 bg-slate-100/90 text-slate-800"
                  )}
                >
                  <p className="leading-relaxed">{msg.text}</p>
                  {msg.attachment && (
                    <div
                      className={cn(
                        "mt-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-semibold",
                        isTeacher
                          ? "bg-white/20 text-white"
                          : "bg-white text-[#0EA5E9] border border-slate-200"
                      )}
                    >
                      <Paperclip className="h-3 w-3" />
                      {msg.attachment}
                    </div>
                  )}
                </div>
                <span className="mt-1 px-1 text-[10px] font-medium text-slate-400 tabular-nums">
                  {msg.timeIST} IST
                </span>
              </div>
            );
          })}
        </div>

        {/* Quick Reply Chips + Composer */}
        <div className="border-t border-slate-200/80 bg-white/95 px-4 py-3">
          <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#4F46E5]" />
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  sendThreadMessage(activeThread.id, chip);
                  addToast({ title: `Sent "${chip}"`, variant: "info" });
                }}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-[#4F46E5]/50 hover:bg-rose-50 hover:text-[#F05232]"
              >
                {chip}
              </button>
            ))}
          </div>

          {showAttachmentPicker && (
            <div className="mb-2.5 rounded-xl border border-slate-200 bg-slate-50 p-2">
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Attach quick study file
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_ATTACHMENTS.map((file) => (
                  <button
                    key={file}
                    type="button"
                    onClick={() => {
                      setSelectedAttachment(file);
                      setShowAttachmentPicker(false);
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-[#0EA5E9] hover:text-[#0EA5E9]"
                  >
                    + {file}
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedAttachment && (
            <div className="mb-2 flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-[#0EA5E9]">
              <span className="inline-flex items-center gap-1.5">
                <Paperclip className="h-3.5 w-3.5" />
                {selectedAttachment}
              </span>
              <button
                type="button"
                onClick={() => setSelectedAttachment(null)}
                aria-label="Remove attachment"
                className="rounded p-0.5 hover:bg-blue-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAttachmentPicker((prev) => !prev)}
              aria-label="Attach file"
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors",
                showAttachmentPicker
                  ? "border-[#0EA5E9] bg-blue-50 text-[#0EA5E9]"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              )}
            >
              <Paperclip className="h-4 w-4" />
            </button>
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={`Message ${activeThread.studentName.split(" ")[0]}...`}
              className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0EA5E9] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleSend}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4F46E5] text-white shadow-xs transition-colors hover:bg-[#4338CA]"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
