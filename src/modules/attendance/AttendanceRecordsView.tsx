"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarCheck2,
  CheckCircle2,
  Download,
  GraduationCap,
  Search,
  User,
  UserCheck,
} from "lucide-react";
import { usePlatformData } from "@/components/providers/PlatformProvider";
import {
  DailySessionResource,
  listDailySessionResources,
  subscribeDailySessionResources,
  updateArchiveAttendance,
} from "@/modules/classroom/session-archive";
import {
  loadPayoutOverrides,
  PayoutOverrideMap,
  setPayoutOverride,
  subscribePayoutOverrides,
} from "@/modules/admin/attendance-overrides";
import {
  AttendancePortalRole,
  AttendanceValue,
  buildUnifiedAttendanceRecords,
  computeAttendanceSummary,
  UnifiedAttendanceRecord,
} from "@/lib/attendance";
import { cn, exportToCsv } from "@/lib/utils";

type StatusFilter = "All" | "Present" | "Late" | "Absent";

interface AttendanceRecordsViewProps {
  role: AttendancePortalRole;
  /** Required for parent (linked child) & student (own name) */
  studentName?: string;
  /** Optional for tutor scoping */
  tutorName?: string;
  tutorId?: string;
  title?: string;
  subtitle?: string;
  hideHeader?: boolean;
}

