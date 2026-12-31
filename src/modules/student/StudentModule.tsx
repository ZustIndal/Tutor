"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BookOpen,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
  GraduationCap,
  PlayCircle,
  Video,
} from "lucide-react";
import dynamic from "next/dynamic";
import { HomeworkItem, ResourceItem } from "@/types";
import {
  usePlatformData,
  useToasts,
} from "@/components/providers/PlatformProvider";
import { RolePortalLayout } from "@/components/shell/RolePortalLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TimezoneValue } from "@/components/ui/TimezoneValue";
import { getClassroomSessionUrl } from "@/modules/classroom/classroom-signaling";
import { AttendanceRecordsView } from "@/modules/attendance/AttendanceRecordsView";
import { cn } from "@/lib/utils";

const SubmitHomeworkModal = dynamic(
  () =>
    import("@/modules/student/SubmitHomeworkModal").then(
      (m) => m.SubmitHomeworkModal
    ),
  { ssr: false }
);
const StudentRecordingsTab = dynamic(
  () =>
    import("@/modules/student/StudentRecordingsTab").then(
      (m) => m.StudentRecordingsTab
    ),
  { ssr: false }
);
const StudentNotesTab = dynamic(
  () =>
    import("@/modules/student/StudentNotesTab").then((m) => m.StudentNotesTab),
  { ssr: false }
);

type StudentTab =
  | "classes"
  | "attendance"
  | "homework"
  | "resources"
  | "notes"
  | "recordings";

