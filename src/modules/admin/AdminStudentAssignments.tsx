"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Link2,
  Search,
  Unlink,
  UserCheck,
  UserX,
} from "lucide-react";
import { LectureRequest, RegisteredAccount } from "@/types";
import { cn } from "@/lib/utils";

interface AdminStudentAssignmentsProps {
  accounts: RegisteredAccount[];
  lectures: LectureRequest[];
  onAssign: (studentId: string, tutorId: string | null, subject?: string) => void;
}

type AssignmentFilter =
  | "all"
  | "assigned"
  | "unassigned"
  | "ongoing"
  | "id_only";

export function AdminStudentAssignments({
  accounts,
  lectures,
  onAssign,
}: AdminStudentAssignmentsProps) {
  const activeTutors = useMemo(
    () => accounts.filter((a) => a.role === "tutor" && a.status === "active"),
    [accounts]
  );

  const students = useMemo(
    () => accounts.filter((a) => a.role === "student"),
    [accounts]
  );

  const enrichedStudents = useMemo(() => {
    return students.map((student) => {
      const studentLectures = lectures.filter(
        (l) =>
          l.studentName.toLowerCase() === student.name.toLowerCase() ||
          l.studentId === student.id
      );
      const totalSlots = studentLectures.reduce(
        (sum, l) => sum + l.slots.length,
        0
      );
      const activeCourses = studentLectures.filter(
        (l) => l.status !== "Rejected"
      );
      const hasOngoingCourse =
        activeCourses.length > 0 || Boolean(student.assignedTutorId);

      return {
        student,
        totalSlots,
        courseNames: activeCourses.map((l) => l.courseName),
        hasOngoingCourse,
        isAssigned: Boolean(student.assignedTutorId),
      };
    });
  }, [students, lectures]);

  const stats = useMemo(() => {
    const total = enrichedStudents.length;
    const assigned = enrichedStudents.filter((s) => s.isAssigned).length;
    const unassigned = total - assigned;
    const ongoing = enrichedStudents.filter((s) => s.hasOngoingCourse).length;
    const idOnly = total - ongoing;
    return { total, assigned, unassigned, ongoing, idOnly };
  }, [enrichedStudents]);

  const [filter, setFilter] = useState<AssignmentFilter>("all");
  const [query, setQuery] = useState("");
  const [draftTutors, setDraftTutors] = useState<Record<string, string>>({});
  const [draftSubjects, setDraftSubjects] = useState<Record<string, string>>({});
  const [savedBannerId, setSavedBannerId] = useState<string | null>(null);

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedStudents.filter((entry) => {
      if (filter === "assigned" && !entry.isAssigned) return false;
      if (filter === "unassigned" && entry.isAssigned) return false;
      if (filter === "ongoing" && !entry.hasOngoingCourse) return false;
      if (filter === "id_only" && entry.hasOngoingCourse) return false;
      if (!q) return true;
      const { student, courseNames } = entry;
      return (
        student.name.toLowerCase().includes(q) ||
        student.email.toLowerCase().includes(q) ||
        student.id.toLowerCase().includes(q) ||
        (student.assignedTutorName?.toLowerCase().includes(q) ?? false) ||
        (student.assignedSubject?.toLowerCase().includes(q) ?? false) ||
        courseNames.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [enrichedStudents, filter, query]);

  const handleSave = (student: RegisteredAccount) => {
    const tutorId =
      draftTutors[student.id] !== undefined
        ? draftTutors[student.id]
        : student.assignedTutorId ?? "";
    const subject =
      draftSubjects[student.id] !== undefined
        ? draftSubjects[student.id]
        : student.assignedSubject ?? "";

    onAssign(student.id, tutorId || null, subject);
    setSavedBannerId(student.id);
    window.setTimeout(() => {
      setSavedBannerId((prev) => (prev === student.id ? null : prev));
    }, 2000);
  };

  const filterOptions: Array<{
    id: AssignmentFilter;
    label: string;
    count: number;
    activeClass: string;
  }> = [
    {
      id: "all",
      label: "All",
      count: stats.total,
      activeClass: "bg-[#141226] text-white",
    },
    {
      id: "unassigned",
      label: "Unassigned",
      count: stats.unassigned,
      activeClass: "bg-amber-500 text-white",
    },
    {
      id: "assigned",
      label: "Assigned",
      count: stats.assigned,
      activeClass: "bg-emerald-600 text-white",
    },
    {
      id: "ongoing",
      label: "Ongoing Course",
      count: stats.ongoing,
      activeClass: "bg-[#4F46E5] text-white",
    },
    {
      id: "id_only",
      label: "ID Only",
      count: stats.idOnly,
      activeClass: "bg-[#0EA5E9] text-white",
    },
  ];

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      {/* Unified Header + Compact Filter Pills + Search */}
      <div className="space-y-3 border-b border-slate-100 pb-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-extrabold text-[#141226]">
              Student Assignments ({filteredStudents.length})
            </h2>
            <p className="text-xs text-slate-500">
              Assign verified teachers to students — updates sync immediately to
              Teacher &ldquo;My Students&rdquo; and Live Classrooms.
            </p>
          </div>
          <span className="shrink-0 text-[11px] font-semibold text-slate-500 tabular-nums">
            {activeTutors.length} active tutor
            {activeTutors.length === 1 ? "" : "s"} available
          </span>
        </div>

        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {filterOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={cn(
                  "rounded-xl px-3 py-1.5 text-xs font-bold transition-colors",
                  filter === opt.id
                    ? opt.activeClass
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                )}
              >
                {opt.label}{" "}
                <span className="tabular-nums opacity-75">({opt.count})</span>
              </button>
            ))}
          </div>

          <div className="relative min-w-0 lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search student, teacher, course..."
              className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-[#4F46E5]"
            />
          </div>
        </div>
      </div>

      {activeTutors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-amber-200 bg-amber-50 p-6 text-center text-xs text-amber-900">
          Approve at least one Tutor in <strong>Tutor Approvals</strong> before
          assigning students.
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center text-xs text-slate-500">
          No students match this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredStudents.map(
            ({
              student,
              totalSlots,
              courseNames,
              hasOngoingCourse,
              isAssigned,
            }) => {
              const selectedTutorId =
                draftTutors[student.id] !== undefined
                  ? draftTutors[student.id]
                  : student.assignedTutorId ?? "";
              const selectedSubject =
                draftSubjects[student.id] !== undefined
                  ? draftSubjects[student.id]
                  : student.assignedSubject ?? "";

              return (
                <article
                  key={student.id}
                  className={cn(
                    "rounded-2xl border bg-slate-50/40 p-4",
                    isAssigned
                      ? "border-indigo-200/80"
                      : "border-amber-200/80 bg-amber-50/20"
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-xs font-extrabold text-[#0284C7]">
                        {student.initials}
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-extrabold text-[#141226]">
                          {student.name}
                        </h3>
                        <p className="truncate text-[11px] text-slate-500 tabular-nums">
                          {student.grade ?? "Enrolled"} · {student.timezone} ·{" "}
                          {student.id} · Joined {student.createdAt}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[10px] font-bold",
                          hasOngoingCourse
                            ? "border-indigo-200 bg-indigo-50 text-[#4338CA]"
                            : "border-sky-200 bg-sky-50 text-[#0284C7]"
                        )}
                      >
                        {hasOngoingCourse ? "Ongoing Course" : "ID Only"}
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[10px] font-bold",
                          isAssigned
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-amber-200 bg-amber-50 text-amber-800"
                        )}
                      >
                        {isAssigned ? "Assigned" : "Unassigned"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
                    {isAssigned ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 font-semibold text-[#4338CA]">
                        <UserCheck className="h-3.5 w-3.5" />
                        <strong>{student.assignedTutorName}</strong>
                        {student.assignedSubject
                          ? ` · ${student.assignedSubject}`
                          : ""}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 font-semibold text-amber-800">
                        <UserX className="h-3.5 w-3.5" />
                        No teacher assigned yet
                      </span>
                    )}

                    {courseNames.length > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 font-medium text-slate-700">
                        <BookOpen className="h-3 w-3 text-[#4F46E5]" />
                        {courseNames[0]}
                        {totalSlots > 0 ? ` (${totalSlots} slots)` : ""}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`assign-tutor-${student.id}`}
                        className="block text-[11px] font-bold text-slate-600"
                      >
                        Teacher
                      </label>
                      <select
                        id={`assign-tutor-${student.id}`}
                        value={selectedTutorId}
                        onChange={(e) =>
                          setDraftTutors((prev) => ({
                            ...prev,
                            [student.id]: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-[#4F46E5]"
                      >
                        <option value="">-- Unassigned --</option>
                        {activeTutors.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.timezone})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor={`assign-subject-${student.id}`}
                        className="block text-[11px] font-bold text-slate-600"
                      >
                        Subject
                      </label>
                      <input
                        id={`assign-subject-${student.id}`}
                        type="text"
                        value={selectedSubject}
                        onChange={(e) =>
                          setDraftSubjects((prev) => ({
                            ...prev,
                            [student.id]: e.target.value,
                          }))
                        }
                        placeholder="e.g. AP Calculus"
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-[#4F46E5]"
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3">
                    {savedBannerId === student.id ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Saved &amp; synced to Teacher
                      </span>
                    ) : (
                      <span className="truncate text-[11px] text-slate-400">
                        {student.email}
                      </span>
                    )}

                    <div className="flex items-center gap-2">
                      {isAssigned && (
                        <button
                          type="button"
                          onClick={() => {
                            setDraftTutors((prev) => ({
                              ...prev,
                              [student.id]: "",
                            }));
                            onAssign(student.id, null);
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-[#F05232] hover:bg-rose-100"
                        >
                          <Unlink className="h-3.5 w-3.5" />
                          Unassign
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleSave(student)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#4338CA]"
                      >
                        <Link2 className="h-3.5 w-3.5" />
                        {isAssigned ? "Update" : "Assign Teacher"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            }
          )}
        </div>
      )}
    </section>
  );
}
