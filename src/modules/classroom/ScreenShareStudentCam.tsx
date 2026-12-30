"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  GripHorizontal,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  PictureInPicture2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ScreenShareStudentCamProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  isHost: boolean;
  isPoppedOut: boolean;
  onTogglePopout: () => void;
  onToggleHostMute?: () => void;
  studentName: string;
  cardTitle?: string;
  micOn: boolean;
  mutedByHost: boolean;
  handRaised: boolean;
  children: React.ReactNode;
}

export function ScreenShareStudentCam({
  containerRef,
  isHost,
  isPoppedOut,
  onTogglePopout,
  onToggleHostMute,
  studentName,
  cardTitle,
  micOn,
  mutedByHost,
  handRaised,
  children,
}: ScreenShareStudentCamProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const startPointerRef = useRef({ x: 0, y: 0 });
  const startOffsetRef = useRef({ x: 0, y: 0 });

  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [minimized, setMinimized] = useState(false);

  // Clamp strictly inside the shared screen frame (relative to bottom-right corner)
  const clampToFrame = useCallback(
    (nextX: number, nextY: number) => {
      const box = containerRef.current;
      const card = cardRef.current;
      if (!box || !card) return { x: nextX, y: nextY };

      const boxRect = box.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const pad = 10;

      const minX = -(boxRect.width - cardRect.width - pad * 2);
      const maxX = 0;
      const minY = -(boxRect.height - cardRect.height - pad * 2);
      const maxY = 0;

      return {
        x: Math.min(maxX, Math.max(Math.min(0, minX), nextX)),
        y: Math.min(maxY, Math.max(Math.min(0, minY), nextY)),
      };
    },
    [containerRef]
  );

  useEffect(() => {
    const onResize = () => {
      setOffset((prev) => clampToFrame(prev.x, prev.y));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [clampToFrame]);

  useEffect(() => {
    setOffset((prev) => clampToFrame(prev.x, prev.y));
  }, [minimized, clampToFrame]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    setIsDragging(true);
    startPointerRef.current = { x: e.clientX, y: e.clientY };
    startOffsetRef.current = { ...offset };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - startPointerRef.current.x;
    const dy = e.clientY - startPointerRef.current.y;
    setOffset(
      clampToFrame(startOffsetRef.current.x + dx, startOffsetRef.current.y + dy)
    );
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
  };

  const firstName = studentName.split(" ")[0];
  const audioLive = micOn && !mutedByHost;

  return (
    <div
      ref={cardRef}
      style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
      className={cn(
        "absolute bottom-2.5 right-2.5 z-20 rounded-xl border bg-slate-900/95 text-white shadow-2xl",
        handRaised
          ? "border-amber-400 ring-2 ring-amber-400/70"
          : isDragging
            ? "border-[#4F46E5] ring-2 ring-[#4F46E5]/60"
            : "border-white/25",
        minimized ? "w-auto px-2.5 py-1.5" : "w-[196px] p-1.5 sm:w-[252px]"
      )}
    >
      {/* Drag Handle Header */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={() => setOffset({ x: 0, y: 0 })}
        title="Drag anywhere on shared screen (double-click to reset)"
        className={cn(
          "flex select-none items-center justify-between gap-1.5 px-0.5 touch-none",
          isDragging ? "cursor-grabbing" : "cursor-grab"
        )}
      >
        <div className="flex min-w-0 items-center gap-1">
          <GripHorizontal
            aria-hidden="true"
            className="h-3 w-3 shrink-0 text-slate-400"
          />
          <span
            className={cn(
              "h-1.5 w-1.5 shrink-0 rounded-full",
              audioLive ? "bg-emerald-400" : "bg-rose-400"
            )}
          />
          <span className="truncate text-[11px] font-bold text-slate-100">
            {cardTitle ?? `${firstName} Cam`}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {isHost && onToggleHostMute && !minimized && (
            <button
              type="button"
              title={mutedByHost ? "Unmute student mic" : "Mute student mic"}
              aria-label={mutedByHost ? "Unmute student mic" : "Mute student mic"}
              onClick={onToggleHostMute}
              className={cn(
                "inline-flex h-5 w-5 items-center justify-center rounded",
                mutedByHost
                  ? "bg-rose-600 text-white"
                  : "bg-slate-800 text-slate-200 hover:bg-slate-700"
              )}
            >
              {audioLive ? (
                <Mic className="h-2.5 w-2.5" />
              ) : (
                <MicOff className="h-2.5 w-2.5" />
              )}
            </button>
          )}

          <button
            type="button"
            title="Float camera over external apps & tabs"
            aria-label="Pop out camera over external screens"
            onClick={onTogglePopout}
            className={cn(
              "inline-flex h-5 w-5 items-center justify-center rounded transition-colors",
              isPoppedOut
                ? "bg-emerald-600 text-white"
                : "bg-slate-800 text-slate-200 hover:bg-slate-700"
            )}
          >
            <PictureInPicture2 className="h-2.5 w-2.5" />
          </button>

          <button
            type="button"
            title={minimized ? "Expand Student Cam" : "Minimize Student Cam"}
            aria-label={minimized ? "Expand Student Cam" : "Minimize Student Cam"}
            onClick={() => setMinimized((prev) => !prev)}
            className="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-800 text-slate-200 hover:bg-slate-700"
          >
            {minimized ? (
              <Maximize2 className="h-2.5 w-2.5" />
            ) : (
              <Minimize2 className="h-2.5 w-2.5" />
            )}
          </button>
        </div>
      </div>

      {!minimized && <div className="mt-1">{children}</div>}
    </div>
  );
}
