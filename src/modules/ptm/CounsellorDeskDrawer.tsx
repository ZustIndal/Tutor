"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarPlus, MessageSquare, Send, Video } from "lucide-react";
import { SlideDrawer } from "@/components/ui/SlideDrawer";
import { usePlatformData } from "@/components/providers/PlatformProvider";
import {
  CounsellorCallRequest,
  CounsellorMessage,
  getCounsellorCallUrl,
  loadCounsellorDesk,
  requestCounsellorCall,
  sendCounsellorMessage,
  subscribeCounsellorDesk,
} from "@/modules/ptm/counsellor-desk";
import { cn } from "@/lib/utils";

interface CounsellorDeskDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CounsellorDeskDrawer({
  open,
  onClose,
}: CounsellorDeskDrawerProps) {
  const { currentAccount } = usePlatformData();
  const tutorName = currentAccount?.name ?? "Dr. Ananya Rao";

  const [tab, setTab] = useState<"chat" | "call">("chat");
  const [messages, setMessages] = useState<CounsellorMessage[]>([]);
  const [calls, setCalls] = useState<CounsellorCallRequest[]>([]);

  const [chatText, setChatText] = useState("");
  const [studentName, setStudentName] = useState("");
  const [callTopic, setCallTopic] = useState("");
  const [callDate, setCallDate] = useState("2026-12-31");
  const [callTimeIST, setCallTimeIST] = useState("18:00");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    const sync = () => {
      const state = loadCounsellorDesk();
      setMessages(state.messages);
      setCalls(state.calls);
    };
    sync();
    return subscribeCounsellorDesk(sync);
  }, [open]);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    sendCounsellorMessage({
      senderRole: "tutor",
      senderName: tutorName,
      text: chatText,
      studentName: studentName || undefined,
    });
    setChatText("");
  };

  const handleBookCall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!callTopic.trim()) {
      setError("Please add a short topic for the call.");
      return;
    }
    setError("");
    requestCounsellorCall({
      tutorName,
      studentName: studentName || undefined,
      topic: callTopic,
      date: callDate,
      timeIST: callTimeIST,
    });
    setCallTopic("");
  };

  return (
    <SlideDrawer
      open={open}
      onClose={onClose}
      title="Academic Counsellor Desk"
      subtitle="Direct chat or private 1-on-1 call with Neha Kulkarni (Admin / Ops)"
      closeLabel="Close counsellor desk"
    >
      {/* Simple 2-Tab Switcher */}
      <div className="flex gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
        <button
          type="button"
          onClick={() => setTab("chat")}
          className={cn(
            "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-colors",
            tab === "chat"
              ? "bg-white text-[#4F46E5] shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          )}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          Quick Chat
        </button>
        <button
          type="button"
          onClick={() => setTab("call")}
          className={cn(
            "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-colors",
            tab === "call"
              ? "bg-white text-[#4F46E5] shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          )}
        >
          <CalendarPlus className="h-3.5 w-3.5" />
          1-on-1 Call ({calls.length})
        </button>
      </div>

      {/* Optional Student Context */}
      <div>
        <label
          htmlFor="cns-student"
          className="block text-[11px] font-bold text-slate-600"
        >
          Related Student (optional)
        </label>
        <input
          id="cns-student"
          type="text"
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          placeholder="e.g. Aarav Sharma"
          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-[#4F46E5]"
        />
      </div>

      {tab === "chat" ? (
        <div className="flex flex-1 flex-col gap-3">
          <div className="max-h-[340px] space-y-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            {messages.map((msg) => {
              const isMine = msg.senderRole === "tutor";
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "max-w-[85%] rounded-xl px-3 py-2 text-xs",
                    isMine
                      ? "ml-auto bg-[#4F46E5] text-white"
                      : "border border-slate-200 bg-white text-slate-800"
                  )}
                >
                  <p
                    className={cn(
                      "text-[10px] font-bold",
                      isMine ? "text-indigo-100" : "text-slate-500"
                    )}
                  >
                    {msg.senderName}
                    {msg.studentName ? ` · Re: ${msg.studentName}` : ""}
                  </p>
                  <p className="mt-0.5 leading-relaxed">{msg.text}</p>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleSendChat} className="flex gap-2">
            <input
              type="text"
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="Write a message to counsellor..."
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#4F46E5]"
            />
            <button
              type="submit"
              disabled={!chatText.trim()}
              className="inline-flex items-center gap-1 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#4338CA] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              Send
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-4">
          <form
            onSubmit={handleBookCall}
            className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
          >
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-600">
                  Date
                </label>
                <input
                  type="date"
                  value={callDate}
                  onChange={(e) => setCallDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#4F46E5]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600">
                  Time (IST)
                </label>
                <input
                  type="time"
                  value={callTimeIST}
                  onChange={(e) => setCallTimeIST(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#4F46E5]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600">
                Meeting Topic
              </label>
              <input
                type="text"
                value={callTopic}
                onChange={(e) => {
                  setCallTopic(e.target.value);
                  if (error) setError("");
                }}
                placeholder="e.g. Discuss Aarav's exam schedule or parent note"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-[#4F46E5]"
              />
              {error && (
                <p className="mt-1 text-[11px] font-semibold text-[#F05232]">
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Request Private Counsellor Call
            </button>
          </form>

          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
              Your Call Requests ({calls.length})
            </h3>
            {calls.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 py-5 text-center text-xs text-slate-500">
                No counsellor calls booked yet.
              </p>
            ) : (
              calls.map((call) => (
                <div
                  key={call.id}
                  className="space-y-2 rounded-xl border border-slate-200 bg-white p-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-900">{call.topic}</p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        {call.date} · {call.timeIST} IST
                        {call.studentName ? ` · Re: ${call.studentName}` : ""}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold",
                        call.status === "Confirmed"
                          ? "bg-emerald-100 text-emerald-700"
                          : call.status === "Completed"
                            ? "bg-slate-200 text-slate-700"
                            : "bg-amber-100 text-amber-800"
                      )}
                    >
                      {call.status}
                    </span>
                  </div>
                  {call.status === "Confirmed" && (
                    <Link
                      href={getCounsellorCallUrl(call)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0EA5E9] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-sky-600"
                    >
                      <Video className="h-3.5 w-3.5" />
                      Join Private Call ({call.roomCode})
                    </Link>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </SlideDrawer>
  );
}
