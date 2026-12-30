"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, GripHorizontal, Maximize2, Minimize2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface FloatingCameraCardProps {
  title: string;
  subtitle?: string;
  showScrollToTop?: boolean;
  minimized: boolean;
  onToggleMinimize: () => void;
  extraHeaderAction?: React.ReactNode;
  children: React.ReactNode;
}

export function FloatingCameraCard({
  title,
  subtitle,
  showScrollToTop = false,
  minimized,
  onToggleMinimize,
  extraHeaderAction,
  children,
}: FloatingCameraCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const draggingRef = useRef(false);
  const startPointerRef = useRef({ x: 0, y: 0 });
  const startOffsetRef = useRef({ x: 0, y: 0 });

  // Offset relative to bottom-right anchor (negative x = left, negative y = up)
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const clampOffset = useCallback((nextX: number, nextY: number) => {
    const el = cardRef.current;
    if (!el || typeof window === "undefined") return { x: nextX, y: nextY };
    const rect = el.getBoundingClientRect();
    const margin = 12;
    const minX = -(window.innerWidth - rect.width - margin * 2);
    const maxX = 0;
    const minY = -(window.innerHeight - rect.height - margin * 2);
    const maxY = 0;
    return {
      x: Math.min(maxX, Math.max(minX, nextX)),
      y: Math.min(maxY, Math.max(minY, nextY)),
    };
  }, []);

  useEffect(() => {
    const onResize = () => {
      setOffset((prev) => clampOffset(prev.x, prev.y));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [clampOffset]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Do not initiate drag when clicking buttons inside the header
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
      clampOffset(startOffsetRef.current.x + dx, startOffsetRef.current.y + dy)
    );
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
  };

  return (
    <aside
      ref={cardRef}
      aria-label={`${title} floating camera`}
      style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
      className={cn(
        "fixed bottom-4 right-3 z-50 rounded-2xl border border-slate-700/90 bg-slate-900/95 text-white shadow-2xl sm:bottom-6 sm:right-6",
        isDragging ? "ring-2 ring-[#4F46E5]/70" : "",
        minimized ? "w-auto px-3 py-2" : "w-[228px] p-2.5 sm:w-[272px]"
      )}
    >
      {/* Drag Handle Header */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={() => setOffset({ x: 0, y: 0 })}
        title="Drag to move floating camera (double-click to reset position)"
        className={cn(
          "flex select-none items-center justify-between gap-2 touch-none",
          isDragging ? "cursor-grabbing" : "cursor-grab"
        )}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <GripHorizontal
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 text-slate-400"
          />
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
          <span className="truncate text-[11px] font-bold text-slate-100">
            {title}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {extraHeaderAction}
          {showScrollToTop && (
            <button
              type="button"
              title="Back to top"
              aria-label="Scroll back to top video tiles"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            title={minimized ? "Expand floating camera" : "Minimize floating camera"}
            aria-label={minimized ? "Expand floating camera" : "Minimize floating camera"}
            onClick={onToggleMinimize}
            className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700"
          >
            {minimized ? (
              <Maximize2 className="h-3.5 w-3.5" />
            ) : (
              <Minimize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {!minimized && subtitle && (
        <p className="mt-1 truncate text-[10px] text-slate-400">{subtitle}</p>
      )}

      {!minimized && <div className="mt-2">{children}</div>}
    </aside>
  );
}
