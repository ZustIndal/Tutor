"use client";

import React from "react";
import { MessageSquare, Send, ShieldCheck, Users } from "lucide-react";
import { ClassroomRoom } from "@/types";
import { LiveRoomState } from "@/modules/classroom/classroom-signaling";
import { ClassroomSecurityPanel } from "@/modules/classroom/ClassroomSecurityPanel";
import { MobileWorkspaceView } from "@/modules/classroom/ClassroomTopBar";
import { cn } from "@/lib/utils";

interface ClassroomBatchPanelProps {
  room: ClassroomRoom;
  roomState: LiveRoomState;
  isHost: boolean;
  isSecureContext: boolean;
  hasMediaDevicesApi: boolean;
  rightTab: "chat" | "security";
  mobileView: MobileWorkspaceView;
  chatInput: string;
  onChangeRightTab: (tab: "chat" | "security") => void;
  onChangeChatInput: (val: string) => void;
  onSendChat: (e: React.FormEvent) => void;
  onToggleRoomLock: () => void;
  onToggleWaitingRoom: () => void;
  onToggleStudentDraw: () => void;
  onToggleHostMuteStudent: () => void;
  onAdmitStudent: () => void;
  onDeclineStudent: () => void;
  onEndSessionForAll: () => void;
}

export const ClassroomBatchPanel = React.memo(function ClassroomBatchPanel({
  room,
  roomState,
  isHost,
  isSecureContext,
  hasMediaDevicesApi,
  rightTab,
  mobileView,
  chatInput,
  onChangeRightTab,
  onChangeChatInput,
  onSendChat,
  onToggleRoomLock,
  onToggleWaitingRoom,
  onToggleStudentDraw,
  onToggleHostMuteStudent,
  onAdmitStudent,
  onDeclineStudent,
  onEndSessionForAll,
}: ClassroomBatchPanelProps) {
  return (
    <aside
      className={cn(
        "w-full flex-col rounded-2xl border border-slate-200 bg-white shadow-xs lg:flex lg:w-88 xl:w-96",
        mobileView === "stage" ? "hidden lg:flex" : "flex"
      )}
    >
      {/* Desktop Panel Tabs */}
      <div className="hidden lg:flex border-b border-slate-200 p-2 gap-1.5">
        <button
          type="button"
          onClick={() => onChangeRightTab("chat")}
          className={cn(
            "flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold",
            rightTab === "chat"
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:bg-slate-100"
          )}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          Room Chat
        </button>
        <button
          type="button"
          onClick={() => onChangeRightTab("security")}
          className={cn(
            "flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold",
            rightTab === "security"
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:bg-slate-100"
          )}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          Security &amp; Host
        </button>
      </div>

      {/* Chat Feed */}
      {(mobileView === "chat" ||
        (mobileView === "stage" && rightTab === "chat")) && (
        <div className="flex flex-1 flex-col min-h-[360px]">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5 font-bold text-slate-700">
              <Users className="h-3.5 w-3.5 text-[#0EA5E9]" />
              {roomState.tutorPresent ? "Tutor Online" : "Tutor Away"} ·{" "}
              {roomState.studentPresent ? "Student Online" : "Student Away"}
            </span>
            <span className="tabular-nums">
              {roomState.messages.length} msgs
            </span>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto p-4 thin-scrollbar">
            {roomState.messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "rounded-xl px-3 py-2 text-xs",
                  msg.senderRole === "system"
                    ? "border border-emerald-200 bg-emerald-50/70 text-emerald-900"
                    : msg.senderRole === (isHost ? "tutor" : "student")
                      ? "ml-6 bg-slate-900 text-white"
                      : "mr-6 border border-slate-200 bg-slate-50 text-slate-800"
                )}
              >
                <div className="flex items-center justify-between gap-2 text-[10px] opacity-75">
                  <span className="font-bold">{msg.senderName}</span>
                  <span className="tabular-nums">{msg.timeLabel}</span>
                </div>
                <p className="mt-0.5 leading-relaxed break-words">{msg.text}</p>
              </div>
            ))}
          </div>

          <form
            onSubmit={onSendChat}
            className="flex items-center gap-2 border-t border-slate-200 p-3"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => onChangeChatInput(e.target.value)}
              placeholder="Send message to classroom..."
              className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0EA5E9]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4F46E5] text-white hover:bg-[#F05232]"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Security & Host Panel */}
      {(mobileView === "security" ||
        (mobileView === "stage" && rightTab === "security")) && (
        <div className="flex-1 overflow-y-auto p-4 thin-scrollbar">
          <ClassroomSecurityPanel
            room={room}
            roomState={roomState}
            isHost={isHost}
            isSecureContext={isSecureContext}
            hasMediaDevicesApi={hasMediaDevicesApi}
            onToggleRoomLock={onToggleRoomLock}
            onToggleWaitingRoom={onToggleWaitingRoom}
            onToggleStudentDraw={onToggleStudentDraw}
            onToggleHostMuteStudent={onToggleHostMuteStudent}
            onAdmitStudent={onAdmitStudent}
            onDeclineStudent={onDeclineStudent}
            onEndSessionForAll={onEndSessionForAll}
          />
        </div>
      )}
    </aside>
  );
});
