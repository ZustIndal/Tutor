"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  ChevronDown,
  Download,
  Eraser,
  Highlighter,
  Layers,
  Lock,
  Minus,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  PenTool,
  Plus,
  RotateCcw,
  RotateCw,
  Trash2,
} from "lucide-react";
import {
  WhiteboardPage,
  WhiteboardStroke,
} from "@/modules/classroom/classroom-signaling";
import { cn } from "@/lib/utils";

interface ClassroomWhiteboardProps {
  pages: WhiteboardPage[];
  strokes: WhiteboardStroke[];
  pageIndex: number;
  pageCount: number;
  tutorActivePageIndex?: number;
  canDraw: boolean;
  authorRole: "tutor" | "student";
  onAddStroke: (stroke: WhiteboardStroke) => void;
  onUndoLastStroke: () => void;
  onRedoStroke?: () => void;
  canRedo?: boolean;
  onClearBoard: () => void;
  onPrevPage: () => void;
  onNextPage: () => void;
  onSelectPage: (index: number) => void;
  onAddPage?: () => void;
  onDeletePage?: () => void;
  deletedPagesCount?: number;
  lastDeletedPageLabel?: string | null;
  onRestoreDeletedPage?: () => void;
  onDismissRestoreBanner?: () => void;
  onFollowTutorPage?: () => void;
  canvasHeightClass?: string;
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
}

const PageThumbnail = React.memo(function PageThumbnail({
  strokes,
}: {
  strokes: WhiteboardStroke[];
}) {
  const thumbRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = thumbRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);

    // Subtle thumbnail dot grid
    ctx.fillStyle = "#E2E8F0";
    for (let x = 12; x < w; x += 12) {
      for (let y = 12; y < h; y += 12) {
        ctx.fillRect(x, y, 1, 1);
      }
    }

    strokes.forEach((stroke) => {
      if (stroke.points.length === 0) return;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (stroke.tool === "eraser") {
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 4;
        ctx.globalAlpha = 1;
      } else if (stroke.tool === "highlighter") {
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = 4;
        ctx.globalAlpha = 0.28;
      } else {
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = 1.4;
        ctx.globalAlpha = 1;
      }
      ctx.beginPath();
      stroke.points.forEach((pt, idx) => {
        const px = pt.x * w;
        const py = pt.y * h;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      if (stroke.points.length === 1) {
        const pt = stroke.points[0];
        ctx.lineTo(pt.x * w + 0.5, pt.y * h + 0.5);
      }
      ctx.stroke();
      ctx.restore();
    });
  }, [strokes]);

  return (
    <canvas
      ref={thumbRef}
      width={160}
      height={96}
      className="block h-full w-full bg-white object-contain"
    />
  );
});

type ToolType = "pen" | "highlighter" | "eraser";

const INK_COLORS = [
  { label: "Charcoal Black", value: "#141226" },
  { label: "Slate Gray", value: "#475569" },
  { label: "Electric Indigo", value: "#4F46E5" },
  { label: "Royal Blue", value: "#2563EB" },
  { label: "Sky Cyan", value: "#0EA5E9" },
  { label: "Teal", value: "#0D9488" },
  { label: "Mint Emerald", value: "#10B981" },
  { label: "Lime Green", value: "#65A30D" },
  { label: "Amber Gold", value: "#F59E0B" },
  { label: "Sunset Orange", value: "#F05232" },
  { label: "Crimson Red", value: "#DC2626" },
  { label: "Magenta Pink", value: "#DB2777" },
  { label: "Violet Purple", value: "#7C3AED" },
  { label: "Espresso Brown", value: "#78350F" },
  { label: "Rose Coral", value: "#F43F5E" },
];

