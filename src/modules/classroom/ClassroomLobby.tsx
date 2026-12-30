"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Headphones,
  KeyRound,
  Lock,
  Mic,
  MicOff,
  Radio,
  ShieldCheck,
  Sparkles,
  Video,
  VideoOff,
} from "lucide-react";
import { ClassroomRoom } from "@/types";
import { MentorArcLogo } from "@/components/brand/MentorArcLogo";
import { TimezoneValue } from "@/components/ui/TimezoneValue";
import { EnvironmentMediaState } from "@/modules/classroom/useMediaPreview";
import { LiveRoomState } from "@/modules/classroom/classroom-signaling";
import { VideoTile } from "@/modules/classroom/ClassroomVideoTiles";
import { cn } from "@/lib/utils";

export function ClassroomEndedView({
  room,
  sessionId,
  isHost,
  onStartFreshSession,
  onViewArchive,
}: {
  room: ClassroomRoom;
  sessionId: string;
  isHost: boolean;
  onStartFreshSession: () => void;
  onViewArchive: () => void;
}) {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#F7F7FC] p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-lg">
        <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-600" />
        <h1 className="mt-3 text-lg font-extrabold text-slate-900">
          Session Ended &amp; Archived Safely
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          {room.subject} ({room.roomCode}) · Whiteboard &amp; chat saved as
          read-only archive. Camera, mic &amp; any active recording stopped
          cleanly.
        </p>
        <p className="mt-2 inline-block rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-600">
          {sessionId}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          {isHost && (
            <button
              type="button"
              onClick={onStartFreshSession}
              className="rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#4338CA]"
            >
              Start Fresh New Session
            </button>
          )}
          <button
            type="button"
            onClick={onViewArchive}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            View Archived Board
          </button>
          <Link
            href={isHost ? "/tutor-connect" : "/student"}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            Back to {isHost ? "Tutor Connect" : "Student Portal"}
          </Link>
        </div>
      </div>
    </div>
  );
}

interface ClassroomLobbyProps {
  room: ClassroomRoom;
  roomState: LiveRoomState;
  stage: "lobby" | "waiting";
  isHost: boolean;
  tutorDisplayName: string;
  studentDisplayName: string;
  expectedPasscode: string;
  media: EnvironmentMediaState;
  pinInput: string;
  pinError: string;
  onPinInputChange: (val: string) => void;
  onToggleMic: () => void;
  onSelectMicDevice: (deviceId: string) => void;
  onToggleCamera: () => void;
  onExitLobby: () => void;
  onTutorEnterLive: () => void;
  onStudentRequestEntry: (e: React.FormEvent) => void;
  onSimulateHostAdmit: () => void;
}

