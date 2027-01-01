"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  MessageSquare,
  PhoneCall,
  Send,
  Video,
} from "lucide-react";
import { PtmRecord } from "@/types";
import { getPtmMeetingUrl, getPtmStage } from "@/lib/ptm-stage";
import { PtmStepTracker } from "@/modules/ptm/PtmStepTracker";
import {
  CounsellorCallRequest,
  CounsellorMessage,
  getCounsellorCallUrl,
  loadCounsellorDesk,
  sendCounsellorMessage,
  subscribeCounsellorDesk,
  updateCounsellorCallStatus,
} from "@/modules/ptm/counsellor-desk";
import { cn } from "@/lib/utils";

interface AdminCounsellorPtmTabProps {
  ptms: PtmRecord[];
  counsellorName: string;
  onConfirmPtm: (id: string) => void;
  onCompletePtm: (id: string) => void;
}

export function AdminCounsellorPtmTab({
  ptms,
  counsellorName,
  onConfirmPtm,
  onCompletePtm,
}: AdminCounsellorPtmTabProps) {
  const [messages, setMessages] = useState<CounsellorMessage[]>([]);
  const [calls, setCalls] = useState<CounsellorCallRequest[]>([]);
  const [replyText, setReplyText] = useState("");

  useEffect(() => {
    const sync = () => {
      const state = loadCounsellorDesk();
      setMessages(state.messages);
      setCalls(state.calls);
    };
    sync();
    return subscribeCounsellorDesk(sync);
  }, []);

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    sendCounsellorMessage({
      senderRole: "counsellor",
      senderName: counsellorName,
      text: replyText,
    });
    setReplyText("");
  };

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      {/* Left: Tutor <-> Counsellor Direct Chat & 1-on-1 Calls */}
      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#141226]">
            <MessageSquare className="h-4 w-4 text-[#4F46E5]" />
            Tutor ↔ Counsellor Desk
          </h2>
          <p className="text-xs text-slate-500">
            Reply to direct teacher messages and confirm private 1-on-1 calls.
          </p>
        </div>

        {/* Private Call Requests */}
        <div className="space-y-2">
          <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-500">
            <PhoneCall className="h-3.5 w-3.5 text-[#0EA5E9]" />
            Private Tutor Call Requests ({calls.length})
          </h3>
          {calls.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-4 text-center text-xs text-slate-500">
              No private call requests from tutors yet.
            </p>
          ) : (
            <div className="space-y-2">
              {calls.map((call) => (
                <div
                  key={call.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900">{call.topic}</p>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      {call.tutorName} · {call.date} · {call.timeIST} IST
                      {call.studentName ? ` · Re: ${call.studentName}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {call.status === "Requested" && (
                      <button
                        type="button"
                        onClick={() =>
                          updateCounsellorCallStatus(call.id, "Confirmed")
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Confirm
                      </button>
                    )}
                    {call.status === "Confirmed" && (
                      <>
                        <Link
                          href={getCounsellorCallUrl(call)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0EA5E9] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-sky-600"
                        >
                          <Video className="h-3 w-3" />
                          Join Call
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            updateCounsellorCallStatus(call.id, "Completed")
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                        >
                          Mark Done
                        </button>
                      </>
                    )}
                    {call.status === "Completed" && (
                      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        Completed
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Chat Thread */}
        <div className="space-y-2 border-t border-slate-100 pt-3">
          <div className="max-h-60 space-y-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            {messages.map((msg) => {
              const isMine = msg.senderRole === "counsellor";
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "max-w-[85%] rounded-xl px-3 py-2 text-xs",
                    isMine
                      ? "ml-auto bg-[#141226] text-white"
                      : "border border-slate-200 bg-white text-slate-800"
                  )}
                >
                  <p
                    className={cn(
                      "text-[10px] font-bold",
                      isMine ? "text-slate-300" : "text-[#4338CA]"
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

          <form onSubmit={handleReply} className="flex gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Reply to tutor..."
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#4F46E5]"
            />
            <button
              type="submit"
              disabled={!replyText.trim()}
              className="inline-flex items-center gap-1 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#4338CA] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              Reply
            </button>
          </form>
        </div>
      </section>

      {/* Right: Virtual PTM Queue */}
      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#141226]">
            <Video className="h-4 w-4 text-[#0EA5E9]" />
            Virtual PTM Queue ({ptms.length})
          </h2>
          <p className="text-xs text-slate-500">
            Counsellor approves parent requests and opens a 30-minute Virtual
            PTM room for Parent, Tutor &amp; Counsellor.
          </p>
        </div>

        {ptms.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-8 text-center text-xs text-slate-500">
            No PTM requests available.
          </p>
        ) : (
          <div className="max-h-[470px] space-y-2.5 overflow-y-auto pr-1">
            {ptms.map((ptm) => {
              const stage = getPtmStage(ptm);
              return (
                <div
                  key={ptm.id}
                  className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-900">
                        {ptm.studentName}{" "}
                        <span className="font-medium text-slate-500">
                          · Parent: {ptm.parentName}
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        {ptm.subject} · {ptm.meetingDate} · {ptm.meetingTimeIST}{" "}
                        IST ({ptm.id})
                      </p>
                    </div>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 border border-slate-200">
                      By {ptm.requestedBy}
                    </span>
                  </div>

                  <PtmStepTracker record={ptm} />

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    {stage.step === 1 && (
                      <button
                        type="button"
                        onClick={() => onConfirmPtm(ptm.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Confirm &amp; Open Virtual PTM
                      </button>
                    )}
                    {stage.step === 2 && (
                      <>
                        <Link
                          href={getPtmMeetingUrl(ptm)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0EA5E9] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-sky-600"
                        >
                          <Video className="h-3.5 w-3.5" />
                          Join Virtual PTM
                        </Link>
                        <button
                          type="button"
                          onClick={() => onCompletePtm(ptm.id)}
                          className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
                        >
                          Mark Completed
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