export function ClassroomWhiteboard({
  pages,
  strokes,
  pageIndex,
  pageCount,
  tutorActivePageIndex,
  canDraw,
  authorRole,
  onAddStroke,
  onUndoLastStroke,
  onRedoStroke,
  canRedo = false,
  onClearBoard,
  onPrevPage,
  onNextPage,
  onSelectPage,
  onAddPage,
  onDeletePage,
  deletedPagesCount = 0,
  lastDeletedPageLabel = null,
  onRestoreDeletedPage,
  onDismissRestoreBanner,
  onFollowTutorPage,
  canvasHeightClass = "min-h-[460px] sm:min-h-[560px] lg:min-h-[660px]",
  onCanvasReady,
}: ClassroomWhiteboardProps) {
  // Default unpinned so the whiteboard occupies 100% width; hover left edge to reveal pages!
  const [previewRailPinned, setPreviewRailPinned] = useState(false);
  const [previewRailHovered, setPreviewRailHovered] = useState(false);
  const [toolMenuOpen, setToolMenuOpen] = useState(false);
  const [colorMenuOpen, setColorMenuOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"delete-page" | "clear-board" | null>(
    null
  );
  const toolCloseTimerRef = useRef<number | null>(null);
  const colorCloseTimerRef = useRef<number | null>(null);
  const railCloseTimerRef = useRef<number | null>(null);
  const toolPickerRef = useRef<HTMLDivElement>(null);
  const colorPickerRef = useRef<HTMLDivElement>(null);

  const previewRailVisible = previewRailPinned || previewRailHovered;

  const openToolMenu = () => {
    if (toolCloseTimerRef.current !== null) {
      window.clearTimeout(toolCloseTimerRef.current);
      toolCloseTimerRef.current = null;
    }
    setToolMenuOpen(true);
  };
  const scheduleCloseToolMenu = () => {
    if (toolCloseTimerRef.current !== null) {
      window.clearTimeout(toolCloseTimerRef.current);
    }
    toolCloseTimerRef.current = window.setTimeout(() => {
      setToolMenuOpen(false);
      toolCloseTimerRef.current = null;
    }, 150);
  };

  const openColorMenu = () => {
    if (colorCloseTimerRef.current !== null) {
      window.clearTimeout(colorCloseTimerRef.current);
      colorCloseTimerRef.current = null;
    }
    setColorMenuOpen(true);
  };
  const scheduleCloseColorMenu = () => {
    if (colorCloseTimerRef.current !== null) {
      window.clearTimeout(colorCloseTimerRef.current);
    }
    colorCloseTimerRef.current = window.setTimeout(() => {
      setColorMenuOpen(false);
      colorCloseTimerRef.current = null;
    }, 150);
  };

  const openPreviewRail = () => {
    if (railCloseTimerRef.current !== null) {
      window.clearTimeout(railCloseTimerRef.current);
      railCloseTimerRef.current = null;
    }
    setPreviewRailHovered(true);
  };
  const scheduleClosePreviewRail = () => {
    if (railCloseTimerRef.current !== null) {
      window.clearTimeout(railCloseTimerRef.current);
    }
    railCloseTimerRef.current = window.setTimeout(() => {
      setPreviewRailHovered(false);
      railCloseTimerRef.current = null;
    }, 180);
  };

  useEffect(() => {
    return () => {
      if (toolCloseTimerRef.current !== null) {
        window.clearTimeout(toolCloseTimerRef.current);
      }
      if (colorCloseTimerRef.current !== null) {
        window.clearTimeout(colorCloseTimerRef.current);
      }
      if (railCloseTimerRef.current !== null) {
        window.clearTimeout(railCloseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!toolMenuOpen && !colorMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (
        toolPickerRef.current &&
        !toolPickerRef.current.contains(e.target as Node)
      ) {
        setToolMenuOpen(false);
      }
      if (
        colorPickerRef.current &&
        !colorPickerRef.current.contains(e.target as Node)
      ) {
        setColorMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [toolMenuOpen, colorMenuOpen]);
  const isOutOfSyncWithTutor =
    authorRole === "student" &&
    typeof tutorActivePageIndex === "number" &&
    tutorActivePageIndex !== pageIndex;
  const canvasId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isTeacher = authorRole === "tutor";
  const canEdit = isTeacher && canDraw;

  useEffect(() => {
    onCanvasReady?.(canvasRef.current);
    return () => {
      onCanvasReady?.(null);
    };
  }, [onCanvasReady]);

  const [tool, setTool] = useState<ToolType>("pen");
  const [color, setColor] = useState<string>("#141226");
  const [statusMessage, setStatusMessage] = useState("");

  const drawingRef = useRef(false);
  const draftRef = useRef<WhiteboardStroke | null>(null);
  const canvasSizeRef = useRef<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const lastDrawnIndexRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const emptyOverlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  const drawStroke = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      stroke: WhiteboardStroke,
      width: number,
      height: number
    ) => {
      if (stroke.points.length === 0) return;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (stroke.tool === "eraser") {
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = Math.max(12, stroke.width * 4);
        ctx.globalAlpha = 1;
      } else if (stroke.tool === "highlighter") {
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = Math.max(10, stroke.width * 3.5);
        ctx.globalAlpha = 0.28;
      } else {
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.width;
        ctx.globalAlpha = 1;
      }

      ctx.beginPath();
      stroke.points.forEach((pt, idx) => {
        const px = pt.x * width;
        const py = pt.y * height;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      if (stroke.points.length === 1) {
        const pt = stroke.points[0];
        ctx.lineTo(pt.x * width + 0.1, pt.y * height + 0.1);
      }
      ctx.stroke();
      ctx.restore();
    },
    []
  );

  const renderAll = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const cssWidth = Math.max(280, Math.floor(rect.width));
    const cssHeight = Math.max(240, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasSizeRef.current = { width: cssWidth, height: cssHeight };

    if (
      canvas.width !== Math.floor(cssWidth * dpr) ||
      canvas.height !== Math.floor(cssHeight * dpr)
    ) {
      canvas.width = Math.floor(cssWidth * dpr);
      canvas.height = Math.floor(cssHeight * dpr);
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, cssWidth, cssHeight);

    // Subtle engineering dot grid
    ctx.fillStyle = "#E2E8F0";
    for (let x = 24; x < cssWidth; x += 24) {
      for (let y = 24; y < cssHeight; y += 24) {
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }

    strokes.forEach((s) => drawStroke(ctx, s, cssWidth, cssHeight));
    if (draftRef.current) {
      drawStroke(ctx, draftRef.current, cssWidth, cssHeight);
      lastDrawnIndexRef.current = draftRef.current.points.length - 1;
    }
  }, [strokes, drawStroke]);

  useEffect(() => {
    renderAll();
  }, [renderAll]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      renderAll();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [renderAll]);

  const toNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height)));
    return { x, y };
  };

  const drawPendingDraftSegment = useCallback(() => {
    rafIdRef.current = null;
    const stroke = draftRef.current;
    const canvas = canvasRef.current;
    if (!stroke || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { width, height } = canvasSizeRef.current;
    if (width <= 0 || height <= 0) return;

    const pts = stroke.points;
    const startIdx = Math.max(0, lastDrawnIndexRef.current);
    if (startIdx >= pts.length - 1 && pts.length > 1) return;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (stroke.tool === "eraser") {
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = Math.max(12, stroke.width * 4);
      ctx.globalAlpha = 1;
    } else if (stroke.tool === "highlighter") {
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = Math.max(10, stroke.width * 3.5);
      ctx.globalAlpha = 0.28;
    } else {
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.globalAlpha = 1;
    }

    ctx.beginPath();
    if (pts.length === 1) {
      const pt = pts[0];
      ctx.moveTo(pt.x * width, pt.y * height);
      ctx.lineTo(pt.x * width + 0.1, pt.y * height + 0.1);
    } else {
      const first = pts[startIdx];
      ctx.moveTo(first.x * width, first.y * height);
      for (let i = startIdx + 1; i < pts.length; i += 1) {
        const pt = pts[i];
        ctx.lineTo(pt.x * width, pt.y * height);
      }
    }
    ctx.stroke();
    ctx.restore();
    lastDrawnIndexRef.current = Math.max(0, pts.length - 1);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canEdit) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = toNormalizedPoint(e);
    draftRef.current = {
      id: `ST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      authorRole: "tutor",
      tool,
      color,
      width: 2.6,
      points: [pt],
    };
    lastDrawnIndexRef.current = 0;
    if (emptyOverlayRef.current) {
      emptyOverlayRef.current.style.opacity = "0";
    }
    // Draw initial dot immediately on canvas without triggering a React re-render
    drawPendingDraftSegment();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !draftRef.current || !canEdit) return;
    const pt = toNormalizedPoint(e);
    draftRef.current.points.push(pt);
    if (rafIdRef.current === null) {
      rafIdRef.current = window.requestAnimationFrame(drawPendingDraftSegment);
    }
  };

  const commitDraft = () => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (!canEdit || !drawingRef.current || !draftRef.current) {
      drawingRef.current = false;
      draftRef.current = null;
      lastDrawnIndexRef.current = 0;
      return;
    }
    drawingRef.current = false;
    const committed: WhiteboardStroke = {
      ...draftRef.current,
      points: [...draftRef.current.points],
    };
    draftRef.current = null;
    lastDrawnIndexRef.current = 0;
    onAddStroke(committed);
  };

  const handleDownloadSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `mentorarc-whiteboard-page-${pageIndex + 1}-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setStatusMessage(`Whiteboard page ${pageIndex + 1} snapshot downloaded`);
  };

  const activeColorMeta =
    INK_COLORS.find((c) => c.value === color) ?? INK_COLORS[0];

  return (
    <div className="flex h-full min-h-[260px] flex-col rounded-2xl border border-slate-200 bg-white shadow-xs">
      {/* Accessible Whiteboard Toolbar (mwg toolbar pattern) */}
      <div className="relative z-20 shrink-0 flex flex-wrap items-center justify-between gap-2 rounded-t-2xl border-b border-slate-200 bg-slate-50/90 px-3 py-1.5">
        <div
          role="toolbar"
          aria-label={
            canEdit ? "Whiteboard drawing tools" : "Whiteboard snapshot actions"
          }
          aria-controls={canvasId}
          className="flex flex-wrap items-center gap-1.5"
        >
          {/* Left-Side Page Navigation & + Page Controls */}
          <button
            type="button"
            aria-pressed={previewRailPinned}
            aria-label={
              previewRailPinned
                ? "Auto-hide pages preview (hover to show)"
                : "Pin pages preview open"
            }
            title={
              previewRailPinned
                ? "Unpin Pages Preview (Auto-hide)"
                : "Pin Pages Preview Open"
            }
            onClick={() => setPreviewRailPinned((prev) => !prev)}
            className={cn(
              "hidden md:inline-flex min-h-11 min-w-10 items-center justify-center rounded-lg border px-2 transition-colors",
              previewRailPinned
                ? "border-[#4F46E5] bg-indigo-50 text-[#4F46E5]"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
            )}
          >
            {previewRailPinned ? (
              <PanelLeftClose aria-hidden="true" className="h-[18px] w-[18px]" />
            ) : (
              <PanelLeftOpen aria-hidden="true" className="h-[18px] w-[18px]" />
            )}
          </button>

          {canEdit && (onAddPage || onDeletePage) && (
            <div
              role="group"
              aria-label="Whiteboard pages"
              className="inline-flex min-h-11 items-center overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs"
            >
              {onAddPage && (
                <button
                  type="button"
                  aria-label="Add new whiteboard page"
                  title="Add Page"
                  onClick={() => {
                    onAddPage();
                    setStatusMessage(`Added page ${pageCount + 1}`);
                  }}
                  className="inline-flex min-h-11 min-w-10 items-center justify-center bg-[#4F46E5] px-2.5 text-white transition-colors hover:bg-[#4338CA]"
                >
                  <Plus aria-hidden="true" className="h-[18px] w-[18px]" />
                </button>
              )}

              <span className="px-3 text-sm font-extrabold text-slate-900 select-none">
                Page
              </span>

              {onDeletePage && (
                <button
                  type="button"
                  aria-label="Remove current whiteboard page"
                  title={
                    pageCount > 1
                      ? "Remove Current Page"
                      : "Cannot remove the only page"
                  }
                  aria-disabled={pageCount <= 1}
                  onClick={() => {
                    if (pageCount <= 1) return;
                    if (strokes.length > 0) {
                      setConfirmAction("delete-page");
                      return;
                    }
                    onDeletePage();
                    setStatusMessage(`Removed page ${pageIndex + 1}`);
                  }}
                  className="inline-flex min-h-11 min-w-10 items-center justify-center border-l border-slate-200 bg-white px-2.5 text-[#F05232] transition-colors hover:bg-rose-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-35"
                >
                  <Minus aria-hidden="true" className="h-[18px] w-[18px]" />
                </button>
              )}
            </div>
          )}

          <span
            role="separator"
            aria-orientation="vertical"
            className="mx-1 h-5 border-r border-slate-300"
          />

          {canEdit ? (
            <>
              {/* Hover Tool Picker (Pen / Highlighter / Eraser) */}
              <div
                ref={toolPickerRef}
                role="group"
                aria-label="Tool selection"
                className="relative"
                onMouseEnter={openToolMenu}
                onMouseLeave={scheduleCloseToolMenu}
              >
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={toolMenuOpen}
                  aria-label={`Active tool: ${tool}`}
                  title="Pen / Highlighter / Eraser (hover to switch)"
                  onClick={() => setToolMenuOpen((prev) => !prev)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-900 bg-slate-900 px-3 text-xs font-bold text-white hover:bg-slate-800"
                >
                  {tool === "pen" ? (
                    <PenTool aria-hidden="true" className="h-[18px] w-[18px]" />
                  ) : tool === "highlighter" ? (
                    <Highlighter aria-hidden="true" className="h-[18px] w-[18px]" />
                  ) : (
                    <Eraser aria-hidden="true" className="h-[18px] w-[18px]" />
                  )}
                  <span className="hidden sm:inline capitalize">{tool}</span>
                  <ChevronDown aria-hidden="true" className="h-3.5 w-3.5 opacity-80" />
                </button>

                {toolMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Drawing tools"
                    className="absolute left-0 top-full z-40 mt-2 w-44 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xl"
                  >
                    {(
                      [
                        { id: "pen", label: "Pen", icon: PenTool, desc: "Crisp ink line" },
                        {
                          id: "highlighter",
                          label: "Highlighter",
                          icon: Highlighter,
                          desc: "Soft wide marker",
                        },
                        { id: "eraser", label: "Eraser", icon: Eraser, desc: "Remove strokes" },
                      ] as const
                    ).map((opt) => {
                      const Icon = opt.icon;
                      const active = tool === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() => {
                            setTool(opt.id);
                            setToolMenuOpen(false);
                            setStatusMessage(`${opt.label} tool selected`);
                          }}
                          className={cn(
                            "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-bold transition-colors",
                            active
                              ? "bg-slate-900 text-white"
                              : "text-slate-700 hover:bg-slate-100"
                          )}
                        >
                          <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                          <div className="min-w-0">
                            <p>{opt.label}</p>
                            <p
                              className={cn(
                                "text-[10px] font-normal",
                                active ? "text-slate-300" : "text-slate-400"
                              )}
                            >
                              {opt.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div
                ref={colorPickerRef}
                role="group"
                aria-label="Ink colors"
                className="relative"
                onMouseEnter={openColorMenu}
                onMouseLeave={scheduleCloseColorMenu}
              >
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={colorMenuOpen}
                  aria-label={`Ink color: ${activeColorMeta.label}`}
                  title={`Ink color: ${activeColorMeta.label} (hover for more colors)`}
                  onClick={() => setColorMenuOpen((prev) => !prev)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  <span
                    className="h-5 w-5 rounded-full border-2 border-white shadow-sm ring-1 ring-slate-300"
                    style={{ backgroundColor: color }}
                  />
                  <Palette aria-hidden="true" className="h-4 w-4 text-slate-500 hidden sm:block" />
                  <ChevronDown aria-hidden="true" className="h-3.5 w-3.5 text-slate-400" />
                </button>

                {colorMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Select ink color"
                    className="absolute left-0 top-full z-40 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                        Ink Colors
                      </span>
                      <span className="text-[11px] font-semibold text-slate-600">
                        {activeColorMeta.label}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {INK_COLORS.map((c) => {
                        const isSelected = color === c.value;
                        return (
                          <button
                            key={c.value}
                            type="button"
                            role="menuitemradio"
                            aria-checked={isSelected}
                            aria-label={`${c.label} ink`}
                            title={c.label}
                            onClick={() => {
                              setColor(c.value);
                              if (tool === "eraser") setTool("pen");
                              setColorMenuOpen(false);
                              setStatusMessage(`${c.label} ink selected`);
                            }}
                            className={cn(
                              "h-9 w-9 rounded-full border-2 transition-transform hover:scale-110",
                              isSelected
                                ? "scale-110 border-slate-900 ring-2 ring-indigo-300"
                                : "border-white shadow-sm ring-1 ring-slate-200"
                            )}
                            style={{ backgroundColor: c.value }}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <span
                role="separator"
                aria-orientation="vertical"
                className="mx-1 h-5 border-r border-slate-300"
              />
            </>
          ) : null}

          <div role="group" aria-label="Board actions" className="flex items-center gap-1">
            {canEdit && (
              <>
                <button
                  type="button"
                  aria-label="Undo last stroke"
                  title="Undo"
                  aria-disabled={strokes.length === 0}
                  onClick={() => {
                    if (strokes.length === 0) return;
                    onUndoLastStroke();
                    setStatusMessage("Last stroke undone");
                  }}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-slate-700 hover:bg-slate-100 aria-disabled:opacity-40"
                >
                  <RotateCcw aria-hidden="true" className="h-[18px] w-[18px]" />
                </button>

                {onRedoStroke && (
                  <button
                    type="button"
                    aria-label="Redo stroke"
                    title="Redo"
                    aria-disabled={!canRedo}
                    onClick={() => {
                      if (!canRedo) return;
                      onRedoStroke();
                      setStatusMessage("Stroke redone");
                    }}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-slate-700 hover:bg-slate-100 aria-disabled:opacity-40"
                  >
                    <RotateCw aria-hidden="true" className="h-[18px] w-[18px]" />
                  </button>
                )}

                <button
                  type="button"
                  aria-label="Clear whiteboard drawings"
                  title={
                    strokes.length > 0
                      ? "Clear all drawings on this page"
                      : "Page is already blank"
                  }
                  aria-disabled={strokes.length === 0}
                  onClick={() => {
                    if (strokes.length === 0) return;
                    setConfirmAction("clear-board");
                  }}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-[#F05232] hover:bg-rose-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-35 aria-disabled:hover:bg-white"
                >
                  <Trash2 aria-hidden="true" className="h-[18px] w-[18px]" />
                </button>
              </>
            )}

            <button
              type="button"
              aria-label="Save whiteboard PNG"
              title="Save whiteboard PNG"
              onClick={handleDownloadSnapshot}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Download aria-hidden="true" className="h-[18px] w-[18px]" />
              <span className="hidden sm:inline">Save PNG</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
          {isOutOfSyncWithTutor && onFollowTutorPage && (
            <button
              type="button"
              onClick={onFollowTutorPage}
              className="inline-flex min-h-8 items-center gap-1 rounded-full border border-blue-300 bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-[#0EA5E9] hover:bg-blue-100"
            >
              Follow Tutor (P{(tutorActivePageIndex ?? 0) + 1})
            </button>
          )}

          {!canEdit ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-amber-800">
              <Lock aria-hidden="true" className="h-3 w-3" />
              View Only · Teacher Board
            </span>
          ) : (
            <span className="hidden xl:inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700">
              {strokes.length} {strokes.length === 1 ? "stroke" : "strokes"}
            </span>
          )}
        </div>
      </div>

      {/* Live screen-reader status outside toolbar */}
      <p role="status" className="sr-only">
        {statusMessage}
      </p>

      {/* Inline Undo Delete Page Banner (respects credentials-only global toast rule) */}
      {canEdit && lastDeletedPageLabel && onRestoreDeletedPage && (
        <div
          role="status"
          className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-950"
        >
          <span className="font-semibold">
            Removed <strong>{lastDeletedPageLabel}</strong> — you can restore all its drawings.
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onRestoreDeletedPage();
                setStatusMessage(`Restored ${lastDeletedPageLabel}`);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[#4F46E5] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#4338CA]"
            >
              <RotateCcw aria-hidden="true" className="h-3 w-3" />
              Restore Page
            </button>
            {onDismissRestoreBanner && (
              <button
                type="button"
                aria-label="Dismiss restore banner"
                onClick={onDismissRestoreBanner}
                className="rounded-lg border border-amber-300 bg-white px-2 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Split: Full-Width Canvas with Hover-Reveal Left Page Preview Rail (md+) */}
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-b-2xl md:flex-row">
        {/* Pinned Left-Side Preview Rail (ONLY takes width if user explicitly pins it) */}
        {previewRailPinned && (
          <aside
            aria-label="Whiteboard pages preview"
            className="hidden md:flex w-36 lg:w-40 shrink-0 flex-col border-r border-slate-200 bg-slate-50/95"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-2.5 py-2">
              <span className="text-[11px] font-extrabold text-slate-700 tabular-nums">
                Pages ({pages.length})
              </span>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto p-2 thin-scrollbar">
              {pages.map((pg, idx) => {
                const isActive = idx === pageIndex;
                const isTutorLive =
                  authorRole === "student" &&
                  typeof tutorActivePageIndex === "number" &&
                  idx === tutorActivePageIndex;

                return (
                  <button
                    key={pg.id}
                    type="button"
                    onClick={() => {
                      onSelectPage(idx);
                      setStatusMessage(`Switched to page ${idx + 1}`);
                    }}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "group block w-full overflow-hidden rounded-xl border bg-white text-left transition-all",
                      isActive
                        ? "border-[#4F46E5] ring-2 ring-indigo-200 shadow-xs"
                        : "border-slate-200 hover:border-slate-400"
                    )}
                  >
                    <div className="relative aspect-[5/3] w-full overflow-hidden bg-white">
                      <PageThumbnail strokes={pg.strokes} />
                      {pg.strokes.length === 0 && (
                        <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[10px] font-medium text-slate-300">
                          Blank
                        </span>
                      )}
                      {isTutorLive ? (
                        <span className="absolute right-1 top-1 rounded bg-[#0EA5E9] px-1.5 py-0.5 text-[9px] font-bold text-white shadow-2xs">
                          Live
                        </span>
                      ) : isActive ? (
                        <span className="absolute right-1 top-1 rounded bg-[#4F46E5] px-1.5 py-0.5 text-[9px] font-bold text-white shadow-2xs">
                          {isTeacher ? "Active" : "Viewing"}
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-100 px-2 py-1 text-[10px]">
                      <span
                        className={cn(
                          "font-bold tabular-nums",
                          isActive ? "text-[#4F46E5]" : "text-slate-700"
                        )}
                      >
                        Page {idx + 1}
                      </span>
                      <span className="text-slate-400 tabular-nums">
                        {pg.strokes.length}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {canEdit && deletedPagesCount > 0 && onRestoreDeletedPage && (
              <div className="border-t border-slate-200 p-2">
                <button
                  type="button"
                  onClick={() => {
                    onRestoreDeletedPage();
                    setStatusMessage("Restored last removed page");
                  }}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-2 py-1.5 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
                >
                  <RotateCcw aria-hidden="true" className="h-3 w-3" />
                  Restore ({deletedPagesCount})
                </button>
              </div>
            )}
          </aside>
        )}

        {/* Hover-Reveal Edge Trigger & Floating Overlay Preview Rail (default mode — 100% whiteboard width!) */}
        {!previewRailPinned && (
          <div
            onMouseEnter={openPreviewRail}
            onMouseLeave={scheduleClosePreviewRail}
            className="hidden md:block"
          >
            {/* Slim hover trigger strip along the left edge */}
            <button
              type="button"
              aria-label={`Active page ${pageIndex + 1} of ${pages.length} — hover or click to view pages`}
              onClick={() => setPreviewRailHovered((prev) => !prev)}
              className={cn(
                "absolute left-0 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-1 rounded-r-xl border border-l-0 border-slate-200 bg-white/95 px-1.5 py-2.5 text-[10px] font-bold text-slate-700 shadow-md transition-opacity hover:text-[#4F46E5]",
                previewRailVisible ? "opacity-0 pointer-events-none" : "opacity-100"
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full animate-pulse motion-reduce:animate-none",
                  isOutOfSyncWithTutor ? "bg-amber-500" : isTeacher ? "bg-[#4F46E5]" : "bg-[#0EA5E9]"
                )}
              />
              <Layers aria-hidden="true" className="h-3.5 w-3.5 text-[#4F46E5]" />
              <span className="tabular-nums leading-none">
                {pageIndex + 1}/{pages.length}
              </span>
            </button>

            {/* Invisible edge hover buffer so mouse hits it effortlessly */}
            {!previewRailVisible && (
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 z-10 w-3.5"
              />
            )}

            {/* Floating Overlay Thumbnail Rail */}
            <aside
              aria-label="Whiteboard pages preview overlay"
              className={cn(
                "absolute inset-y-0 left-0 z-30 flex w-44 flex-col border-r border-slate-200 bg-white/95 shadow-2xl backdrop-blur-sm transition-transform duration-200 ease-out",
                previewRailVisible
                  ? "translate-x-0 pointer-events-auto"
                  : "-translate-x-full pointer-events-none"
              )}
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-2.5 py-2">
                <span className="text-[11px] font-extrabold text-slate-700 tabular-nums">
                  Pages ({pages.length})
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewRailPinned(true)}
                  className="text-[10px] font-bold text-[#4F46E5] hover:underline"
                >
                  Pin
                </button>
              </div>

              <div className="flex-1 space-y-2 overflow-y-auto p-2 thin-scrollbar">
                {pages.map((pg, idx) => {
                  const isActive = idx === pageIndex;
                  const isTutorLive =
                    authorRole === "student" &&
                    typeof tutorActivePageIndex === "number" &&
                    idx === tutorActivePageIndex;

                  return (
                    <button
                      key={pg.id}
                      type="button"
                      onClick={() => {
                        onSelectPage(idx);
                        setPreviewRailHovered(false);
                        setStatusMessage(`Switched to page ${idx + 1}`);
                      }}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "group block w-full overflow-hidden rounded-xl border bg-white text-left transition-all",
                        isActive
                          ? "border-[#4F46E5] ring-2 ring-indigo-200 shadow-xs"
                          : "border-slate-200 hover:border-slate-400"
                      )}
                    >
                      <div className="relative aspect-[5/3] w-full overflow-hidden bg-white">
                        <PageThumbnail strokes={pg.strokes} />
                        {pg.strokes.length === 0 && (
                          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[10px] font-medium text-slate-300">
                            Blank
                          </span>
                        )}
                        {isTutorLive ? (
                          <span className="absolute right-1 top-1 rounded bg-[#0EA5E9] px-1.5 py-0.5 text-[9px] font-bold text-white shadow-2xs">
                            Live
                          </span>
                        ) : isActive ? (
                          <span className="absolute right-1 top-1 rounded bg-[#4F46E5] px-1.5 py-0.5 text-[9px] font-bold text-white shadow-2xs">
                            {isTeacher ? "Active" : "Viewing"}
                          </span>
                        ) : null}
                      </div>
                      <div className="flex items-center justify-between border-t border-slate-100 px-2 py-1 text-[10px]">
                        <span
                          className={cn(
                            "font-bold tabular-nums",
                            isActive ? "text-[#4F46E5]" : "text-slate-700"
                          )}
                        >
                          Page {idx + 1}
                        </span>
                        <span className="text-slate-400 tabular-nums">
                          {pg.strokes.length}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {canEdit && deletedPagesCount > 0 && onRestoreDeletedPage && (
                <div className="border-t border-slate-200 p-2">
                  <button
                    type="button"
                    onClick={() => {
                      onRestoreDeletedPage();
                      setPreviewRailHovered(false);
                      setStatusMessage("Restored last removed page");
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-2 py-1.5 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
                  >
                    <RotateCcw aria-hidden="true" className="h-3 w-3" />
                    Restore ({deletedPagesCount})
                  </button>
                </div>
              )}
            </aside>
          </div>
        )}

        {/* Canvas Container */}
        <div
          ref={containerRef}
          className={cn("relative min-h-0 flex-1 bg-white", canvasHeightClass)}
        >
          {/* Subtle On-Board Active Page Indicator (always shows which page is currently active) */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-xs backdrop-blur-xs tabular-nums",
              isOutOfSyncWithTutor
                ? "border-amber-300 bg-amber-50/95 text-amber-900"
                : isTeacher
                  ? "border-indigo-200 bg-white/90 text-[#4338CA]"
                  : "border-sky-200 bg-sky-50/95 text-[#0369A1]"
            )}
          >
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                isOutOfSyncWithTutor
                  ? "bg-amber-500"
                  : isTeacher
                    ? "bg-[#4F46E5] animate-pulse motion-reduce:animate-none"
                    : "bg-[#0EA5E9] animate-pulse motion-reduce:animate-none"
              )}
            />
            <span>
              Page {pageIndex + 1} / {pageCount}
              {isOutOfSyncWithTutor
                ? ` · Tutor on P${(tutorActivePageIndex ?? 0) + 1}`
                : isTeacher
                  ? " · Working Here"
                  : " · Live"}
            </span>
          </div>

          <canvas
            id={canvasId}
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={commitDraft}
            onPointerCancel={commitDraft}
            className={cn(
              "block h-full w-full touch-none",
              canEdit ? "cursor-crosshair" : "cursor-default"
            )}
            aria-label="Shared classroom interactive whiteboard"
          />

          {strokes.length === 0 && (
            <div
              ref={emptyOverlayRef}
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-4 text-center transition-opacity"
            >
              <PenTool className="h-8 w-8 text-slate-300" />
              <p className="mt-2 text-xs font-bold text-slate-500">
                {canEdit
                  ? `Tutor Whiteboard Ready · Page ${pageIndex + 1} of ${pageCount}`
                  : `Waiting for Tutor to Draw · Page ${pageIndex + 1} of ${pageCount}`}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {canEdit
                  ? "Draw equations, diagrams, or notes — synced live to your student (view-only)."
                  : "View-only mode: only your tutor can draw on this whiteboard. Use Record Session to save the class."}
              </p>
            </div>
          )}

          {/* Smart Confirmation Guard for Non-Empty Page Removal / Board Clear */}
          {confirmAction && (
            <div
              role="alertdialog"
              aria-modal="true"
              aria-label={
                confirmAction === "delete-page"
                  ? "Confirm page removal"
                  : "Confirm clearing whiteboard"
              }
              className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-[2px]"
            >
              <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
                <h3 className="text-sm font-extrabold text-slate-900">
                  {confirmAction === "delete-page"
                    ? `Remove Page ${pageIndex + 1}?`
                    : `Clear Page ${pageIndex + 1}?`}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {confirmAction === "delete-page" ? (
                    <>
                      This page contains{" "}
                      <strong>
                        {strokes.length} {strokes.length === 1 ? "stroke" : "strokes"}
                      </strong>
                      . You can still undo &amp; restore it from the banner or Pages rail.
                    </>
                  ) : (
                    <>
                      All{" "}
                      <strong>
                        {strokes.length} {strokes.length === 1 ? "stroke" : "strokes"}
                      </strong>{" "}
                      on this page will be cleared.
                    </>
                  )}
                </p>
                <div className="mt-4 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const action = confirmAction;
                      setConfirmAction(null);
                      if (action === "delete-page") {
                        onDeletePage?.();
                        setStatusMessage(`Removed page ${pageIndex + 1}`);
                      } else {
                        onClearBoard();
                        setStatusMessage("Whiteboard cleared");
                      }
                    }}
                    className="rounded-xl bg-[#F05232] px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    {confirmAction === "delete-page" ? "Remove Page" : "Clear Page"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Compact Horizontal Thumbnail Strip (Mobile <md) */}
        <div
          aria-label="Whiteboard pages preview strip"
          className="flex md:hidden items-center gap-2 overflow-x-auto border-t border-slate-200 bg-slate-50 px-2.5 py-2 no-scrollbar"
        >
          {pages.map((pg, idx) => {
            const isActive = idx === pageIndex;
            const isTutorLive =
              authorRole === "student" &&
              typeof tutorActivePageIndex === "number" &&
              idx === tutorActivePageIndex;
            return (
              <button
                key={pg.id}
                type="button"
                onClick={() => onSelectPage(idx)}
                className={cn(
                  "shrink-0 overflow-hidden rounded-lg border bg-white text-left",
                  isActive
                    ? "border-[#4F46E5] ring-2 ring-indigo-200"
                    : "border-slate-200"
                )}
              >
                <div className="relative h-12 w-20 bg-white">
                  <PageThumbnail strokes={pg.strokes} />
                  {isTutorLive ? (
                    <span className="absolute right-0.5 top-0.5 rounded bg-[#0EA5E9] px-1 text-[8px] font-bold text-white">
                      Live
                    </span>
                  ) : isActive ? (
                    <span className="absolute right-0.5 top-0.5 rounded bg-[#4F46E5] px-1 text-[8px] font-bold text-white">
                      {isTeacher ? "Active" : "View"}
                    </span>
                  ) : null}
                </div>
                <div className="border-t border-slate-100 px-1.5 py-0.5 text-center text-[9px] font-bold text-slate-700 tabular-nums">
                  P{idx + 1}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
