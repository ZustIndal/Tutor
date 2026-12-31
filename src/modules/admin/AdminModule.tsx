"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BookOpenCheck,
  CalendarCheck2,
  ClipboardCheck,
  GraduationCap,
  LayoutGrid,
  Link2,
  MessageSquare,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { usePlatformData } from "@/components/providers/PlatformProvider";
import { RolePortalLayout } from "@/components/shell/RolePortalLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { AdminOverview, AdminTabId } from "@/modules/admin/AdminOverview";
import { AdminTutorApprovals } from "@/modules/admin/AdminTutorApprovals";
import { AdminResourceApprovals } from "@/modules/admin/AdminResourceApprovals";
import { AdminUserDirectory } from "@/modules/admin/AdminUserDirectory";
import { AdminStudentAssignments } from "@/modules/admin/AdminStudentAssignments";
import { AdminCounsellorPtmTab } from "@/modules/admin/AdminCounsellorPtmTab";
import { AdminAttendancePayroll } from "@/modules/admin/AdminAttendancePayroll";
import { DayWiseResourcesView } from "@/modules/notes/DayWiseResourcesView";
import {
  DailySessionResource,
  listDailySessionResources,
  subscribeDailySessionResources,
} from "@/modules/classroom/session-archive";
import { cn } from "@/lib/utils";

