"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CalendarClock,
  ChevronDown,
  Circle,
  Hand,
  Headphones,
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  Plus,
  ShieldCheck,
  Square,
  UserCheck,
  Video,
  VideoOff,
} from "lucide-react";
import { ClassroomRoom } from "@/types";
import { MentorArcLogo } from "@/components/brand/MentorArcLogo";
import {
  formatSessionSlotLabel,
  LiveRoomState,
  SessionSummaryMeta,
} from "@/modules/classroom/classroom-signaling";
import { EnvironmentMediaState } from "@/modules/classroom/useMediaPreview";
import { formatDurationSeconds } from "@/modules/classroom/session-recordings";
import { LiveSessionTimer } from "@/modules/classroom/ClassroomVideoTiles";
import { cn } from "@/lib/utils";

export type MobileWorkspaceView = "stage" | "chat" | "security";

interface ClassroomTopBarProps {
  room: ClassroomRoom;
  roomState: LiveRoomState;
  media: EnvironmentMediaState;
  isHost: boolean;
  isOneToOne: boolean;
  isLive: boolean;
  isRecording: boolean;
  recordingSeconds: number;
  sessionId: string;
  sessionDate: string;
  sessionTimeIST: string;
  sessions: SessionSummaryMeta[];
  onSelectSession: (dateISO: string, timeIST: string) => void;
  onStartNewTodaySession: () => void;
  mobileView: MobileWorkspaceView;
  onChangeMobileView: (view: MobileWorkspaceView) => void;
  onToggleMic: () => void;
  onSelectMicDevice: (deviceId: string) => void;
  onToggleCamera: () => void;
  onToggleScreenShare: () => void;
  onToggleRecording: () => void;
  onToggleRaiseHand: () => void;
  onOpenSecurity: () => void;
  onLeave: () => void;
  onAdmitStudent: () => void;
  onDeclineStudent: () => void;
}