export function AttendanceRecordsView({
  role,
  studentName,
  tutorName,
  tutorId,
  title,
  subtitle,
  hideHeader = false,
}: AttendanceRecordsViewProps) {
  const { accounts, lectures, markSlotAttendance } = usePlatformData();
  const [liveArchives, setLiveArchives] = useState<DailySessionResource[]>([]);
  const [payoutOverrides, setPayoutOverrides] = useState<PayoutOverrideMap>({});
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [studentFilter, setStudentFilter] = useState("ALL");
  const [teacherFilter, setTeacherFilter] = useState("ALL");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const sync = () => setLiveArchives(listDailySessionResources());
    sync();
    return subscribeDailySessionResources(sync);
  }, []);

  useEffect(() => {
    if (role !== "admin") return;
    const sync = () => setPayoutOverrides(loadPayoutOverrides());
    sync();
    return subscribePayoutOverrides(sync);
  }, [role]);

  const handleAdminStatusChange = (
    rec: UnifiedAttendanceRecord,
    nextStatus: AttendanceValue
  ) => {
    if (rec.id.startsWith("LEC-")) {
      const slotId = rec.id.slice(4);
      const lecture = lectures.find((l) =>
        l.slots.some((s) => s.id === slotId)
      );
      if (lecture) {
        markSlotAttendance(
          lecture.id,
          slotId,
          nextStatus,
          rec.note || `Updated by Admin to ${nextStatus}`
        );
      }
    } else if (rec.id.startsWith("LIVE-")) {
      const archiveId = rec.id.slice(5);
      updateArchiveAttendance(archiveId, nextStatus);
    }
    // Clear absent-payable override if record is no longer Absent
    if (nextStatus !== "Absent" && payoutOverrides[rec.id]) {
      setPayoutOverride(rec.id, false);
    }
  };

  const scopedRecords = useMemo(
    () =>
      buildUnifiedAttendanceRecords({
        role,
        lectures,
        liveArchives,
        accounts,
        studentName,
        tutorName,
        tutorId,
      }),
    [role, lectures, liveArchives, accounts, studentName, tutorName, tutorId]
  );

  // Teacher-wise breakdown for Admin (shows conducted lectures + student attendance per teacher)
  const teacherBreakdown = useMemo(() => {
    if (role !== "admin") return [];
    const byTeacher = new Map<
      string,
      {
        tutorName: string;
        total: number;
        present: number;
        late: number;
        absent: number;
        students: Set<string>;
      }
    >();
    scopedRecords.forEach((rec) => {
      const key = rec.tutorName || "Unassigned";
      const existing = byTeacher.get(key) ?? {
        tutorName: key,
        total: 0,
        present: 0,
        late: 0,
        absent: 0,
        students: new Set<string>(),
      };
      existing.total += 1;
      if (rec.status === "Present") existing.present += 1;
      else if (rec.status === "Late") existing.late += 1;
      else existing.absent += 1;
      existing.students.add(rec.studentName);
      byTeacher.set(key, existing);
    });
    return Array.from(byTeacher.values())
      .map((item) => ({
        tutorName: item.tutorName,
        total: item.total,
        present: item.present,
        late: item.late,
        absent: item.absent,
        studentList: Array.from(item.students).sort(),
        ratePercent:
          item.total > 0
            ? Math.round(((item.present + item.late) / item.total) * 100)
            : 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [role, scopedRecords]);

  const teacherOptions = useMemo(
    () => Array.from(new Set(scopedRecords.map((r) => r.tutorName))).sort(),
    [scopedRecords]
  );

  const studentOptions = useMemo(() => {
    const base =
      role === "admin" && teacherFilter !== "ALL"
        ? scopedRecords.filter((r) => r.tutorName === teacherFilter)
        : scopedRecords;
    return Array.from(new Set(base.map((r) => r.studentName))).sort();
  }, [role, scopedRecords, teacherFilter]);

  const entityFiltered = useMemo(() => {
    let list = scopedRecords;
    if (role === "admin" && teacherFilter !== "ALL") {
      list = list.filter((r) => r.tutorName === teacherFilter);
    }
    if ((role === "admin" || role === "tutor") && studentFilter !== "ALL") {
      list = list.filter((r) => r.studentName === studentFilter);
    }
    return list;
  }, [role, scopedRecords, teacherFilter, studentFilter]);

  const summary = useMemo(
    () => computeAttendanceSummary(entityFiltered),
    [entityFiltered]
  );

  const visibleRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entityFiltered.filter((r) => {
      if (statusFilter !== "All" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.studentName.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.tutorName.toLowerCase().includes(q) ||
        r.note.toLowerCase().includes(q)
      );
    });
  }, [entityFiltered, statusFilter, query]);

  const showTeacherSelector = role === "admin" && teacherOptions.length > 0;
  const showStudentSelector =
    (role === "admin" || role === "tutor") && studentOptions.length > 0;

  const handleExportCsv = () => {
    if (visibleRecords.length === 0) return;
    const prefix =
      role === "parent" || role === "student"
        ? (studentName ?? "student").toLowerCase().replace(/\s+/g, "-")
        : role;
    exportToCsv(
      `${prefix}-attendance-records.csv`,
      [
        "Student",
        "Tutor / Teacher",
        "Date",
        "Time (IST)",
        "Subject",
        "Lecture / Session",
        "Status",
        "Source",
        "Notes",
      ],
      visibleRecords.map((r) => [
        r.studentName,
        r.tutorName,
        r.date,
        r.timeIST,
        r.subject,
        r.title,
        r.status,
        r.source,
        r.note,
      ])
    );
  };

  const defaultTitle =
    role === "admin"
      ? "Teacher & Student Attendance Records"
      : role === "tutor"
        ? "Assigned Students Attendance"
        : role === "parent"
          ? `Attendance Records · ${studentName ?? "Child"}`
          : "My Attendance Records";

  const defaultSubtitle =
    role === "admin"
      ? "Click any teacher card to see their exact lectures, students, and attendance totals."
      : role === "tutor"
        ? "Attendance synced from your classes & lectures for your assigned students."
        : "Synced automatically from live classrooms and tutor lecture logs.";

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      {!hideHeader && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#141226]">
              <CalendarCheck2 className="h-4 w-4 text-emerald-600" />
              {title ?? defaultTitle} ({visibleRecords.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {subtitle ?? defaultSubtitle}
            </p>
          </div>
          {visibleRecords.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5 text-[#0EA5E9]" />
              Export CSV
            </button>
          )}
        </div>
      )}

      {/* Teacher-wise Summary Cards (Admin only) */}
      {role === "admin" && teacherBreakdown.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              <UserCheck className="h-3.5 w-3.5 text-[#4F46E5]" />
              Teacher-wise Attendance Breakdown
            </h3>
            {teacherFilter !== "ALL" && (
              <button
                type="button"
                onClick={() => {
                  setTeacherFilter("ALL");
                  setStudentFilter("ALL");
                }}
                className="text-[11px] font-bold text-[#4F46E5] hover:underline"
              >
                Show all teachers
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {teacherBreakdown.map((t) => {
              const active = teacherFilter === t.tutorName;
              return (
                <button
                  key={t.tutorName}
                  type="button"
                  onClick={() => {
                    setTeacherFilter(active ? "ALL" : t.tutorName);
                    setStudentFilter("ALL");
                  }}
                  className={cn(
                    "rounded-xl border p-3.5 text-left transition-all",
                    active
                      ? "border-[#4F46E5] bg-indigo-50/70 ring-1 ring-[#4F46E5]/30"
                      : "border-slate-200 bg-slate-50/50 hover:border-indigo-200 hover:bg-white"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-extrabold text-[#141226]">
                      {t.tutorName}
                    </span>
                    <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-extrabold text-emerald-800 tabular-nums">
                      {t.ratePercent}%
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600 tabular-nums">
                    <strong>{t.total}</strong> lecture{t.total === 1 ? "" : "s"}{" "}
                    · <span className="text-emerald-700">{t.present}P</span> ·{" "}
                    <span className="text-amber-700">{t.late}L</span> ·{" "}
                    <span className="text-[#F05232]">{t.absent}A</span>
                  </p>
                  <p className="mt-1 truncate text-[10.5px] text-slate-500">
                    Students: {t.studentList.join(", ")}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Compact Summary Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Attendance Rate
          </span>
          <p className="mt-0.5 text-xl font-extrabold text-[#141226] tabular-nums">
            {summary.ratePercent !== null ? `${summary.ratePercent}%` : "—"}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-3.5 py-2.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
            Present
          </span>
          <p className="mt-0.5 text-xl font-extrabold text-emerald-900 tabular-nums">
            {summary.present}
          </p>
        </div>
        <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 px-3.5 py-2.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
            Late
          </span>
          <p className="mt-0.5 text-xl font-extrabold text-amber-900 tabular-nums">
            {summary.late}
          </p>
        </div>
        <div className="rounded-xl border border-rose-200/80 bg-rose-50/60 px-3.5 py-2.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#F05232]">
            Absent
          </span>
          <p className="mt-0.5 text-xl font-extrabold text-rose-900 tabular-nums">
            {summary.absent}
          </p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["All", "Present", "Late", "Absent"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-[11px] font-bold transition-colors",
                statusFilter === status
                  ? "bg-[#141226] text-white"
                  : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              )}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {showTeacherSelector && (
            <label className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/60 px-2.5 py-1.5 text-xs">
              <UserCheck className="h-3.5 w-3.5 text-[#4F46E5]" />
              <select
                aria-label="Filter attendance by teacher"
                value={teacherFilter}
                onChange={(e) => {
                  setTeacherFilter(e.target.value);
                  setStudentFilter("ALL");
                }}
                className="bg-transparent text-xs font-semibold text-slate-800 outline-none"
              >
                <option value="ALL">
                  All Teachers ({teacherOptions.length})
                </option>
                {teacherOptions.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          )}

          {showStudentSelector && (
            <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs">
              <GraduationCap className="h-3.5 w-3.5 text-[#0EA5E9]" />
              <select
                aria-label="Filter attendance by student"
                value={studentFilter}
                onChange={(e) => setStudentFilter(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-700 outline-none"
              >
                <option value="ALL">
                  All Students ({studentOptions.length})
                </option>
                {studentOptions.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="relative min-w-0 flex-1 sm:w-52 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lecture, note..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none focus:border-[#4F46E5] focus:bg-white"
            />
          </div>
        </div>
      </div>

      {/* Records List */}
      {visibleRecords.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center text-xs text-slate-500">
          No {statusFilter === "All" ? "" : `${statusFilter} `}attendance
          records found
          {teacherFilter !== "ALL" ? ` for ${teacherFilter}` : ""}
          {studentFilter !== "ALL"
            ? ` · ${studentFilter}`
            : studentName
              ? ` for ${studentName}`
              : ""}
          .
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {visibleRecords.map((rec) => (
            <div
              key={rec.id}
              className={cn(
                "flex flex-wrap items-start justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs",
                rec.status === "Present"
                  ? "border-emerald-200/80 bg-emerald-50/50 text-emerald-950"
                  : rec.status === "Late"
                    ? "border-amber-200/80 bg-amber-50/60 text-amber-950"
                    : "border-rose-200/80 bg-rose-50/60 text-rose-950"
              )}
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <CheckCircle2
                    className={cn(
                      "h-3.5 w-3.5 shrink-0",
                      rec.status === "Present"
                        ? "text-emerald-600"
                        : rec.status === "Late"
                          ? "text-amber-600"
                          : "text-[#F05232]"
                    )}
                  />
                  <strong className="truncate">{rec.subject}</strong>
                  <span className="text-[11px] opacity-70 tabular-nums">
                    {rec.date} · {rec.timeIST} IST
                  </span>
                </div>

                {/* Explicit Teacher & Student Chips */}
                <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                  <span className="inline-flex items-center gap-1 rounded border border-sky-200/80 bg-white/85 px-1.5 py-0.5 font-bold text-[#0369A1]">
                    <GraduationCap className="h-3 w-3" />
                    Student: {rec.studentName}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded border border-indigo-200/80 bg-white/85 px-1.5 py-0.5 font-bold text-[#4338CA]">
                    <User className="h-3 w-3" />
                    Teacher: {rec.tutorName}
                  </span>
                </div>

                <p className="truncate text-[11px] opacity-85">
                  Lecture: {rec.title}
                </p>
                {rec.note && (
                  <p className="text-[11px] opacity-75">{rec.note}</p>
                )}
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1.5">
                {role === "admin" ? (
                  <select
                    aria-label={`Update attendance status for ${rec.studentName}`}
                    value={rec.status}
                    onChange={(e) =>
                      handleAdminStatusChange(
                        rec,
                        e.target.value as AttendanceValue
                      )
                    }
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold outline-none cursor-pointer",
                      rec.status === "Present"
                        ? "bg-emerald-600 text-white"
                        : rec.status === "Late"
                          ? "bg-amber-500 text-white"
                          : "bg-[#F05232] text-white"
                    )}
                  >
                    <option value="Present" className="bg-white text-slate-900">
                      Present
                    </option>
                    <option value="Late" className="bg-white text-slate-900">
                      Late
                    </option>
                    <option value="Absent" className="bg-white text-slate-900">
                      Absent
                    </option>
                  </select>
                ) : (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-extrabold",
                      rec.status === "Present"
                        ? "bg-emerald-600 text-white"
                        : rec.status === "Late"
                          ? "bg-amber-500 text-white"
                          : "bg-[#F05232] text-white"
                    )}
                  >
                    {rec.status}
                  </span>
                )}

                {role === "admin" && rec.status === "Absent" && (
                  <button
                    type="button"
                    onClick={() =>
                      setPayoutOverride(rec.id, !payoutOverrides[rec.id])
                    }
                    className={cn(
                      "rounded-lg border px-2 py-0.5 text-[10px] font-bold transition-colors",
                      payoutOverrides[rec.id]
                        ? "border-emerald-300 bg-emerald-600 text-white hover:bg-emerald-700"
                        : "border-amber-300 bg-white text-amber-800 hover:bg-amber-50"
                    )}
                  >
                    {payoutOverrides[rec.id]
                      ? "Pay Teacher ✓"
                      : "+ Pay Teacher"}
                  </button>
                )}

                <span className="text-[9.5px] font-semibold opacity-65">
                  {rec.source}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
