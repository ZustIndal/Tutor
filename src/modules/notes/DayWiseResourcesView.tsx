"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Eye,
  Lock,
  MessageSquare,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import {
  getClassroomSessionUrl,
  WhiteboardPage,
} from "@/modules/classroom/classroom-signaling";
import {
  DailySessionResource,
  deleteDailySessionResource,
  formatDayHeading,
  getArchiveAccessStatus,
  listDailySessionResources,
  markCourseCompletedForRoom,
  reopenCourseForRoom,
  subscribeDailySessionResources,
} from "@/modules/classroom/session-archive";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { cn } from "@/lib/utils";

const ArchivedBoardCanvas = React.memo(function ArchivedBoardCanvas({
  page,
  width = 960,
  height = 540,
}: {
  page: WhiteboardPage;
  width?: number;
  height?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "#E2E8F0";
    for (let x = 24; x < width; x += 24) {
      for (let y = 24; y < height; y += 24) {
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }

    page.strokes.forEach((stroke) => {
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
    });
  }, [page, width, height]);

  return (
    <canvas
      id="archived-board-export-canvas"
      ref={ref}
      width={width}
      height={height}
      className="block w-full rounded-xl border border-slate-200 bg-white"
    />
  );
});

interface DayWiseResourcesViewProps {
  role: "tutor" | "student" | "admin";
  filterStudentName?: string;
  filterTutorName?: string;
}

