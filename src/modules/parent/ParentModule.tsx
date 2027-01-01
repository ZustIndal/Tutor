"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Award,
  CalendarCheck2,
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  Download,
  LayoutGrid,
  Megaphone,
  MessageSquareHeart,
  Sparkles,
  Star,
  UserCheck,
  Video,
} from "lucide-react";
import { usePlatformData } from "@/components/providers/PlatformProvider";
import { RolePortalLayout } from "@/components/shell/RolePortalLayout";
import { PortalSectionSidebar } from "@/components/shell/PortalSectionSidebar";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TimezoneValue } from "@/components/ui/TimezoneValue";
import { RequestPtmModal } from "@/modules/parent/RequestPtmModal";
import { RequestDemoModal } from "@/modules/parent/RequestDemoModal";
import { PtmStepTracker } from "@/modules/ptm/PtmStepTracker";
import { getPtmMeetingUrl, getPtmStage } from "@/lib/ptm-stage";
import { AttendanceRecordsView } from "@/modules/attendance/AttendanceRecordsView";
import {
  buildUnifiedAttendanceRecords,
  computeAttendanceSummary,
} from "@/lib/attendance";
import { GlobalNoticeboardView } from "@/modules/notifications/GlobalNoticeboardView";
import {
  loadGlobalNotifications,
  subscribeGlobalNotifications,
} from "@/modules/notifications/global-notifications-store";
import {
  DailySessionResource,
  listDailySessionResources,
  subscribeDailySessionResources,
} from "@/modules/classroom/session-archive";
import { cn, exportToCsv } from "@/lib/utils";

type ParentTab =
  | "overview"
  | "attendance"
  | "homework"
  | "ptm"
  | "demos"
  | "noticeboard";
type AttendanceFilter = "All" | "Present" | "Late" | "Absent";

