"use client";

import React from "react";
import {
  Maximize2,
  Minimize2,
  MonitorUp,
  Pause,
  PenTool,
  PictureInPicture2,
  Play,
} from "lucide-react";
import { LiveRoomState } from "@/modules/classroom/classroom-signaling";
import {
  EnvironmentMediaState,
  ScreenContentHint,
} from "@/modules/classroom/useMediaPreview";
import { ScreenShareStudentCam } from "@/modules/classroom/ScreenShareStudentCam";
import {
  ScreenShareVideo,
  VideoTile,
} from "@/modules/classroom/ClassroomVideoTiles";
import { cn } from "@/lib/utils";

interface ScreenShareSwitcherProps {
  roomState: LiveRoomState;
  media: EnvironmentMediaState;
  stageFocus: "screen" | "whiteboard";
  isHost: boolean;
  isScreenFullscreen: boolean;
  isPoppedOut: boolean;
  onSelectFocus: (focus: "screen" | "whiteboard") => void;
  onToggleQuality: (mode: ScreenContentHint) => void;
  onTogglePause: () => void;
  onToggleFullscreen: () => void;
  onTogglePopout: () => void;
  onStopShare: () => void;
}

export const ScreenShareSwitcher = React.memo(function ScreenShareSwitcher({
  roomState,
  media,
  stageFocus,
  isHost,
  isScreenFullscreen,
  isPoppedOut,
  onSelectFocus,
  onToggleQuality,
  onTogglePause,
  onToggleFullscreen,
  onTogglePopout,
  onStopShare,
}: ScreenShareSwitcherProps) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-2xl border border-blue-200 bg-slate-900 px-3 py-2 text-xs text-white shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="tablist"
          aria-label="Active stage view"
          className="inline-flex rounded-xl bg-slate-800 p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={stageFocus === "screen"}
            onClick={() => onSelectFocus("screen")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors",
              stageFocus === "screen"
                ? "bg-[#0EA5E9] text-white"
                : "text-slate-300 hover:text-white"
            )}
          >
            <MonitorUp className="h-3.5 w-3.5" />
            Shared Screen
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={stageFocus === "whiteboard"}
            onClick={() => onSelectFocus("whiteboard")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors",
              stageFocus === "whiteboard"
                ? "bg-[#4F46E5] text-white"
                : "text-slate-300 hover:text-white"
            )}
          >
            <PenTool className="h-3.5 w-3.5" />
            Whiteboard
          </button>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 font-semibold text-slate-200">
          {media.screenPaused ? "Paused · " : "Presenting · "}
          {roomState.screenSharingBy === "tutor"
            ? roomState.tutorName
            : roomState.studentName}
        </span>

        {media.screenStats && (
          <span className="hidden xl:inline-flex items-center rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-bold text-blue-200 tabular-nums">
            {media.screenStats.width && media.screenStats.height
              ? `${media.screenStats.width}×${media.screenStats.height}`
              : media.screenStats.surfaceLabel}
            {media.screenStats.frameRate
              ? ` · ${media.screenStats.frameRate}fps`
              : ""}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {media.screenEnabled && (
          <>
            <button
              type="button"
              title="Optimize capture for text/slides vs smooth video"
              onClick={() =>
                onToggleQuality(
                  media.screenContentHint === "detail" ? "motion" : "detail"
                )
              }
              className="inline-flex items-center rounded-lg border border-white/15 bg-slate-800 px-2 py-1 text-[10px] font-bold text-slate-100 hover:bg-slate-700"
            >
              {media.screenContentHint === "detail"
                ? "Sharp Text"
                : "Smooth Video"}
            </button>

            <button
              type="button"
              onClick={onTogglePause}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold",
                media.screenPaused
                  ? "bg-amber-400 text-slate-950 hover:bg-amber-300"
                  : "bg-slate-800 text-slate-100 hover:bg-slate-700"
              )}
            >
              {media.screenPaused ? (
                <Play className="h-3 w-3" />
              ) : (
                <Pause className="h-3 w-3" />
              )}
              {media.screenPaused ? "Resume" : "Pause"}
            </button>
          </>
        )}

        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={
            isScreenFullscreen
              ? "Exit fullscreen screen share"
              : "Fullscreen screen share"
          }
          title={isScreenFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-bold text-slate-100 hover:bg-slate-700"
        >
          {isScreenFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
        </button>

        <button
          type="button"
          onClick={onTogglePopout}
          className={cn(
            "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold text-white",
            isPoppedOut
              ? "bg-emerald-600 hover:bg-emerald-700"
              : "bg-[#0EA5E9] hover:bg-blue-700"
          )}
        >
          <PictureInPicture2 className="h-3.5 w-3.5" />
          <span className="hidden md:inline">
            {isPoppedOut
              ? isHost
                ? "Student Floating"
                : "Teacher Floating"
              : isHost
                ? "Float Student Cam"
                : "Float Teacher Cam"}
          </span>
        </button>

        {media.screenEnabled && (
          <button
            type="button"
            onClick={onStopShare}
            className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold hover:bg-rose-700"
          >
            Stop
          </button>
        )}
      </div>
    </div>
  );
});