export const ClassroomTopBar = React.memo(function ClassroomTopBar({
  room,
  roomState,
  media,
  isHost,
  isOneToOne,
  isLive,
  isRecording,
  recordingSeconds,
  sessionId,
  sessionDate,
  sessionTimeIST,
  sessions,
  onSelectSession,
  onStartNewTodaySession,
  mobileView,
  onChangeMobileView,
  onToggleMic,
  onSelectMicDevice,
  onToggleCamera,
  onToggleScreenShare,
  onToggleRecording,
  onToggleRaiseHand,
  onOpenSecurity,
  onLeave,
  onAdmitStudent,
  onDeclineStudent,
}: ClassroomTopBarProps) {
  const [micMenuOpen, setMicMenuOpen] = useState(false);
  const [sessionMenuOpen, setSessionMenuOpen] = useState(false);
  const micMenuRef = useRef<HTMLDivElement>(null);
  const sessionMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!micMenuOpen && !sessionMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (micMenuRef.current && !micMenuRef.current.contains(e.target as Node)) {
        setMicMenuOpen(false);
      }
      if (
        sessionMenuRef.current &&
        !sessionMenuRef.current.contains(e.target as Node)
      ) {
        setSessionMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [micMenuOpen, sessionMenuOpen]);

  const activeDevice = media.audioInputDevices.find(
    (d) => d.deviceId === media.selectedMicId
  );
  const usingHeadset =
    activeDevice?.kind === "wireless" || activeDevice?.kind === "wired";

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-slate-200 bg-white/95 px-3 py-2 sm:px-4">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2">
        {/* Left: Brand & Room Info */}
        <div className="flex min-w-0 items-center gap-2">
          <MentorArcLogo size="sm" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="truncate text-sm font-extrabold text-slate-900 sm:text-base">
                {room.subject} · {room.roomCode}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                {roomState.roomLocked ? "Locked" : "E2EE"}
              </span>

              {/* Date + Time Slot Session Switcher */}
              <div ref={sessionMenuRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={sessionMenuOpen}
                  title={`Session ID: ${sessionId}`}
                  onClick={() => setSessionMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-[#4338CA] hover:bg-indigo-100"
                >
                  <CalendarClock className="h-3 w-3 shrink-0" />
                  <span className="tabular-nums whitespace-nowrap">
                    {formatSessionSlotLabel(sessionDate, sessionTimeIST)}
                  </span>
                  <ChevronDown className="h-3 w-3 opacity-70" />
                </button>

                {sessionMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Class sessions by date and time"
                    className="absolute left-0 top-full z-50 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl"
                  >
                    <div className="flex items-center justify-between px-2.5 py-1">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                        Sessions (Date &amp; Time)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSessionMenuOpen(false);
                          onStartNewTodaySession();
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#4F46E5] px-2 py-1 text-[10px] font-bold text-white hover:bg-[#4338CA]"
                      >
                        <Plus className="h-3 w-3" />
                        New Slot
                      </button>
                    </div>
                    <p className="px-2.5 pb-1.5 font-mono text-[9.5px] text-slate-400 truncate">
                      Active: {sessionId}
                    </p>
                    <div className="max-h-56 space-y-1 overflow-y-auto thin-scrollbar">
                      {sessions.length === 0 ? (
                        <p className="px-2.5 py-2 text-[11px] text-slate-500">
                          Current slot is fresh &amp; blank. Previous classes
                          will appear here automatically.
                        </p>
                      ) : (
                        sessions.map((s) => {
                          const isCurrent = s.sessionId === sessionId;
                          return (
                            <button
                              key={s.sessionId}
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setSessionMenuOpen(false);
                                onSelectSession(s.dateISO, s.timeIST);
                              }}
                              className={cn(
                                "flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition-colors",
                                isCurrent
                                  ? "bg-indigo-50 text-[#4F46E5] font-bold"
                                  : "text-slate-700 hover:bg-slate-100 font-semibold"
                              )}
                            >
                              <div className="min-w-0">
                                <p className="truncate tabular-nums">
                                  {formatSessionSlotLabel(s.dateISO, s.timeIST)}
                                </p>
                                <p className="text-[10px] font-normal text-slate-400 tabular-nums">
                                  {s.pageCount} page{s.pageCount === 1 ? "" : "s"} ·{" "}
                                  {s.strokeCount} stroke
                                  {s.strokeCount === 1 ? "" : "s"}
                                </p>
                              </div>
                              {isCurrent && (
                                <span className="shrink-0 rounded-full bg-[#4F46E5] px-1.5 py-0.5 text-[9px] font-bold text-white">
                                  Live
                                </span>
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <p className="hidden truncate text-xs text-slate-500 xl:block">
              {room.topic} · Host: {roomState.tutorName}
            </p>
          </div>
        </div>

        {/* Center: ALL Live Function Buttons */}
        <div
          role="toolbar"
          aria-label="Live classroom AV and session controls"
          className="flex flex-wrap items-center gap-1.5"
        >
          <div
            role="group"
            aria-label="Audio and video"
            className="flex items-center gap-1.5"
          >
            <div ref={micMenuRef} className="relative flex items-center">
              <button
                type="button"
                aria-pressed={media.micEnabled}
                aria-label={
                  media.micEnabled ? "Mute microphone" : "Unmute microphone"
                }
                title={
                  media.activeMicLabel
                    ? `${media.micEnabled ? "Mic On" : "Muted"} · ${media.activeMicLabel}`
                    : media.micEnabled
                      ? "Mic On"
                      : "Muted"
                }
                onClick={onToggleMic}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 border px-4 py-2.5 text-sm font-bold transition-colors",
                  media.audioInputDevices.length > 0
                    ? "rounded-l-xl border-r-0"
                    : "rounded-xl",
                  media.micEnabled
                    ? "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                    : "border-rose-200 bg-rose-50 text-[#F05232]"
                )}
              >
                {media.micEnabled ? (
                  usingHeadset ? (
                    <Headphones
                      aria-hidden="true"
                      className="h-[18px] w-[18px] text-emerald-600"
                    />
                  ) : (
                    <Mic
                      aria-hidden="true"
                      className="h-[18px] w-[18px] text-emerald-600"
                    />
                  )
                ) : (
                  <MicOff aria-hidden="true" className="h-[18px] w-[18px]" />
                )}
                <span className="hidden md:inline">
                  {media.micEnabled ? "Mic" : "Muted"}
                </span>
              </button>

              {media.audioInputDevices.length > 0 && (
                <button
                  type="button"
                  aria-label="Choose microphone or wired/wireless headset"
                  aria-expanded={micMenuOpen}
                  title="Select wired or wireless headset mic"
                  onClick={() => setMicMenuOpen((prev) => !prev)}
                  className={cn(
                    "inline-flex min-h-11 items-center justify-center rounded-r-xl border px-2 py-2.5 transition-colors",
                    media.micEnabled
                      ? "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                      : "border-rose-200 bg-rose-50 text-[#F05232]"
                  )}
                >
                  <ChevronDown aria-hidden="true" className="h-4 w-4" />
                </button>
              )}

              {micMenuOpen && media.audioInputDevices.length > 0 && (
                <div
                  role="menu"
                  aria-label="Available microphones and headsets"
                  className="absolute left-0 top-full z-50 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
                >
                  <p className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Mic / Wired &amp; Wireless Headsets
                  </p>
                  <div className="mt-1 space-y-1">
                    {media.audioInputDevices.map((dev) => {
                      const active = dev.deviceId === media.selectedMicId;
                      return (
                        <button
                          key={dev.deviceId}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onSelectMicDevice(dev.deviceId);
                            setMicMenuOpen(false);
                          }}
                          className={cn(
                            "flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors",
                            active
                              ? "bg-indigo-50 text-[#4F46E5]"
                              : "text-slate-700 hover:bg-slate-100"
                          )}
                        >
                          {dev.kind === "builtin" ? (
                            <Mic className="h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <Headphones className="h-3.5 w-3.5 shrink-0" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate">{dev.label}</p>
                            <p className="text-[10px] font-normal opacity-75">
                              {dev.kind === "wireless"
                                ? "Bluetooth / Wireless"
                                : dev.kind === "wired"
                                  ? "Wired Headset"
                                  : "Device Microphone"}
                              {active
                                ? isRecording
                                  ? " · Active & Recording"
                                  : " · Active"
                                : ""}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              aria-pressed={media.camEnabled}
              aria-label={
                media.camEnabled ? "Turn camera off" : "Turn camera on"
              }
              title={media.camEnabled ? "Camera On" : "Camera Off"}
              onClick={onToggleCamera}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors",
                media.camEnabled
                  ? "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                  : "border-rose-200 bg-rose-50 text-[#F05232]"
              )}
            >
              {media.camEnabled ? (
                <Video aria-hidden="true" className="h-[18px] w-[18px] text-[#0EA5E9]" />
              ) : (
                <VideoOff aria-hidden="true" className="h-[18px] w-[18px]" />
              )}
              <span className="hidden md:inline">
                {media.camEnabled ? "Cam" : "Cam Off"}
              </span>
            </button>

            <button
              type="button"
              aria-pressed={media.screenEnabled}
              aria-label="Toggle screen sharing"
              title="Share Screen"
              onClick={onToggleScreenShare}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors",
                media.screenEnabled
                  ? "border-[#0EA5E9] bg-blue-50 text-[#0EA5E9]"
                  : "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
              )}
            >
              <MonitorUp aria-hidden="true" className="h-[18px] w-[18px]" />
              <span className="hidden md:inline">Share</span>
            </button>
          </div>

          {!isHost && (
            <>
              <button
                type="button"
                aria-pressed={isRecording}
                title={isRecording ? "Stop Recording" : "Record Session"}
                onClick={onToggleRecording}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold tabular-nums transition-colors",
                  isRecording
                    ? "border-rose-300 bg-rose-50 text-[#F05232] hover:bg-rose-100"
                    : "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                )}
              >
                {isRecording ? (
                  <Square
                    aria-hidden="true"
                    className="h-3.5 w-3.5 fill-[#F05232]"
                  />
                ) : (
                  <Circle
                    aria-hidden="true"
                    className="h-3.5 w-3.5 fill-[#F05232] text-[#F05232]"
                  />
                )}
                <span>
                  {isRecording
                    ? `Stop ${formatDurationSeconds(recordingSeconds)}`
                    : "Record"}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={roomState.handRaised}
                aria-label="Raise hand"
                title="Raise Hand"
                onClick={onToggleRaiseHand}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors",
                  roomState.handRaised
                    ? "border-amber-300 bg-amber-100 text-amber-950"
                    : "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                )}
              >
                <Hand aria-hidden="true" className="h-4 w-4" />
                <span className="hidden lg:inline">
                  {roomState.handRaised ? "Raised" : "Hand"}
                </span>
              </button>
            </>
          )}

          {isHost && (
            <button
              type="button"
              onClick={onOpenSecurity}
              aria-label="Open host controls"
              title="Host Controls"
              className="relative inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span className="hidden lg:inline">Host Controls</span>
              {roomState.studentWaiting && !roomState.studentAdmitted && (
                <span className="absolute -right-1 -top-1 flex h-2.5 w-2.5 rounded-full bg-amber-500 ring-2 ring-white" />
              )}
            </button>
          )}
        </div>

        {/* Right: Live REC Pill, Timer & Leave (Teacher top bar; Student sees Timer & Leave above cam card) */}
        {isHost && (
          <div className="flex items-center gap-1.5">
            {roomState.recordingByStudent && (
              <span className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-50 px-2 py-0.5 text-[10px] font-extrabold text-[#F05232]">
                <Circle className="h-2 w-2 fill-[#F05232] text-[#F05232] animate-pulse motion-reduce:animate-none" />
                Student REC
              </span>
            )}

            <LiveSessionTimer active={isLive} />

            <button
              type="button"
              onClick={onLeave}
              aria-label="Leave live classroom"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#F05232] px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
            >
              <PhoneOff className="h-4 w-4" />
              <span className="hidden sm:inline">Leave</span>
            </button>
          </div>
        )}
      </div>

      {/* Host Waiting Room Notification Strip */}
      {isHost && roomState.studentWaiting && !roomState.studentAdmitted && (
        <div className="mx-auto mt-2 flex max-w-[1480px] flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs">
          <span className="font-bold text-amber-950">
            Waiting Room: {roomState.studentName} is ready to join{" "}
            {room.roomCode}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onDeclineStudent}
              className="rounded-lg border border-rose-200 bg-white px-2.5 py-1 font-bold text-[#F05232] hover:bg-rose-50"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={onAdmitStudent}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 font-bold text-white hover:bg-emerald-700"
            >
              <UserCheck className="h-3.5 w-3.5" />
              Admit Student
            </button>
          </div>
        </div>
      )}

    </header>
  );
});
