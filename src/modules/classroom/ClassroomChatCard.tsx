"use client";

import React, { useEffect, useRef } from "react";
import { MessageSquare, Send } from "lucide-react";
import { ClassroomChatMessage } from "@/modules/classroom/classroom-signaling";
import { cn } from "@/lib/utils";

interface ClassroomChatCardProps {
  messages: ClassroomChatMessage[];
  isHost: boolean;
  tutorPresent: boolean;
  studentPresent: boolean;
  chatInput: string;
  onChangeChatInput: (val: string) => void;
  onSendChat: (e: React.FormEvent) => void;
  className?: string;
}

export const ClassroomChatCard = React.memo(function ClassroomChatCard({
  messages,
  isHost,
  tutorPresent,
  studentPresent,
  chatInput,
  onChangeChatInput,
  onSendChat,
  className,
}: ClassroomChatCardProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  return (
    <section
      aria-label="Classroom live chat"
      className={cn(
        "flex min-h-[240px] flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:min-h-0",
        className
      )}
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/90 px-3 py-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
          <MessageSquare
            aria-hidden="true"
            className="h-3.5 w-3.5 text-[#4F46E5]"
          />
          Room Chat
        </span>
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 tabular-nums">
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              tutorPresent && studentPresent ? "bg-emerald-500" : "bg-amber-400"
            )}
          />
          {messages.length}
        </span>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-2.5 thin-scrollbar">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              "rounded-xl px-2.5 py-1.5 text-xs",
              msg.senderRole === "system"
                ? "border border-emerald-200 bg-emerald-50/70 text-emerald-900"
                : msg.senderRole === (isHost ? "tutor" : "student")
                  ? "ml-4 bg-[#4F46E5] text-white"
                  : "mr-4 border border-slate-200 bg-slate-50 text-slate-800"
            )}
          >
            <div className="flex items-center justify-between gap-2 text-[10px] opacity-80">
              <span className="truncate font-bold">{msg.senderName}</span>
              <span className="shrink-0 tabular-nums">{msg.timeLabel}</span>
            </div>
            <p className="mt-0.5 leading-snug break-words">{msg.text}</p>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={onSendChat}
        className="flex shrink-0 items-center gap-1.5 border-t border-slate-200 bg-white p-2"
      >
        <input
          type="text"
          value={chatInput}
          onChange={(e) => onChangeChatInput(e.target.value)}
          placeholder="Type message..."
          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-900 outline-none focus:border-[#4F46E5] focus:bg-white"
        />
        <button
          type="submit"
          aria-label="Send message"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4F46E5] text-white transition-colors hover:bg-[#4338CA]"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </section>
  );
});
