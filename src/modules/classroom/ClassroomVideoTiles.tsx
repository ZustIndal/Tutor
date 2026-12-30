"use client";

import React, { useEffect, useRef, useState } from "react";
import { Hand, Mic, MicOff } from "lucide-react";
import { cn } from "@/lib/utils";

export const ScreenShareVideo = React.memo(function ScreenShareVideo({
  stream,
}: {
  stream: MediaStream;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (el.srcObject !== stream) {
      el.srcObject = stream;
    }
  }, [stream]);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      className="h-full w-full rounded-xl bg-black object-contain"
    />
  );
});

export const LiveSessionTimer = React.memo(function LiveSessionTimer({
  active,
}: {
  active: boolean;
}) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!active) {
      setSeconds(0);
      return;
    }
    const id = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [active]);

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white tabular-nums">
      <span className="h-2 w-2 rounded-full bg-[#4F46E5]" />
      {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
    </span>
  );
});

export const VideoTile = React.memo(function VideoTile({
  stream,
  name,
  roleLabel,
  initials,
  micOn,
  camOn,
  present,
  handRaised,
  mutedByHost,
  isSelf,
  compact = false,
  className,
}: {
  stream: MediaStream | null;
  name: string;
  roleLabel: string;
  initials: string;
  micOn: boolean;
  camOn: boolean;
  present: boolean;
  handRaised?: boolean;
  mutedByHost?: boolean;
  isSelf?: boolean;
  compact?: boolean;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const target = stream && camOn ? stream : null;
    if (el.srcObject !== target) {
      el.srcObject = target;
    }
  }, [stream, camOn]);

  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden border border-slate-700/70 bg-slate-900 text-white shadow-sm",
        compact
          ? "min-h-[64px] rounded-xl aspect-video"
          : "min-h-[120px] rounded-2xl aspect-video",
        className
      )}
    >
      {stream && camOn ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isSelf}
          className={cn("h-full w-full object-cover", isSelf && "-scale-x-100")}
        />
      ) : (
        <div className="flex flex-col items-center justify-center px-2 text-center">
          <div
            className={cn(
              "flex items-center justify-center font-extrabold text-white shadow-md",
              compact
                ? "h-9 w-9 rounded-xl text-xs"
                : "h-12 w-12 rounded-2xl text-sm",
              roleLabel === "Host Tutor"
                ? "bg-gradient-to-br from-[#4F46E5] to-[#F05232]"
                : "bg-gradient-to-br from-[#0EA5E9] to-indigo-600",
              !present && "opacity-50"
            )}
          >
            {initials}
          </div>
          {!compact && (
            <p className="mt-2 text-xs font-bold text-slate-100">
              {present
                ? camOn
                  ? "Encrypted Video Feed"
                  : "Camera Paused"
                : "Awaiting Participant"}
            </p>
          )}
        </div>
      )}

      {!compact && (
        <div className="absolute left-2.5 top-2.5 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-slate-950/75 px-2 py-0.5 text-[10px] font-bold text-slate-100">
            {roleLabel} {isSelf ? "(You)" : ""}
          </span>
          {handRaised && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
              <Hand className="h-3 w-3" />
              Hand Raised
            </span>
          )}
        </div>
      )}

      {compact && handRaised && (
        <span
          className="absolute left-1.5 top-1.5 inline-flex items-center rounded-full bg-amber-400 p-1 text-slate-950"
          title="Hand raised"
        >
          <Hand className="h-2.5 w-2.5" />
        </span>
      )}

      <div
        className={cn(
          "absolute flex items-center justify-between gap-1",
          compact
            ? "bottom-1.5 left-1.5 right-1.5"
            : "bottom-2 left-2.5 right-2.5 gap-2"
        )}
      >
        <span
          className={cn(
            "truncate rounded-md bg-slate-950/75 font-semibold text-white",
            compact
              ? "px-2 py-0.5 text-[11px]"
              : "rounded-lg px-2.5 py-0.5 text-xs"
          )}
        >
          {compact
            ? (() => {
                const parts = name.trim().split(/\s+/);
                if (parts.length > 1 && /^(dr|prof|mr|mrs|ms)\.?$/i.test(parts[0])) {
                  return `${parts[0]} ${parts[1]}`;
                }
                return parts[0];
              })()
            : name}
        </span>

        <span
          className={cn(
            "inline-flex items-center gap-1 font-bold",
            compact
              ? "rounded-md p-1.5 text-[10px]"
              : "rounded-lg px-2 py-0.5 text-[10px]",
            micOn && !mutedByHost
              ? "bg-emerald-500/90 text-white"
              : "bg-rose-600/90 text-white"
          )}
        >
          {micOn && !mutedByHost ? (
            <Mic className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />
          ) : (
            <MicOff className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />
          )}
          {!compact &&
            (mutedByHost ? "Host Muted" : micOn ? "Live Audio" : "Muted")}
        </span>
      </div>
    </div>
  );
});
