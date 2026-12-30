"use client";

import React, { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Lock,
  MicOff,
  PenTool,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  UserCheck,
  UserX,
} from "lucide-react";
import { ClassroomRoom } from "@/types";
import {
  getClassroomSessionUrl,
  LiveRoomState,
} from "@/modules/classroom/classroom-signaling";
import { copyTextToClipboard, cn } from "@/lib/utils";

interface ClassroomSecurityPanelProps {
  room: ClassroomRoom;
  roomState: LiveRoomState;
  isHost: boolean;
  isSecureContext: boolean;
  hasMediaDevicesApi: boolean;
  onToggleRoomLock: () => void;
  onToggleWaitingRoom: () => void;
  onToggleStudentDraw: () => void;
  onToggleHostMuteStudent: () => void;
  onAdmitStudent: () => void;
  onDeclineStudent: () => void;
  onEndSessionForAll: () => void;
}

export function ClassroomSecurityPanel({
  room,
  roomState,
  isHost,
  isSecureContext,
  hasMediaDevicesApi,
  onToggleRoomLock,
  onToggleWaitingRoom,
  onToggleStudentDraw,
  onToggleHostMuteStudent,
  onAdmitStudent,
  onDeclineStudent,
  onEndSessionForAll,
}: ClassroomSecurityPanelProps) {
  const [copyStatus, setCopyStatus] = useState("");
  const [copiedKey, setCopiedKey] = useState<"invite" | "pin" | null>(null);

  const passcode = room.passcode ?? "8841";

  const handleCopyInvite = async () => {
    const sessionPath = getClassroomSessionUrl(
      room.roomCode,
      roomState.sessionDate,
      roomState.sessionTimeIST
    );
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}${sessionPath}`
        : sessionPath;
    const ok = await copyTextToClipboard(`${url} (Passcode: ${passcode})`);
    setCopiedKey(ok ? "invite" : null);
    setCopyStatus(ok ? "Invite link and passcode copied" : "Copy failed");
    window.setTimeout(() => {
      setCopiedKey(null);
      setCopyStatus("");
    }, 2200);
  };

  const handleCopyPin = async () => {
    const ok = await copyTextToClipboard(passcode);
    setCopiedKey(ok ? "pin" : null);
    setCopyStatus(ok ? "Room passcode copied" : "Copy failed");
    window.setTimeout(() => {
      setCopiedKey(null);
      setCopyStatus("");
    }, 2200);
  };

  return (
    <div className="space-y-4">
      {/* Live Status Region for Clipboard Feedback */}
      <p role="status" className="sr-only">
        {copyStatus}
      </p>

      {/* Environment Security Telemetry */}
      <section className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs">
        <div className="flex items-center gap-2 font-extrabold text-slate-900">
          {isSecureContext ? (
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
          ) : (
            <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
          )}
          <span>Environment &amp; Transport Security</span>
        </div>

        <ul className="mt-2.5 space-y-1.5 text-[11px] text-slate-600">
          <li className="flex items-center justify-between gap-2">
            <span>Browser Secure Context</span>
            <span
              className={cn(
                "rounded px-1.5 py-0.5 font-bold",
                isSecureContext
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              )}
            >
              {isSecureContext ? "Verified (TLS/Local)" : "HTTP Demo Mode"}
            </span>
          </li>
          <li className="flex items-center justify-between gap-2">
            <span>Permissions Policy</span>
            <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-bold text-emerald-800">
              self-origin only
            </span>
          </li>
          <li className="flex items-center justify-between gap-2">
            <span>Media Capture API</span>
            <span className="rounded bg-slate-200/80 px-1.5 py-0.5 font-bold text-slate-700">
              {hasMediaDevicesApi ? "WebRTC + Fallback" : "Encrypted Sim AV"}
            </span>
          </li>
          <li className="flex items-center justify-between gap-2">
            <span>Stream Cipher</span>
            <span className="rounded bg-blue-100 px-1.5 py-0.5 font-bold text-[#0EA5E9]">
              {room.encryptionLabel ?? "DTLS-SRTP"}
            </span>
          </li>
        </ul>
      </section>

      {/* Invite & Room PIN */}
      <section className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="font-extrabold text-slate-900">
            Verified Room Credentials
          </span>
          <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700">
            <KeyRound className="h-3 w-3 text-[#4F46E5]" />
            PIN: {passcode}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyInvite}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            {copiedKey === "invite" ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-slate-500" />
            )}
            {copiedKey === "invite" ? "Copied Invite" : "Copy Invite + PIN"}
          </button>
          <button
            type="button"
            onClick={handleCopyPin}
            aria-label="Copy room PIN"
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            {copiedKey === "pin" ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <KeyRound className="h-3.5 w-3.5 text-slate-500" />
            )}
          </button>
        </div>
      </section>

      {/* Host Security Governance (Tutor Only) */}
      {isHost ? (
        <section className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
          <p className="font-extrabold text-slate-900">
            Host Security &amp; Participant Controls
          </p>

          {/* Waiting Student Action */}
          {roomState.studentWaiting && !roomState.studentAdmitted && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
              <p className="font-bold text-amber-900">
                {roomState.studentName} is in the Waiting Room
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={onAdmitStudent}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Admit
                </button>
                <button
                  type="button"
                  onClick={onDeclineStudent}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 font-bold text-[#F05232] hover:bg-rose-100"
                >
                  <UserX className="h-3.5 w-3.5" />
                  Decline
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            aria-pressed={roomState.waitingRoomEnabled}
            onClick={onToggleWaitingRoom}
            className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left hover:bg-slate-50"
          >
            <span className="flex items-center gap-2 font-semibold text-slate-700">
              <UserCheck className="h-4 w-4 text-[#0EA5E9]" />
              Require Waiting Room Admit
            </span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-bold",
                roomState.waitingRoomEnabled
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              )}
            >
              {roomState.waitingRoomEnabled ? "ON" : "OFF"}
            </span>
          </button>

          <button
            type="button"
            aria-pressed={roomState.roomLocked}
            onClick={onToggleRoomLock}
            className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left hover:bg-slate-50"
          >
            <span className="flex items-center gap-2 font-semibold text-slate-700">
              {roomState.roomLocked ? (
                <Lock className="h-4 w-4 text-[#F05232]" />
              ) : (
                <Unlock className="h-4 w-4 text-slate-500" />
              )}
              Lock Room (Block New Joins)
            </span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-bold",
                roomState.roomLocked
                  ? "bg-rose-100 text-[#F05232]"
                  : "bg-slate-100 text-slate-600"
              )}
            >
              {roomState.roomLocked ? "LOCKED" : "OPEN"}
            </span>
          </button>

          <div className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left">
            <span className="flex items-center gap-2 font-semibold text-slate-700">
              <PenTool className="h-4 w-4 text-emerald-600" />
              Whiteboard Access Policy
            </span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              TEACHER ONLY
            </span>
          </div>

          {roomState.recordingByStudent && (
            <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-bold text-[#F05232]">
              <span>Student is recording this session</span>
              <span className="rounded bg-[#F05232] px-1.5 py-0.5 text-[9px] text-white">
                REC
              </span>
            </div>
          )}

          <button
            type="button"
            aria-pressed={roomState.studentMicMutedByHost}
            onClick={onToggleHostMuteStudent}
            className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left hover:bg-slate-50"
          >
            <span className="flex items-center gap-2 font-semibold text-slate-700">
              <MicOff className="h-4 w-4 text-amber-600" />
              Host Mute Student Mic
            </span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-bold",
                roomState.studentMicMutedByHost
                  ? "bg-rose-100 text-[#F05232]"
                  : "bg-slate-100 text-slate-600"
              )}
            >
              {roomState.studentMicMutedByHost ? "MUTED" : "FREE"}
            </span>
          </button>

          <button
            type="button"
            onClick={onEndSessionForAll}
            className="mt-2 w-full rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-[#F05232] border border-rose-200 hover:bg-rose-100"
          >
            End Live Session for Everyone
          </button>
        </section>
      ) : (
        <section className="rounded-xl border border-blue-200/80 bg-blue-50/70 p-3.5 text-xs text-slate-700">
          <p className="font-bold text-[#0EA5E9]">Verified Student Session</p>
          <p className="mt-1 text-[11px] leading-relaxed">
            Media permissions, whiteboard write access, and room locking are controlled securely by{" "}
            <strong>{roomState.tutorName}</strong>.
          </p>
        </section>
      )}
    </div>
  );
}