interface ScreenShareStageProps {
  sharedScreenBoxRef: React.RefObject<HTMLDivElement | null>;
  screenStream: MediaStream | null;
  screenPaused: boolean;
  roomState: LiveRoomState;
  isHost: boolean;
  isPoppedOut: boolean;
  studentInitials: string;
  tutorInitials: string;
  onTogglePopout: () => void;
  onToggleHostMute?: () => void;
}

export const ScreenShareStage = React.memo(function ScreenShareStage({
  sharedScreenBoxRef,
  screenStream,
  screenPaused,
  roomState,
  isHost,
  isPoppedOut,
  studentInitials,
  tutorInitials,
  onTogglePopout,
  onToggleHostMute,
}: ScreenShareStageProps) {
  return (
    <div
      ref={sharedScreenBoxRef}
      className="relative flex min-h-[300px] flex-1 items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-black shadow-md lg:min-h-0"
    >
      {screenStream ? (
        <ScreenShareVideo stream={screenStream} />
      ) : (
        <div className="px-4 py-10 text-center text-xs text-slate-300">
          <MonitorUp className="mx-auto mb-2 h-10 w-10 text-blue-400" />
          <p className="text-sm font-bold text-white">
            {roomState.screenSharingBy === "student"
              ? `${roomState.studentName} is sharing their screen`
              : "Screen share active in presenter window"}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Drag the small cam card anywhere on this screen to keep coordination
            effortless.
          </p>
        </div>
      )}

      {screenPaused && (
        <div className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-950 shadow-lg">
          <Pause className="h-3.5 w-3.5" />
          Share Paused (Students see frozen frame)
        </div>
      )}

      <ScreenShareStudentCam
        containerRef={sharedScreenBoxRef}
        isHost={isHost}
        isPoppedOut={isPoppedOut}
        onTogglePopout={onTogglePopout}
        onToggleHostMute={onToggleHostMute}
        studentName={isHost ? roomState.studentName : roomState.tutorName}
        cardTitle={
          isHost
            ? `${roomState.studentName.split(" ")[0]} · Student`
            : `${roomState.tutorName.split(" ").slice(-1)[0]} · Teacher`
        }
        micOn={isHost ? roomState.studentMicOn : roomState.tutorMicOn}
        mutedByHost={isHost ? roomState.studentMicMutedByHost : false}
        handRaised={isHost ? roomState.handRaised : false}
      >
        {isHost ? (
          <VideoTile
            compact
            className="aspect-video min-h-[76px] w-full"
            stream={null}
            name={roomState.studentName}
            roleLabel="Verified Student"
            initials={studentInitials}
            micOn={roomState.studentMicOn}
            camOn={roomState.studentCamOn}
            present={roomState.studentPresent}
            handRaised={roomState.handRaised}
            mutedByHost={roomState.studentMicMutedByHost}
            isSelf={false}
          />
        ) : (
          <VideoTile
            compact
            className="aspect-video min-h-[76px] w-full"
            stream={null}
            name={roomState.tutorName}
            roleLabel="Host Tutor"
            initials={tutorInitials}
            micOn={roomState.tutorMicOn}
            camOn={roomState.tutorCamOn}
            present={roomState.tutorPresent}
            isSelf={false}
          />
        )}
      </ScreenShareStudentCam>
    </div>
  );
});