export const AdminModule = React.memo(function AdminModule() {
  const {
    accounts,
    currentAccount,
    lectures,
    ptms,
    resources,
    approveTutorApplication,
    rejectTutorApplication,
    assignStudentToTutor,
    confirmPtmRequest,
    completePtmMeeting,
    advanceResourceStatus,
  } = usePlatformData();

  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<AdminTabId>("overview");
  const [sessionArchives, setSessionArchives] = useState<
    DailySessionResource[]
  >([]);

  useEffect(() => {
    const tabParam = searchParams.get("tab") as AdminTabId | null;
    if (
      tabParam &&
      [
        "overview",
        "tutors",
        "assignments",
        "counsellor",
        "attendance",
        "sessions",
        "resources",
        "directory",
      ].includes(tabParam)
    ) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const sync = () => setSessionArchives(listDailySessionResources());
    sync();
    return subscribeDailySessionResources(sync);
  }, []);

  const tutors = useMemo(
    () => accounts.filter((a) => a.role === "tutor"),
    [accounts]
  );

  const metrics = useMemo(() => {
    const pendingTutors = tutors.filter(
      (t) => t.status === "pending_approval"
    ).length;
    const activeTutors = tutors.filter((t) => t.status === "active").length;
    const studentAccounts = accounts.filter((a) => a.role === "student");
    const totalStudents = studentAccounts.length;
    const assignedStudents = studentAccounts.filter((s) =>
      Boolean(s.assignedTutorId)
    ).length;
    const unassignedStudents = totalStudents - assignedStudents;
    const ongoingCourseStudents = studentAccounts.filter(
      (s) =>
        Boolean(s.assignedTutorId) ||
        lectures.some(
          (l) =>
            l.status !== "Rejected" &&
            (l.studentName.toLowerCase() === s.name.toLowerCase() ||
              l.studentId === s.id)
        )
    ).length;
    const idOnlyStudents = totalStudents - ongoingCourseStudents;
    const pendingResources = resources.filter(
      (r) => r.status !== "Ready"
    ).length;

    return {
      pendingTutors,
      activeTutors,
      totalStudents,
      assignedStudents,
      unassignedStudents,
      ongoingCourseStudents,
      idOnlyStudents,
      pendingResources,
    };
  }, [tutors, accounts, lectures, resources]);

  const tabs: Array<{
    id: AdminTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    badgeTone?: "amber" | "rose" | "neutral";
  }> = [
    { id: "overview", label: "Overview", icon: LayoutGrid },
    {
      id: "tutors",
      label: "Tutor Approvals",
      icon: ShieldCheck,
      badge: metrics.pendingTutors > 0 ? metrics.pendingTutors : undefined,
      badgeTone: "amber",
    },
    {
      id: "assignments",
      label: "Assignments",
      icon: Link2,
      badge:
        metrics.unassignedStudents > 0
          ? metrics.unassignedStudents
          : metrics.totalStudents,
      badgeTone: metrics.unassignedStudents > 0 ? "amber" : "neutral",
    },
    {
      id: "counsellor",
      label: "Counsellor & PTM",
      icon: MessageSquare,
      badge: ptms.filter((p) => p.requestStatus === "Pending").length || undefined,
      badgeTone: "amber",
    },
    {
      id: "attendance",
      label: "Attendance",
      icon: ClipboardCheck,
    },
    {
      id: "sessions",
      label: "Session Records",
      icon: CalendarCheck2,
      badge: sessionArchives.length,
      badgeTone: "neutral",
    },
    {
      id: "resources",
      label: "Resource Review",
      icon: BookOpenCheck,
      badge: metrics.pendingResources > 0 ? metrics.pendingResources : undefined,
      badgeTone: "rose",
    },
    {
      id: "directory",
      label: "User Directory",
      icon: Users,
      badge: accounts.length,
      badgeTone: "neutral",
    },
  ];

  return (
    <RolePortalLayout portalRole="admin">
      <div className="space-y-6">
        {/* 1. Header & Quick Actions */}
        <PageHeader
          eyebrow="Academic Governance & Onboarding"
          eyebrowColorClass="text-amber-700"
          title="Admin & Operations Portal"
          subtitle="Review educator applications, assign students to verified teachers, monitor live session records, and govern platform accounts."
          actions={
            <>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#4338CA]"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Register Account
              </Link>
              <Link
                href="/lectures"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50"
              >
                Tutor TMS
              </Link>
            </>
          }
        />

        {/* 2. Clickable Top KPI Snapshot Strip */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <button
            type="button"
            onClick={() => setActiveTab("tutors")}
            className="rounded-2xl border border-amber-200/80 bg-white p-4 text-left shadow-xs transition-shadow hover:shadow-md"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Tutor Approvals</span>
              <ShieldCheck className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#141226] tabular-nums">
              {metrics.pendingTutors}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-600 tabular-nums">
              Pending ·{" "}
              <span className="font-bold text-emerald-700">
                {metrics.activeTutors} active
              </span>{" "}
              tutors
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("assignments")}
            className="rounded-2xl border border-sky-200/80 bg-white p-4 text-left shadow-xs transition-shadow hover:shadow-md"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Total Students</span>
              <GraduationCap className="h-4 w-4 text-[#0EA5E9]" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#141226] tabular-nums">
              {metrics.totalStudents}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-600 tabular-nums">
              <span className="font-bold text-emerald-700">
                {metrics.assignedStudents} assigned
              </span>{" "}
              ·{" "}
              <span className="font-bold text-amber-700">
                {metrics.unassignedStudents} unassigned
              </span>
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("sessions")}
            className="rounded-2xl border border-indigo-200/80 bg-white p-4 text-left shadow-xs transition-shadow hover:shadow-md"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Live Session Records</span>
              <CalendarCheck2 className="h-4 w-4 text-[#4F46E5]" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#141226] tabular-nums">
              {sessionArchives.length}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-600 tabular-nums">
              {metrics.ongoingCourseStudents} ongoing · {metrics.idOnlyStudents}{" "}
              ID only
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("resources")}
            className="rounded-2xl border border-rose-200/80 bg-white p-4 text-left shadow-xs transition-shadow hover:shadow-md"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Pending Resources</span>
              <BookOpenCheck className="h-4 w-4 text-[#F05232]" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#141226] tabular-nums">
              {metrics.pendingResources}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-600 tabular-nums">
              Out of {resources.length} total study items
            </p>
          </button>
        </section>

        {/* 3. Systematic Section Tabs */}
        <div
          role="tablist"
          aria-label="Admin Portal Sections"
          className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors",
                  active
                    ? "bg-[#141226] text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {typeof tab.badge === "number" && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums",
                      tab.badgeTone === "amber"
                        ? "bg-amber-400 text-slate-950"
                        : tab.badgeTone === "rose"
                          ? "bg-[#F05232] text-white"
                          : active
                            ? "bg-white/20 text-white"
                            : "bg-slate-100 text-slate-600"
                    )}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* 4. Active Section View */}
        {activeTab === "overview" && (
          <AdminOverview
            accounts={accounts}
            lectures={lectures}
            ptms={ptms}
            resources={resources}
            sessionArchives={sessionArchives}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === "tutors" && (
          <AdminTutorApprovals
            tutors={tutors}
            onApprove={approveTutorApplication}
            onReject={rejectTutorApplication}
          />
        )}

        {activeTab === "assignments" && (
          <AdminStudentAssignments
            accounts={accounts}
            lectures={lectures}
            onAssign={assignStudentToTutor}
          />
        )}

        {activeTab === "counsellor" && (
          <AdminCounsellorPtmTab
            ptms={ptms}
            counsellorName={currentAccount?.name ?? "Neha Kulkarni"}
            onConfirmPtm={confirmPtmRequest}
            onCompletePtm={completePtmMeeting}
          />
        )}

        {activeTab === "attendance" && <AdminAttendancePayroll />}

        {activeTab === "sessions" && <DayWiseResourcesView role="admin" />}

        {activeTab === "resources" && (
          <AdminResourceApprovals
            resources={resources}
            onAdvanceStatus={advanceResourceStatus}
          />
        )}

        {activeTab === "directory" && (
          <AdminUserDirectory accounts={accounts} />
        )}
      </div>
    </RolePortalLayout>
  );
});