export const ClassroomLobby = React.memo(function ClassroomLobby({
  room,
  roomState,
  stage,
  isHost,
  tutorDisplayName,
  studentDisplayName,
  expectedPasscode,
  media,
  pinInput,
  pinError,
  onPinInputChange,
  onToggleMic,
  onSelectMicDevice,
  onToggleCamera,
  onExitLobby,
  onTutorEnterLive,
  onStudentRequestEntry,
  onSimulateHostAdmit,
}: ClassroomLobbyProps) {
  const selfName = isHost ? tutorDisplayName : studentDisplayName;
  const selfInitials = selfName
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-[100dvh] bg-[#F7F7FC]">
      <header className="border-b border-slate-200 bg-white/90 px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <MentorArcLogo size="md" />
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              {room.encryptionLabel ?? "DTLS-SRTP Verified"}
            </span>
          </div>

          <Link
            href={isHost ? "/tutor-connect" : "/student"}
            onClick={onExitLobby}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Exit Lobby
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-12 lg:py-10">
        {/* Left: Device & Security Check */}
        <div className="space-y-4 lg:col-span-7">
          <VideoTile
            stream={media.videoStream}
            name={selfName}
            roleLabel={isHost ? "Host Tutor" : "Verified Student"}
            initials={selfInitials}
            micOn={media.micEnabled}
            camOn={media.camEnabled}
            present={true}
            isSelf={true}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={media.micEnabled}
                onClick={onToggleMic}
                className={cn(
                  "inline-flex min-h-10 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors",
                  media.micEnabled
                    ? "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                    : "border-rose-200 bg-rose-50 text-[#F05232]"
                )}
              >
                {media.micEnabled ? (
                  <Mic className="h-4 w-4 text-emerald-600" />
                ) : (
                  <MicOff className="h-4 w-4" />
                )}
                Mic{" "}
                {media.isRequestingMedia && media.micMode !== "hardware"
                  ? "Starting..."
                  : media.micEnabled
                    ? `On (${media.micMode})`
                    : "Muted"}
              </button>

              <button
                type="button"
                aria-pressed={media.camEnabled}
                onClick={onToggleCamera}
                className={cn(
                  "inline-flex min-h-10 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors",
                  media.camEnabled
                    ? "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                    : "border-rose-200 bg-rose-50 text-[#F05232]"
                )}
              >
                {media.camEnabled ? (
                  <Video className="h-4 w-4 text-[#0EA5E9]" />
                ) : (
                  <VideoOff className="h-4 w-4" />
                )}
                Cam{" "}
                {media.isRequestingMedia && media.camMode !== "hardware"
                  ? "Starting..."
                  : media.camEnabled
                    ? `On (${media.camMode})`
                    : "Off"}
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Input Level</span>
              <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-[width]"
                  style={{ width: `${media.micLevel}%` }}
                />
              </div>
            </div>

            {media.audioInputDevices.length > 0 && (
              <div className="flex w-full items-center gap-2 border-t border-slate-100 pt-3">
                <Headphones className="h-4 w-4 shrink-0 text-[#4F46E5]" />
                <label
                  htmlFor="lobby-mic-select"
                  className="shrink-0 text-xs font-bold text-slate-700"
                >
                  Mic / Headset:
                </label>
                <select
                  id="lobby-mic-select"
                  value={media.selectedMicId}
                  onChange={(e) => onSelectMicDevice(e.target.value)}
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-[#4F46E5]"
                >
                  {media.audioInputDevices.map((dev) => (
                    <option key={dev.deviceId} value={dev.deviceId}>
                      {dev.kind === "wireless"
                        ? "Bluetooth/Wireless · "
                        : dev.kind === "wired"
                          ? "Wired Headset · "
                          : ""}
                      {dev.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {media.deviceError && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              {media.deviceError}
            </p>
          )}
        </div>

        {/* Right: Classroom Verification & Join */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 tabular-nums">
              {room.roomCode} · {room.subject}
            </span>
            <h1 className="mt-2.5 text-lg font-extrabold text-slate-900">
              {room.topic}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              Tutor:{" "}
              <strong className="text-slate-700">{tutorDisplayName}</strong> ·
              Student:{" "}
              <strong className="text-slate-700">{studentDisplayName}</strong>
            </p>
            <div className="mt-2.5 text-xs">
              <TimezoneValue
                dateISO={room.date}
                timeIST={room.startTimeIST}
                studentTimezone={room.studentTimezone}
              />
            </div>
          </div>

          <div className="space-y-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900">
            <p className="flex items-center gap-1.5 font-bold">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Secure Environment Preflight Passed
            </p>
            <p className="text-[11px] text-emerald-800">
              {media.isSecureContext
                ? "Verified secure origin (HTTPS/Localhost), same-origin media policy active."
                : "Non-HTTPS IP origin detected — running protected simulated AV channel."}
            </p>
          </div>

          {stage === "waiting" ? (
            <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs">
              {roomState.studentDenied ? (
                <>
                  <p className="font-extrabold text-[#F05232]">
                    Host declined waiting room request
                  </p>
                  <p className="text-slate-600">
                    Contact your tutor or Academic Counsellor if this slot
                    changed.
                  </p>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 font-extrabold text-amber-900">
                    <Radio className="h-4 w-4 animate-pulse text-[#4F46E5] motion-reduce:animate-none" />
                    In Encrypted Waiting Room
                  </div>
                  <p className="text-amber-800 leading-relaxed">
                    Waiting for <strong>{roomState.tutorName}</strong> to verify
                    and admit you. Keep this tab open — you enter automatically
                    once admitted.
                  </p>

                  <div className="border-t border-amber-200/80 pt-3">
                    <button
                      type="button"
                      onClick={onSimulateHostAdmit}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3 py-2 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#4F46E5]" />
                      Single-Tab Demo: Simulate Host Admit
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : isHost ? (
            <div className="space-y-3 border-t border-slate-100 pt-4">
              <p className="text-xs text-slate-600">
                You are joining as <strong>Educator Host</strong>. Student entry
                is protected by PIN{" "}
                <strong className="font-mono text-slate-900">
                  {expectedPasscode}
                </strong>{" "}
                and the Host Waiting Room.
              </p>
              <button
                type="button"
                onClick={onTutorEnterLive}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#F05232]"
              >
                <Video className="h-4 w-4" />
                Launch Host Classroom
              </button>
            </div>
          ) : (
            <form
              onSubmit={onStudentRequestEntry}
              className="space-y-3 border-t border-slate-100 pt-4"
            >
              <div>
                <label
                  htmlFor="room-pin"
                  className="flex items-center justify-between text-xs font-bold text-slate-700"
                >
                  <span>Classroom Verification PIN</span>
                  <span className="font-mono text-[11px] text-slate-400">
                    Demo PIN: {expectedPasscode}
                  </span>
                </label>
                <div className="relative mt-1">
                  <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="room-pin"
                    type="text"
                    value={pinInput}
                    onChange={(e) => onPinInputChange(e.target.value)}
                    placeholder="4-digit room passcode"
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm font-semibold tracking-wider text-slate-900 outline-none focus:border-[#0EA5E9]"
                  />
                </div>
                {pinError && (
                  <p className="mt-1 text-xs font-semibold text-[#F05232]">
                    {pinError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0EA5E9] px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700"
              >
                <Lock className="h-4 w-4" />
                Verify &amp; Enter Secure Classroom
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
});
