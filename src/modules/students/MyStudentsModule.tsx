"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck2,
  CalendarClock,
  FilePlus2,
  GraduationCap,
  Mail,
  Search,
  Video,
} from "lucide-react";
import { usePlatformData } from "@/components/providers/PlatformProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import { getClassroomSessionUrl } from "@/modules/classroom/classroom-signaling";
import {
  DailySessionResource,
  listDailySessionResources,
  subscribeDailySessionResources,
} from "@/modules/classroom/session-archive";
import {
  buildUnifiedAttendanceRecords,
  computeAttendanceSummary,
} from "@/lib/attendance";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";

const ShareNoteModal = dynamic(
  () => import("@/modules/notes/ShareNoteModal").then((m) => m.ShareNoteModal),
  { ssr: false }
);

export function MyStudentsModule() {
  const { accounts, classrooms, currentAccount, lectures, homework } =
    usePlatformData();
  const [query, setQuery] = useState("");
  const [shareStudentId, setShareStudentId] = useState<string | null>(null);
  const [liveArchives, setLiveArchives] = useState<DailySessionResource[]>([]);

  useEffect(() => {
    const sync = () => setLiveArchives(listDailySessionResources());
    sync();
    return subscribeDailySessionResources(sync);
  }, []);

  const activeTutor = useMemo(() => {
    if (currentAccount?.role === "tutor") return currentAccount;
    return accounts.find((a) => a.role === "tutor" && a.status === "active");
  }, [accounts, currentAccount]);

  const myStudents = useMemo(() => {
    if (!activeTutor) return [];
    const q = query.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (acc.role !== "student") return false;
      if (acc.assignedTutorId !== activeTutor.id) return false;
      if (!q) return true;
      return (
        acc.name.toLowerCase().includes(q) ||
        acc.email.toLowerCase().includes(q) ||
        (acc.assignedSubject?.toLowerCase().includes(q) ?? false) ||
        (acc.grade?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [accounts, activeTutor, query]);

  const getRoomForStudent = (studentName: string) =>
    classrooms.find(
      (r) => r.studentName.toLowerCase() === studentName.toLowerCase()
    ) ?? classrooms[0];

  return (
    <div className="space-y-5">
      <PageHeader
        section="Educator Roster"
        title="My Students"
        subtitle={`Students assigned to ${activeTutor?.name ?? "you"} by Academic Admin (/admin → Assignments).`}
        actions={
          <div className="relative min-w-0 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search assigned student..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-[#4F46E5]"
            />
          </div>
        }
      />

      {myStudents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
          <GraduationCap className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-sm font-extrabold text-[#141226]">
            No students assigned yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
            Once an Admin assigns students to{" "}
            <strong>{activeTutor?.name ?? "your account"}</strong> in{" "}
            <strong>/admin → Assignments</strong>, they will appear right here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {myStudents.map((student) => {
            const lectureCount = lectures
              .filter(
                (l) => l.studentName.toLowerCase() === student.name.toLowerCase()
              )
              .reduce((sum, l) => sum + l.slots.length, 0);
            const pendingHw = homework.filter(
              (h) =>
                h.studentName.toLowerCase() === student.name.toLowerCase() &&
                (h.status === "Assigned" ||
                  h.status === "Overdue" ||
                  h.status === "Submitted")
            ).length;
            const attSummary = computeAttendanceSummary(
              buildUnifiedAttendanceRecords({
                role: "student",
                lectures,
                liveArchives,
                accounts,
                studentName: student.name,
              })
            );
            const studentRoom = getRoomForStudent(student.name);
            const roomHref = getClassroomSessionUrl(
              studentRoom?.roomCode ?? "ARC-8841-LIVE",
              studentRoom?.date,
              studentRoom?.startTimeIST
            );

            return (
              <article
                key={student.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-50 border border-sky-200 text-sm font-extrabold text-[#0284C7]">
                        {student.initials}
                      </span>
                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-extrabold text-[#141226]">
                          {student.name}
                        </h2>
                        <p className="flex items-center gap-1 truncate text-xs text-slate-500">
                          <Mail className="h-3 w-3 shrink-0" />
                          <span className="truncate">{student.email}</span>
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-[#4338CA] border border-indigo-200 shrink-0">
                      {student.timezone}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                      {student.grade ?? "Enrolled"}
                    </span>
                    <span className="rounded-lg bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                      {student.assignedSubject ?? "General"}
                    </span>
                    <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-slate-600 tabular-nums">
                      {lectureCount} slots
                    </span>
                    <span className="rounded-lg bg-amber-50 px-2 py-0.5 text-amber-800 tabular-nums">
                      {pendingHw} active HW
                    </span>
                  </div>

                  {/* Student Attendance Summary Strip */}
                  <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2 text-[11px]">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <CalendarCheck2
                        className={cn(
                          "h-3.5 w-3.5 shrink-0",
                          attSummary.ratePercent !== null &&
                            attSummary.ratePercent >= 75
                            ? "text-emerald-600"
                            : attSummary.total > 0
                              ? "text-amber-600"
                              : "text-slate-400"
                        )}
                      />
                      <span className="font-bold text-slate-800 tabular-nums">
                        {attSummary.ratePercent !== null
                          ? `${attSummary.ratePercent}%`
                          : "—"}
                      </span>
                      <span className="truncate text-slate-500 tabular-nums">
                        {attSummary.total > 0
                          ? `(${attSummary.present}P · ${attSummary.late}L · ${attSummary.absent}A)`
                          : "No attendance logged"}
                      </span>
                    </div>
                    <Link
                      href="/notes?tab=attendance"
                      className="shrink-0 font-bold text-[#4F46E5] hover:underline"
                    >
                      Details →
                    </Link>
                  </div>

                  {student.parentEmail && (
                    <p className="mt-2.5 text-[11px] text-slate-500">
                      Guardian: <strong className="text-slate-700">{student.parentEmail}</strong>
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
                  <button
                    type="button"
                    onClick={() => setShareStudentId(student.id)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#4F46E5] px-3 py-2 text-xs font-bold text-white hover:bg-[#4338CA]"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" />
                    Share Note / PDF
                  </button>

                  <Link
                    href={roomHref}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <Video className="h-3.5 w-3.5 text-[#FF6B4A]" />
                    Class
                  </Link>

                  <Link
                    href="/lectures"
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
                    title="View Lectures Schedule"
                    aria-label={`View schedule for ${student.name}`}
                  >
                    <CalendarClock className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ShareNoteModal
        open={Boolean(shareStudentId)}
        onClose={() => setShareStudentId(null)}
        defaultStudentId={shareStudentId ?? undefined}
      />
    </div>
  );
}
