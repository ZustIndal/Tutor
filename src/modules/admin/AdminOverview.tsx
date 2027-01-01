"use client";

import React from "react";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarCheck2,
  CheckCircle2,
  GraduationCap,
  Link2,
  MessageSquare,
  ShieldCheck,
  UserCheck,
  Users,
  UserX,
} from "lucide-react";
import {
  LectureRequest,
  PtmRecord,
  RegisteredAccount,
  ResourceItem,
} from "@/types";
import { DailySessionResource } from "@/modules/classroom/session-archive";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/utils";

export type AdminTabId =
  | "overview"
  | "tutors"
  | "assignments"
  | "counsellor"
  | "attendance"
  | "sessions"
  | "resources"
  | "hub"
  | "alerts"
  | "directory";

interface AdminOverviewProps {
  accounts: RegisteredAccount[];
  lectures: LectureRequest[];
  ptms: PtmRecord[];
  resources: ResourceItem[];
  sessionArchives: DailySessionResource[];
  onNavigate: (tab: AdminTabId) => void;
}

export function AdminOverview({
  accounts,
  lectures,
  ptms,
  resources,
  sessionArchives,
  onNavigate,
}: AdminOverviewProps) {
  const pendingTutors = accounts.filter(
    (a) => a.role === "tutor" && a.status === "pending_approval"
  );
  const unassignedStudents = accounts.filter(
    (a) => a.role === "student" && !a.assignedTutorId
  );
  const pendingPtms = ptms.filter((p) => p.requestStatus === "Pending");
  const pendingResources = resources.filter((r) => r.status !== "Ready");

  const roleCounts = {
    tutor: accounts.filter((a) => a.role === "tutor").length,
    student: accounts.filter((a) => a.role === "student").length,
    parent: accounts.filter((a) => a.role === "parent").length,
    admin: accounts.filter((a) => a.role === "admin").length,
  };
  const totalAccounts = Math.max(accounts.length, 1);

  const activeCoursesCount = accounts.filter(
    (s) =>
      s.role === "student" &&
      (Boolean(s.assignedTutorId) ||
        lectures.some(
          (l) =>
            l.status !== "Rejected" &&
            (l.studentName.toLowerCase() === s.name.toLowerCase() ||
              l.studentId === s.id)
        ))
  ).length;

  const recentSessions = sessionArchives.slice(0, 4);

  return (
    <div className="space-y-5">
      {/* Row 0: Pending Virtual PTM Requests Banner (if any) */}
      {pendingPtms.length > 0 && (
        <section className="flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50/70 p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
              <MessageSquare className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                {pendingPtms.length} PTM Request
                {pendingPtms.length === 1 ? "" : "s"} Waiting for Counsellor
                Confirmation
              </h2>
              <p className="text-xs text-amber-900">
                Latest: <strong>{pendingPtms[0].parentName}</strong> for{" "}
                {pendingPtms[0].studentName} ({pendingPtms[0].subject} ·{" "}
                {pendingPtms[0].meetingDate} {pendingPtms[0].meetingTimeIST} IST)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("counsellor")}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#141226] px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            Open Counsellor &amp; PTM
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>
      )}

      {/* Row 1: Action Queues (3 clean columns) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Pending Tutor Approvals */}
        <section className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#141226]">
              <ShieldCheck className="h-4 w-4 text-amber-600" />
              Tutor Approvals
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("tutors")}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4F46E5] hover:underline"
            >
              View all <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          {pendingTutors.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
              <CheckCircle2 className="h-7 w-7 text-emerald-500" />
              <p className="mt-1.5 text-xs font-semibold text-slate-600">
                All educator applications reviewed
              </p>
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              {pendingTutors.slice(0, 3).map((tutor) => (
                <div
                  key={tutor.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-amber-200/70 bg-amber-50/50 px-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">
                      {tutor.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-600">
                      {tutor.subjects?.join(", ") || "General"} ·{" "}
                      {tutor.timezone}
                    </p>
                  </div>
                  <StatusBadge label="Pending Approval" />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Unassigned Students Queue */}
        <section className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#141226]">
              <Link2 className="h-4 w-4 text-[#0EA5E9]" />
              Unassigned Students
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("assignments")}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4F46E5] hover:underline"
            >
              Manage <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          {unassignedStudents.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
              <UserCheck className="h-7 w-7 text-emerald-500" />
              <p className="mt-1.5 text-xs font-semibold text-slate-600">
                Every student has an assigned teacher
              </p>
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              {unassignedStudents.slice(0, 3).map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-sky-200/70 bg-sky-50/50 px-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">
                      {student.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-600">
                      {student.grade ?? "Enrolled"} · {student.timezone}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                    <UserX className="h-3 w-3" />
                    Unassigned
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Pending Resource Reviews */}
        <section className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#141226]">
              <BookOpenCheck className="h-4 w-4 text-[#F05232]" />
              Resource Pipeline
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("resources")}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4F46E5] hover:underline"
            >
              Review <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          {pendingResources.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
              <CheckCircle2 className="h-7 w-7 text-emerald-500" />
              <p className="mt-1.5 text-xs font-semibold text-slate-600">
                All study resources approved &amp; ready
              </p>
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              {pendingResources.slice(0, 3).map((res) => (
                <div
                  key={res.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-slate-50/70 px-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">
                      {res.title}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {res.subject} · {res.grade}
                    </p>
                  </div>
                  <StatusBadge label={res.status} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Row 2: Live Session Records + Account Breakdown */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#141226]">
              <CalendarCheck2 className="h-4 w-4 text-[#4F46E5]" />
              Recent Live Session Records
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("sessions")}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4F46E5] hover:underline"
            >
              Open archive <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          {recentSessions.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              No archived live classrooms yet. Completed sessions appear here
              automatically.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {recentSessions.map((rec) => {
                const attendance = rec.studentAttendance ?? "Present";
                return (
                  <div
                    key={rec.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-slate-900">
                        {rec.subject} · {rec.topic}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 tabular-nums">
                        {rec.tutorName} → {rec.studentName} · {rec.sessionDate}{" "}
                        · {rec.sessionTimeIST} IST
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-lg bg-white px-2 py-0.5 text-[10.5px] font-semibold text-slate-600 border border-slate-200 tabular-nums">
                        {rec.pageCount} pg
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-extrabold",
                          attendance === "Present"
                            ? "bg-emerald-600 text-white"
                            : attendance === "Late"
                              ? "bg-amber-500 text-white"
                              : "bg-[#F05232] text-white"
                        )}
                      >
                        {attendance}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#141226]">
              <Users className="h-4 w-4 text-emerald-600" />
              Platform Directory Split
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("directory")}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4F46E5] hover:underline"
            >
              Directory <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {[
              {
                label: "Students",
                count: roleCounts.student,
                sub: `${activeCoursesCount} with ongoing course`,
                bar: "bg-[#0EA5E9]",
              },
              {
                label: "Tutors",
                count: roleCounts.tutor,
                sub: `${pendingTutors.length} pending review`,
                bar: "bg-[#4F46E5]",
              },
              {
                label: "Parents",
                count: roleCounts.parent,
                sub: "Linked family accounts",
                bar: "bg-emerald-500",
              },
              {
                label: "Admins",
                count: roleCounts.admin,
                sub: "Operations governance",
                bar: "bg-amber-500",
              },
            ].map((row) => {
              const pct = Math.round((row.count / totalAccounts) * 100);
              return (
                <div key={row.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-900">
                        {row.label}
                      </span>
                      <span className="ml-2 text-[11px] text-slate-400">
                        {row.sub}
                      </span>
                    </div>
                    <span className="font-extrabold text-slate-900 tabular-nums">
                      {row.count}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={cn("h-full rounded-full", row.bar)}
                      style={{ width: `${Math.max(pct, row.count > 0 ? 6 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/50 px-3 py-2 text-[11px] text-[#4338CA]">
            <GraduationCap className="h-4 w-4 shrink-0" />
            <span>
              Total registered accounts:{" "}
              <strong className="tabular-nums">{accounts.length}</strong>
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