export function DayWiseResourcesView({
  role,
  filterStudentName,
  filterTutorName,
}: DayWiseResourcesViewProps) {
  const [records, setRecords] = useState<DailySessionResource[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeRecord, setActiveRecord] = useState<DailySessionResource | null>(
    null
  );
  const [activePageIdx, setActivePageIdx] = useState(0);

  useEffect(() => {
    const sync = () => setRecords(listDailySessionResources());
    sync();
    return subscribeDailySessionResources(sync);
  }, []);

  // Strictly scope session records to the viewing role
  const roleScopedRecords = useMemo(() => {
    if (role === "student" && filterStudentName) {
      return records.filter(
        (r) => r.studentName.toLowerCase() === filterStudentName.toLowerCase()
      );
    }
    if (role === "tutor" && filterTutorName) {
      return records.filter(
        (r) => r.tutorName.toLowerCase() === filterTutorName.toLowerCase()
      );
    }
    return records; // admin sees all sessions across all teachers & students
  }, [records, role, filterStudentName, filterTutorName]);

  const visibleRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return roleScopedRecords;
    return roleScopedRecords.filter(
      (r) =>
        r.subject.toLowerCase().includes(q) ||
        r.topic.toLowerCase().includes(q) ||
        r.tutorName.toLowerCase().includes(q) ||
        r.studentName.toLowerCase().includes(q) ||
        r.roomCode.toLowerCase().includes(q) ||
        r.sessionDate.includes(q)
    );
  }, [roleScopedRecords, searchQuery]);

  const stats = useMemo(() => {
    let ongoing = 0;
    let countdown = 0;
    let expired = 0;
    roleScopedRecords.forEach((rec) => {
      const status = getArchiveAccessStatus(rec);
      if (status.expired) expired += 1;
      else if (status.courseCompleted) countdown += 1;
      else ongoing += 1;
    });
    return { total: roleScopedRecords.length, ongoing, countdown, expired };
  }, [roleScopedRecords]);

  const groupedByDay = useMemo(() => {
    const map = new Map<string, DailySessionResource[]>();
    visibleRecords.forEach((rec) => {
      const bucket = map.get(rec.sessionDate) ?? [];
      bucket.push(rec);
      map.set(rec.sessionDate, bucket);
    });
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [visibleRecords]);

  const handleDownloadActivePng = () => {
    const canvas = document.getElementById(
      "archived-board-export-canvas"
    ) as HTMLCanvasElement | null;
    if (!canvas || !activeRecord) return;
    const link = document.createElement("a");
    link.download = `${activeRecord.roomCode.toLowerCase()}-${activeRecord.sessionDate}-page-${
      activePageIdx + 1
    }.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  if (roleScopedRecords.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
        <CalendarCheck2 className="mx-auto h-9 w-9 text-slate-300" />
        <h3 className="mt-2.5 text-sm font-extrabold text-slate-900">
          {role === "admin"
            ? "No sessions recorded platform-wide yet"
            : role === "tutor"
              ? "No completed sessions for your account yet"
              : "No completed class sessions for your account yet"}
        </h3>
        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
          Whenever a Teacher ends a live session (<strong>Host Controls → End Session</strong>),
          all whiteboard pages and chat automatically save here day-wise and remain
          accessible until <strong>15 days after the course completes</strong>.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Compact Summary & Search Strip */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold tabular-nums">
          <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-white">
            Total: {stats.total}
          </span>
          <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700">
            Ongoing: {stats.ongoing}
          </span>
          <span className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-[#0369A1]">
            15d Window: {stats.countdown}
          </span>
          {stats.expired > 0 && (
            <span className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[#F05232]">
              Expired: {stats.expired}
            </span>
          )}
        </div>

        <div className="relative min-w-0 sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              role === "admin"
                ? "Search teacher, student, room..."
                : "Search subject, topic, date..."
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none focus:border-[#4F46E5] focus:bg-white"
          />
        </div>
      </div>

      {groupedByDay.length === 0 && (
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
          No session records match &ldquo;{searchQuery}&rdquo;.
        </p>
      )}

      {groupedByDay.map(([dateISO, items]) => (
        <section key={dateISO} className="space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-[#4338CA] border border-indigo-200">
              <CalendarCheck2 className="h-3.5 w-3.5" />
              {formatDayHeading(dateISO)}
            </span>
            <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
              {items.length} session{items.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {items.map((rec) => {
              const access = getArchiveAccessStatus(rec);
              const isLockedForStudent = role === "student" && !access.accessible;

              return (
                <article
                  key={rec.id}
                  className={cn(
                    "flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-xs",
                    access.expired
                      ? "border-rose-200 bg-rose-50/30"
                      : "border-slate-200/80"
                  )}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700 tabular-nums">
                        {rec.sessionTimeIST} IST · {rec.subject}
                      </span>

                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums",
                          access.expired
                            ? "border border-rose-200 bg-rose-50 text-[#F05232]"
                            : access.courseCompleted && (access.daysLeft ?? 99) <= 3
                              ? "border border-amber-200 bg-amber-50 text-amber-800"
                              : access.courseCompleted
                                ? "border border-sky-200 bg-sky-50 text-[#0369A1]"
                                : "border border-emerald-200 bg-emerald-50 text-emerald-700"
                        )}
                      >
                        {access.expired ? (
                          <Lock className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {access.label}
                      </span>
                    </div>

                    <h4 className="mt-2 text-sm font-extrabold text-slate-900">
                      {rec.topic}
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {role === "admin"
                        ? `${rec.tutorName} → ${rec.studentName}`
                        : role === "tutor"
                          ? `Student: ${rec.studentName}`
                          : `Tutor: ${rec.tutorName}`}{" "}
                      · {rec.roomCode}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 tabular-nums">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-extrabold",
                          (rec.studentAttendance ?? "Present") === "Present"
                            ? "bg-emerald-600 text-white"
                            : rec.studentAttendance === "Late"
                              ? "bg-amber-500 text-white"
                              : "bg-[#F05232] text-white"
                        )}
                      >
                        {rec.studentAttendance ?? "Present"}
                      </span>
                      <span>
                        {rec.pageCount} page{rec.pageCount === 1 ? "" : "s"}
                      </span>
                      <span>·</span>
                      <span>{rec.strokeCount} strokes</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="h-3 w-3" />
                        {rec.messages.length}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isLockedForStudent}
                        onClick={() => {
                          setActiveRecord(rec);
                          setActivePageIdx(0);
                        }}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold",
                          isLockedForStudent
                            ? "cursor-not-allowed bg-slate-200 text-slate-500"
                            : "bg-slate-900 text-white hover:bg-slate-800"
                        )}
                      >
                        {isLockedForStudent ? (
                          <Lock className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                        {isLockedForStudent ? "Expired" : "Open Day Board"}
                      </button>

                      {!isLockedForStudent && (
                        <Link
                          href={getClassroomSessionUrl(
                            rec.roomCode,
                            rec.sessionDate,
                            rec.sessionTimeIST
                          )}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                          title="Open archived session in classroom viewer"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      )}
                    </div>

                    {(role === "tutor" || role === "admin") && (
                      <div className="flex items-center gap-1">
                        {access.courseCompleted ? (
                          <button
                            type="button"
                            onClick={() => reopenCourseForRoom(rec.roomCode)}
                            title="Reopen course (removes 15-day expiry countdown)"
                            className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2 py-1 text-[10px] font-bold text-[#0369A1] hover:bg-sky-100"
                          >
                            <RotateCcw className="h-3 w-3" />
                            Extend
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => markCourseCompletedForRoom(rec.roomCode)}
                            title="Mark course completed (starts 15-day student access countdown)"
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            Complete (+15d)
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={`Delete archive ${rec.topic}`}
                          onClick={() => deleteDailySessionResource(rec.id)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-[#F05232] hover:bg-rose-100"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}

      {/* Read-Only Multi-Page Archived Board & Chat Modal */}
      <ModalDialog
        open={Boolean(activeRecord)}
        onClose={() => setActiveRecord(null)}
        title={
          activeRecord
            ? `${formatDayHeading(activeRecord.sessionDate)} · ${activeRecord.subject}`
            : "Archived Board"
        }
        subtitle={
          activeRecord
            ? `${activeRecord.topic} · ${activeRecord.sessionTimeIST} IST · ${
                getArchiveAccessStatus(activeRecord).label
              }`
            : undefined
        }
        maxWidthClass="max-w-4xl"
      >
        {activeRecord && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {activeRecord.pages.map((pg, idx) => (
                  <button
                    key={pg.id}
                    type="button"
                    onClick={() => setActivePageIdx(idx)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-xs font-bold tabular-nums",
                      idx === activePageIdx
                        ? "bg-[#4F46E5] text-white"
                        : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    )}
                  >
                    Page {idx + 1} ({pg.strokes.length})
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleDownloadActivePng}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                <Download className="h-3.5 w-3.5 text-[#0EA5E9]" />
                Save Page PNG
              </button>
            </div>

            <ArchivedBoardCanvas
              page={activeRecord.pages[activePageIdx] ?? activeRecord.pages[0]}
            />

            {activeRecord.messages.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  Saved Class Chat ({activeRecord.messages.length})
                </p>
                <div className="max-h-36 space-y-1.5 overflow-y-auto thin-scrollbar">
                  {activeRecord.messages.map((m) => (
                    <div key={m.id} className="text-xs text-slate-700">
                      <strong className="text-slate-900">{m.senderName}</strong>{" "}
                      <span className="text-[10px] text-slate-400 tabular-nums">
                        ({m.timeLabel})
                      </span>
                      : {m.text}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