export const ParentModule = React.memo(function ParentModule() {
  const {
    accounts,
    currentAccount,
    lectures,
    homework,
    ptms,
    demos,
    requestParentPtm,
    requestParentDemo,
  } = usePlatformData();

  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<ParentTab>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [attendanceFilter, setAttendanceFilter] =
    useState<AttendanceFilter>("All");
  const [ptmModalOpen, setPtmModalOpen] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [liveArchives, setLiveArchives] = useState<DailySessionResource[]>([]);
  const [noticeCount, setNoticeCount] = useState(0);

  useEffect(() => {
    const sync = () =>
      setNoticeCount(
        loadGlobalNotifications().filter(
          (n) => n.active && n.targets.includes("parent")
        ).length
      );
    sync();
    return subscribeGlobalNotifications(sync);
  }, []);

  useEffect(() => {
    const tabParam = searchParams.get("tab") as ParentTab | null;
    if (
      tabParam &&
      ["overview", "attendance", "homework", "ptm", "demos", "noticeboard"].includes(tabParam)
    ) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const sync = () => setLiveArchives(listDailySessionResources());
    sync();
    return subscribeDailySessionResources(sync);
  }, []);

  const parentAccount = useMemo(() => {
    if (currentAccount?.role === "parent") return currentAccount;
    return (
      accounts.find((a) => a.role === "parent" && a.status === "active") ??
      accounts.find((a) => a.role === "parent")
    );
  }, [accounts, currentAccount]);

  const parentName = parentAccount?.name ?? "Vikram Sharma";
  const childName = parentAccount?.linkedStudentName ?? "Aarav Sharma";
  const childGrade = parentAccount?.grade ?? "Grade 11";
  const parentTimezone = parentAccount?.timezone ?? "EST";

  const linkedStudentAccount = useMemo(
    () =>
      accounts.find(
        (a) =>
          a.role === "student" &&
          a.name.toLowerCase() === childName.toLowerCase()
      ),
    [accounts, childName]
  );

  // Strictly scoped to this parent's linked child so no other student's records leak
  const childPtms = useMemo(
    () =>
      ptms.filter(
        (p) =>
          p.studentName.toLowerCase() === childName.toLowerCase() ||
          p.parentName.toLowerCase() === parentName.toLowerCase()
      ),
    [ptms, childName, parentName]
  );

  const childDemos = useMemo(
    () =>
      demos.filter(
        (d) =>
          d.studentName.toLowerCase() === childName.toLowerCase() ||
          d.parentName.toLowerCase() === parentName.toLowerCase()
      ),
    [demos, childName, parentName]
  );

  const childHomework = useMemo(
    () =>
      homework.filter(
        (h) => h.studentName.toLowerCase() === childName.toLowerCase()
      ),
    [homework, childName]
  );

  const childLectures = useMemo(
    () =>
      lectures.filter(
        (l) => l.studentName.toLowerCase() === childName.toLowerCase()
      ),
    [lectures, childName]
  );

  // Unified & deduplicated attendance records strictly scoped to linked child
  const attendanceRecords = useMemo(
    () =>
      buildUnifiedAttendanceRecords({
        role: "parent",
        lectures,
        liveArchives,
        accounts,
        studentName: childName,
      }),
    [lectures, liveArchives, accounts, childName]
  );

  const summary = useMemo(() => {
    const completedPtms = childPtms.filter(
      (p) => p.feedbackStatus === "Submitted"
    ).length;
    const activeSlots = childLectures.reduce(
      (sum, l) => sum + l.slots.filter((s) => s.status === "Accepted").length,
      0
    );
    const submittedHw = childHomework.filter(
      (h) => h.status === "Submitted" || h.status === "Graded"
    ).length;
    const att = computeAttendanceSummary(attendanceRecords);
    return {
      completedPtms,
      activeSlots,
      submittedHw,
      presentCount: att.present,
      lateCount: att.late,
      absentCount: att.absent,
      attendanceRate: att.ratePercent,
    };
  }, [childPtms, childLectures, childHomework, attendanceRecords]);

  const handleExportAttendanceCsv = () => {
    if (attendanceRecords.length === 0) return;
    exportToCsv(
      `${childName.toLowerCase().replace(/\s+/g, "-")}-attendance.csv`,
      [
        "Student",
        "Date",
        "Time (IST)",
        "Subject",
        "Session",
        "Tutor",
        "Status",
        "Source",
        "Notes",
      ],
      attendanceRecords.map((r) => [
        childName,
        r.date,
        r.timeIST,
        r.subject,
        r.title,
        r.tutorName,
        r.status,
        r.source,
        r.note,
      ])
    );
  };

  const tabs: Array<{
    id: ParentTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }> = [
    { id: "overview", label: "Overview", icon: LayoutGrid },
    {
      id: "attendance",
      label: "Attendance",
      icon: CalendarCheck2,
      count: attendanceRecords.length,
    },
    {
      id: "homework",
      label: "Homework",
      icon: ClipboardList,
      count: childHomework.length,
    },
    {
      id: "ptm",
      label: "PTM & Feedback",
      icon: MessageSquareHeart,
      count: childPtms.length,
    },
    {
      id: "demos",
      label: "Demo Trials",
      icon: Sparkles,
      count: childDemos.length,
    },
  ];

  const renderAttendanceRow = (rec: (typeof attendanceRecords)[number]) => (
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
      <div className="min-w-0 flex-1">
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
        <p className="mt-0.5 truncate text-[11px] opacity-85">
          {rec.title} · {rec.tutorName}
        </p>
        {rec.note && <p className="mt-0.5 text-[11px] opacity-75">{rec.note}</p>}
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1">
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
        <span className="text-[9.5px] font-semibold opacity-65">
          {rec.source}
        </span>
      </div>
    </div>
  );

  const parentGroups = [
    {
      title: "Child Progress",
      items: [
        {
          id: "attendance" as ParentTab,
          label: "Attendance",
          icon: CalendarCheck2,
          badge: attendanceRecords.length,
        },
        {
          id: "homework" as ParentTab,
          label: "Homework",
          icon: ClipboardList,
          badge: childHomework.length,
        },
      ],
    },
    {
      title: "Meetings & Demos",
      items: [
        {
          id: "ptm" as ParentTab,
          label: "PTM & Feedback",
          icon: MessageSquareHeart,
          badge: childPtms.length,
        },
        {
          id: "demos" as ParentTab,
          label: "Demo Trials",
          icon: Sparkles,
          badge: childDemos.length,
        },
        {
          id: "noticeboard" as ParentTab,
          label: "Noticeboard",
          icon: Megaphone,
          badge: noticeCount,
          badgeTone: "rose" as const,
        },
      ],
    },
  ];

  const parentSectionTitle: Record<ParentTab, string> = {
    overview: `Parent Portal · ${parentName}`,
    attendance: "Child Attendance Records",
    homework: "Homework & Grades",
    ptm: "PTM & Counsellor Feedback",
    demos: "Trial Demo Requests",
    noticeboard: "Noticeboard & Announcements",
  };

  return (
    <RolePortalLayout
      portalRole="parent"
      onOpenMobileMenu={() => setMobileMenuOpen(true)}
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <PortalSectionSidebar
          menuTitle="Parent Menu"
          ariaLabel="Parent Portal Navigation"
          topItem={{ id: "overview", label: "Overview", icon: LayoutGrid }}
          groups={parentGroups}
          activeId={activeTab}
          onSelect={setActiveTab}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="min-w-0 flex-1 space-y-6">
          {/* 1. Header & Quick Actions */}
          <PageHeader
            eyebrow="Guardian & Family Overview"
            eyebrowColorClass="text-emerald-700"
            title={parentSectionTitle[activeTab]}
            subtitle={
              <span>
                Linked learner:{" "}
                <strong className="text-slate-800">{childName}</strong> (
                {childGrade} · {parentTimezone})
              </span>
            }
            actions={
              <>
                <button
                  type="button"
                  onClick={() => setPtmModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Request PTM
                </button>
                <button
                  type="button"
                  onClick={() => setDemoModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#4338CA]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Book Trial Demo
                </button>
              </>
            }
          />

          {/* 2. Top KPI Snapshot Strip (cleanly shown on Overview) */}
          {activeTab === "overview" && (
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <button
                type="button"
                onClick={() => setActiveTab("attendance")}
                className="rounded-2xl border border-emerald-200/80 bg-white p-4 text-left shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Attendance Rate</span>
                  <CalendarCheck2 className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
                  {summary.attendanceRate !== null
                    ? `${summary.attendanceRate}%`
                    : "—"}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                  {summary.presentCount} Present · {summary.lateCount} Late ·{" "}
                  {summary.absentCount} Absent
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("attendance")}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Confirmed Live Sessions</span>
                  <UserCheck className="h-4 w-4 text-[#0EA5E9]" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
                  {summary.activeSlots}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Tutor-confirmed slots for {childName}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("homework")}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Homework Completed</span>
                  <Award className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
                  {summary.submittedHw} / {childHomework.length}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Submitted or graded worksheets
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("ptm")}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>PTM Feedback Reports</span>
                  <MessageSquareHeart className="h-4 w-4 text-[#4F46E5]" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
                  {summary.completedPtms}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Verified counsellor &amp; tutor notes
                </p>
              </button>
            </section>
          )}

        {/* 4. Active Section View */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            {/* Latest Attendance Snapshot */}
            <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Latest Attendance
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("attendance")}
                  className="text-[11px] font-bold text-[#4F46E5] hover:underline"
                >
                  View all →
                </button>
              </div>
              {attendanceRecords.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  No attendance logged for {childName} yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {attendanceRecords.slice(0, 3).map(renderAttendanceRow)}
                </div>
              )}
            </section>

            {/* Homework Snapshot */}
            <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Recent Homework
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("homework")}
                  className="text-[11px] font-bold text-[#4F46E5] hover:underline"
                >
                  View all →
                </button>
              </div>
              {childHomework.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  No homework assigned yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {childHomework.slice(0, 4).map((hw) => (
                    <div
                      key={hw.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-slate-900">
                          {hw.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {hw.subject} · Due {hw.dueDate}
                          {hw.score !== undefined ? ` · ${hw.score}/100` : ""}
                        </p>
                      </div>
                      <StatusBadge label={hw.status} />
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Latest PTM Snapshot */}
            <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Latest PTM Report
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("ptm")}
                  className="text-[11px] font-bold text-[#4F46E5] hover:underline"
                >
                  View all →
                </button>
              </div>
              {childPtms.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  No PTM scheduled yet.
                </p>
              ) : (
                <div className="space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-slate-900">
                      {childPtms[0].subject}
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[10.5px] font-bold",
                        getPtmStage(childPtms[0]).badgeClass
                      )}
                    >
                      {getPtmStage(childPtms[0]).label}
                    </span>
                  </div>
                  <PtmStepTracker record={childPtms[0]} compact />
                  <p className="text-[11px] text-slate-600">
                    Counsellor: {childPtms[0].counsellor} ·{" "}
                    {childPtms[0].meetingDate}
                  </p>
                  <p className="text-slate-700">
                    {childPtms[0].feedback?.strengths ??
                      childPtms[0].performanceNote}
                  </p>
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === "noticeboard" && (
          <GlobalNoticeboardView role="parent" />
        )}

        {activeTab === "attendance" && (
          <AttendanceRecordsView role="parent" studentName={childName} />
        )}

        {activeTab === "homework" && (
          <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-slate-900">
                Homework &amp; Scores ({childHomework.length})
              </h2>
              <p className="text-xs text-slate-500">
                Track assigned worksheets, submissions, and tutor grades for{" "}
                <strong>{childName}</strong>.
              </p>
            </div>

            {childHomework.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center text-xs text-slate-500">
                No homework assigned to <strong>{childName}</strong> yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {childHomework.map((hw) => (
                  <article
                    key={hw.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-bold text-[#4F46E5]">
                          {hw.subject}
                        </span>
                        <h3 className="mt-0.5 text-sm font-extrabold text-slate-900">
                          {hw.title}
                        </h3>
                      </div>
                      <StatusBadge label={hw.status} />
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-500">
                      Due: <strong>{hw.dueDate}</strong>
                      {hw.score !== undefined ? (
                        <span className="ml-2 font-bold text-emerald-700">
                          · Score: {hw.score}/100
                        </span>
                      ) : null}
                    </p>
                    {hw.feedbackNote && (
                      <p className="mt-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-700">
                        <strong>Tutor Note:</strong> {hw.feedbackNote}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "ptm" && (
          <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Parent-Teacher Meetings ({childPtms.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Simple 3-step flow: <strong>1. Requested</strong> →{" "}
                  <strong>2. Confirmed</strong> → <strong>3. Completed</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPtmModalOpen(true)}
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
              >
                + Request PTM
              </button>
            </div>

            {childPtms.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center text-xs text-slate-500">
                No PTM meetings found for <strong>{childName}</strong>.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
                {childPtms.map((ptm) => (
                  <article
                    key={ptm.id}
                    className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#0EA5E9]">
                          {ptm.subject} · {ptm.counsellor}
                        </p>
                        <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                          {ptm.studentName} ({ptm.grade})
                        </p>
                      </div>
                      <span className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-500 tabular-nums">
                        {ptm.id}
                      </span>
                    </div>

                    <PtmStepTracker record={ptm} />

                    <div className="text-xs">
                      <TimezoneValue
                        dateISO={ptm.meetingDate}
                        timeIST={ptm.meetingTimeIST}
                        studentTimezone={ptm.studentTimezone}
                      />
                    </div>

                    <p className="text-xs text-slate-600">
                      {ptm.performanceNote}
                    </p>

                    {getPtmStage(ptm).step === 2 && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50/70 px-3 py-2 text-xs">
                        <span className="font-semibold text-sky-900">
                          Confirmed by Counsellor · 30-min Virtual PTM ready
                        </span>
                        <Link
                          href={getPtmMeetingUrl(ptm)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-3 py-1.5 text-[11px] font-bold text-white shadow-2xs hover:bg-[#4338CA]"
                        >
                          <Video className="h-3.5 w-3.5" />
                          Join Virtual PTM
                        </Link>
                      </div>
                    )}

                    {getPtmStage(ptm).step === 1 && (
                      <p className="text-[11px] font-medium text-amber-800">
                        Waiting for Counsellor ({ptm.counsellor}) to confirm and
                        unlock the Virtual PTM room.
                      </p>
                    )}

                    {ptm.feedback ? (
                      <div className="space-y-1.5 rounded-xl border border-emerald-200 bg-white p-3 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-emerald-800">
                            Tutor Feedback Report
                          </span>
                          {ptm.rating && (
                            <span className="inline-flex items-center gap-1 font-bold text-amber-600 tabular-nums">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              {ptm.rating}/5
                            </span>
                          )}
                        </div>
                        <p className="text-slate-700">
                          <strong>Strengths:</strong> {ptm.feedback.strengths}
                        </p>
                        <p className="text-slate-700">
                          <strong>Focus Areas:</strong>{" "}
                          {ptm.feedback.focusAreas}
                        </p>
                        <p className="text-slate-700">
                          <strong>Next Steps:</strong>{" "}
                          {ptm.feedback.actionItems}
                        </p>
                      </div>
                    ) : (
                      getPtmStage(ptm).step === 3 && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-[11px] font-semibold text-emerald-800">
                          Meeting completed · Tutor feedback summary will appear
                          here shortly.
                        </div>
                      )
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "demos" && (
          <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Trial Demo Requests ({childDemos.length})
                </h2>
                <p className="text-xs text-slate-500">
                  New bookings appear in Tutor &amp; Admissions queues
                  immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDemoModalOpen(true)}
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-[#F05232] hover:bg-rose-100"
              >
                + Book Demo
              </button>
            </div>

            {childDemos.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center text-xs text-slate-500">
                No trial demos requested for <strong>{childName}</strong> yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {childDemos.map((demo) => (
                  <article
                    key={demo.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-[#F05232]">
                          {demo.subject} · {demo.preferredPace} Pace
                        </span>
                        <h3 className="mt-0.5 text-sm font-extrabold text-slate-900">
                          {demo.topic}
                        </h3>
                      </div>
                      <StatusBadge label={demo.status} />
                    </div>
                    <div className="mt-2 text-xs">
                      <TimezoneValue
                        dateISO={demo.date}
                        timeIST={demo.timeIST}
                        studentTimezone={demo.studentTimezone}
                      />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {demo.learningGoals.map((goal) => (
                        <span
                          key={goal}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600"
                        >
                          {goal}
                        </span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
        </div>
      </div>

      <RequestPtmModal
        open={ptmModalOpen}
        onClose={() => setPtmModalOpen(false)}
        defaultStudentName={childName}
        defaultStudentId={linkedStudentAccount?.id}
        defaultParentName={parentName}
        defaultGrade={childGrade}
        defaultSubject={linkedStudentAccount?.assignedSubject}
        defaultTimezone={parentTimezone}
        onSubmit={requestParentPtm}
      />

      <RequestDemoModal
        open={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        defaultStudentName={childName}
        defaultParentName={parentName}
        defaultGrade={childGrade}
        defaultTimezone={parentTimezone}
        onSubmit={requestParentDemo}
      />
    </RolePortalLayout>
  );
});