export const StudentModule = React.memo(function StudentModule() {
  const {
    accounts,
    classrooms,
    currentAccount,
    lectures,
    homework,
    resources,
    submitStudentHomework,
  } = usePlatformData();
  const { addToast } = useToasts();

  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<StudentTab>("classes");
  const [submittingHomework, setSubmittingHomework] =
    useState<HomeworkItem | null>(null);
  const [previewResource, setPreviewResource] = useState<ResourceItem | null>(
    null
  );

  useEffect(() => {
    const tabParam = searchParams.get("tab") as StudentTab | null;
    if (
      tabParam &&
      [
        "classes",
        "attendance",
        "homework",
        "resources",
        "notes",
        "recordings",
      ].includes(tabParam)
    ) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const studentAccount = useMemo(() => {
    if (currentAccount?.role === "student") return currentAccount;
    return (
      accounts.find((a) => a.role === "student" && a.status === "active") ??
      accounts.find((a) => a.role === "student")
    );
  }, [accounts, currentAccount]);

  const studentName = studentAccount?.name ?? "Aarav Sharma";

  const studentRoom = useMemo(
    () =>
      classrooms.find(
        (r) => r.studentName.toLowerCase() === studentName.toLowerCase()
      ) ??
      classrooms[0] ?? {
        id: "RM-FALLBACK",
        roomCode: "ARC-8841-LIVE",
        studentId: studentAccount?.id ?? "STU-8841",
        studentName,
        tutorName: studentAccount?.assignedTutorName ?? "Dr. Ananya Rao",
        subject: studentAccount?.assignedSubject ?? "Mathematics",
        topic: "1-on-1 Live Coaching",
        date: "2026-12-29",
        startTimeIST: "19:30",
        studentTimezone: studentAccount?.timezone ?? "IST",
        status: "Scheduled" as const,
        whiteboardReady: true,
        avChecked: true,
        participants: 2,
        passcode: "8841",
        waitingRoomEnabled: true,
        encryptionLabel: "DTLS-SRTP · E2EE Verified",
      },
    [classrooms, studentName, studentAccount]
  );

  const studentLectures = useMemo(() => {
    const exact = lectures.filter(
      (l) => l.studentName.toLowerCase() === studentName.toLowerCase()
    );
    return exact.length > 0 ? exact : lectures.slice(0, 2);
  }, [lectures, studentName]);

  const isCohortFallbackLectures = useMemo(
    () =>
      lectures.every(
        (l) => l.studentName.toLowerCase() !== studentName.toLowerCase()
      ),
    [lectures, studentName]
  );

  const studentHomework = useMemo(() => {
    const exact = homework.filter(
      (h) => h.studentName.toLowerCase() === studentName.toLowerCase()
    );
    return exact.length > 0 ? exact : homework;
  }, [homework, studentName]);

  const readyResources = useMemo(
    () => resources.filter((r) => r.status === "Ready"),
    [resources]
  );

  const metrics = useMemo(() => {
    const upcomingSlots = studentLectures.reduce(
      (sum, lec) => sum + lec.slots.filter((s) => s.status !== "Rejected").length,
      0
    );
    const pendingHomework = studentHomework.filter(
      (h) => h.status === "Assigned" || h.status === "Overdue"
    ).length;
    return {
      upcomingSlots,
      pendingHomework,
      readyResources: readyResources.length,
    };
  }, [studentLectures, studentHomework, readyResources]);

  const handleDownloadResource = (res: ResourceItem) => {
    addToast({
      title: `Opened "${res.title}"`,
      description: `${res.attachmentName ?? `${res.id}.pdf`} ready in your study folder.`,
      variant: "success",
    });
    setPreviewResource(res);
  };

  return (
    <RolePortalLayout portalRole="student">
      <div className="space-y-6">
        <PageHeader
          eyebrow="Student Learning Workspace"
          eyebrowColorClass="text-[#0EA5E9]"
          title={`Welcome back, ${studentName}`}
          subtitle={
            <span>
              {studentAccount?.grade ?? "Grade 11"} · Primary timezone{" "}
              <strong className="text-slate-800">
                {studentAccount?.timezone ?? "EST"}
              </strong>
              {isCohortFallbackLectures
                ? " · Showing active cohort sample schedule"
                : ""}
            </span>
          }
          actions={
            <>
              <Link
                href={getClassroomSessionUrl(
                  studentRoom.roomCode,
                  studentRoom.date,
                  studentRoom.startTimeIST
                )}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#F05232]"
              >
                <Video className="h-3.5 w-3.5" />
                Join Classroom (PIN {studentRoom.passcode ?? "8841"})
              </Link>
              <Link
                href="/hub"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#0EA5E9]" />
                Resource Hub
              </Link>
            </>
          }
        />

        {/* KPI Cards */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Upcoming Live Sessions</span>
              <CalendarClock className="h-4 w-4 text-[#0EA5E9]" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
              {metrics.upcomingSlots}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Converted live in header timezone
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Homework To Submit</span>
              <ClipboardCheck className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
              {metrics.pendingHomework}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Assigned or overdue worksheets
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Ready Study Materials</span>
              <GraduationCap className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
              {metrics.readyResources}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Approved notes &amp; practice tests
            </p>
          </div>
        </section>

        {/* Sub-navigation tabs */}
        <div
          role="tablist"
          aria-label="Student Portal Sections"
          className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "classes"}
            onClick={() => setActiveTab("classes")}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors",
              activeTab === "classes"
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            )}
          >
            <CalendarClock className="h-4 w-4" />
            My Classes ({metrics.upcomingSlots})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "attendance"}
            onClick={() => setActiveTab("attendance")}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors",
              activeTab === "attendance"
                ? "bg-[#141226] text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            )}
          >
            <CalendarCheck2 className="h-4 w-4" />
            Attendance
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "homework"}
            onClick={() => setActiveTab("homework")}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors",
              activeTab === "homework"
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            )}
          >
            <FileCheck2 className="h-4 w-4" />
            Homework &amp; Grades ({studentHomework.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "resources"}
            onClick={() => setActiveTab("resources")}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors",
              activeTab === "resources"
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            )}
          >
            <BookOpen className="h-4 w-4" />
            Study Library ({readyResources.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "notes"}
            onClick={() => setActiveTab("notes")}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors",
              activeTab === "notes"
                ? "bg-[#141226] text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            )}
          >
            <FileText className="h-4 w-4" />
            Notes &amp; Session Records
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "recordings"}
            onClick={() => setActiveTab("recordings")}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors",
              activeTab === "recordings"
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            )}
          >
            <PlayCircle className="h-4 w-4" />
            Recordings
          </button>
        </div>

        {/* CLASSES TAB */}
        {activeTab === "classes" && (
          <div className="space-y-4">
            {studentLectures.map((lec) => (
              <section
                key={lec.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-[#0EA5E9]">
                        {lec.subject}
                      </span>
                      <StatusBadge label={lec.status} />
                    </div>
                    <h2 className="mt-1.5 text-base font-extrabold text-slate-900">
                      {lec.courseName}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Tutor: <strong className="text-slate-700">{lec.respondedBy}</strong> ·{" "}
                      {lec.preferredTimings.occurrence}
                    </p>
                  </div>

                  <Link
                    href={getClassroomSessionUrl(
                      studentRoom.roomCode,
                      lec.startDate || studentRoom.date,
                      lec.preferredTimings.timeIST || studentRoom.startTimeIST
                    )}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-[#4F46E5]" />
                    Enter Classroom
                  </Link>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {lec.slots.map((slot) => (
                    <div
                      key={slot.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                          Session #{slot.sessionNumber} · {slot.durationMins}m
                        </span>
                        <StatusBadge label={slot.status} />
                      </div>
                      <p className="mt-1.5 text-xs font-bold text-slate-900">
                        {slot.topic}
                      </p>
                      <div className="mt-2 text-xs">
                        <TimezoneValue
                          dateISO={slot.date}
                          timeIST={slot.timeIST}
                          studentTimezone={lec.studentTimezone}
                        />
                      </div>
                      {slot.attendance && (
                        <div className="mt-2.5 flex items-center gap-1.5 border-t border-slate-200/80 pt-2 text-[11px] text-slate-600">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span>
                            Attendance: <strong>{slot.attendance}</strong>
                            {slot.sessionSummary ? ` — ${slot.sessionSummary}` : ""}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* HOMEWORK TAB */}
        {activeTab === "homework" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {studentHomework.map((hw) => {
              const canSubmit = hw.status === "Assigned" || hw.status === "Overdue";
              return (
                <article
                  key={hw.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
                >
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <span className="rounded-lg bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-[#F05232]">
                        {hw.subject}
                      </span>
                      <StatusBadge label={hw.status} />
                    </div>
                    <h3 className="mt-2 text-sm font-extrabold text-slate-900">
                      {hw.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {hw.courseName} · Due{" "}
                      <span className="font-semibold text-slate-700 tabular-nums">
                        {hw.dueDate}
                      </span>
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                      {hw.instructions}
                    </p>

                    {hw.submissionSummary && (
                      <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900">
                        <p className="font-bold">Your Submission</p>
                        <p className="mt-0.5">{hw.submissionSummary}</p>
                      </div>
                    )}

                    {hw.status === "Graded" && hw.score !== undefined && (
                      <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs text-slate-800">
                        <p className="font-extrabold text-[#0EA5E9] tabular-nums">
                          Score: {hw.score}/100
                        </p>
                        {hw.feedbackNote && (
                          <p className="mt-0.5 text-slate-600">{hw.feedbackNote}</p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <span className="truncate text-[11px] font-medium text-slate-500">
                      {hw.attachmentLabel}
                    </span>

                    {canSubmit ? (
                      <button
                        type="button"
                        onClick={() => setSubmittingHomework(hw)}
                        className="shrink-0 rounded-xl bg-[#4F46E5] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#F05232]"
                      >
                        Submit Work
                      </button>
                    ) : (
                      <span className="shrink-0 text-[11px] font-bold text-emerald-700">
                        {hw.status === "Graded" ? "Graded & Returned" : "Awaiting Grading"}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* RESOURCES TAB */}
        {activeTab === "resources" && (
          <div className="space-y-4">
            {previewResource && (
              <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-extrabold text-[#0EA5E9]">
                      Studying Now: {previewResource.title}
                    </p>
                    <p className="mt-1 text-slate-700 leading-relaxed">
                      {previewResource.contentPreview}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewResource(null)}
                    className="font-bold text-slate-500 hover:text-slate-800"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {readyResources.map((res) => (
                <article
                  key={res.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                        {res.subject} · {res.type}
                      </span>
                      <StatusBadge label={res.status} />
                    </div>
                    <h3 className="mt-2 text-sm font-extrabold text-slate-900">
                      {res.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {res.chapter} · {res.grade}
                    </p>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                      {res.contentPreview}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-[11px] text-slate-400">
                      {res.source}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDownloadResource(res)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
                    >
                      <Download className="h-3.5 w-3.5 text-[#0EA5E9]" />
                      Study / Preview
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* ATTENDANCE TAB */}
        {activeTab === "attendance" && (
          <AttendanceRecordsView role="student" studentName={studentName} />
        )}

        {/* NOTES & PDFS TAB */}
        {activeTab === "notes" && (
          <StudentNotesTab
            studentName={studentName}
            studentId={studentAccount?.id}
          />
        )}

        {/* RECORDINGS TAB */}
        {activeTab === "recordings" && (
          <StudentRecordingsTab studentRoomCode={studentRoom.roomCode} />
        )}
      </div>

      <SubmitHomeworkModal
        item={submittingHomework}
        onClose={() => setSubmittingHomework(null)}
        onSubmit={submitStudentHomework}
      />
    </RolePortalLayout>
  );
});
