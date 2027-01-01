"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BookOpenCheck,
  CalendarCheck2,
  GraduationCap,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { usePlatformData } from "@/components/providers/PlatformProvider";
import { RolePortalLayout } from "@/components/shell/RolePortalLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { AdminOverview, AdminTabId } from "@/modules/admin/AdminOverview";
import { AdminSidebar } from "@/modules/admin/AdminSidebar";
import { AdminTutorApprovals } from "@/modules/admin/AdminTutorApprovals";
import { AdminResourceApprovals } from "@/modules/admin/AdminResourceApprovals";
import { AdminUserDirectory } from "@/modules/admin/AdminUserDirectory";
import { AdminStudentAssignments } from "@/modules/admin/AdminStudentAssignments";
import { AdminCounsellorPtmTab } from "@/modules/admin/AdminCounsellorPtmTab";
import { AdminAttendancePayroll } from "@/modules/admin/AdminAttendancePayroll";
import { AdminHubContentTab } from "@/modules/admin/AdminHubContentTab";
import { AdminGlobalNotificationsTab } from "@/modules/admin/AdminGlobalNotificationsTab";
import { DayWiseResourcesView } from "@/modules/notes/DayWiseResourcesView";
import {
  loadGlobalNotifications,
  subscribeGlobalNotifications,
} from "@/modules/notifications/global-notifications-store";
import {
  DailySessionResource,
  listDailySessionResources,
  subscribeDailySessionResources,
} from "@/modules/classroom/session-archive";

const VALID_ADMIN_TABS: AdminTabId[] = [
  "overview",
  "tutors",
  "assignments",
  "counsellor",
  "attendance",
  "sessions",
  "resources",
  "hub",
  "alerts",
  "directory",
];

const TAB_TITLES: Record<AdminTabId, { title: string; subtitle: string }> = {
  overview: {
    title: "Admin & Operations Portal",
    subtitle:
      "Review educator applications, assign students, monitor attendance & PTMs, and govern platform content.",
  },
  tutors: {
    title: "Tutor Approvals",
    subtitle: "Verify new educator applications before enabling live classes.",
  },
  assignments: {
    title: "Student Assignments",
    subtitle: "Map registered students to verified teachers & active courses.",
  },
  counsellor: {
    title: "Counsellor & Virtual PTM",
    subtitle: "Confirm parent PTM requests and reply to direct tutor messages.",
  },
  attendance: {
    title: "Attendance & Cost Ledger",
    subtitle:
      "Track appointed teachers, registered students, payout overrides, and CSV exports.",
  },
  sessions: {
    title: "Day-Wise Session Records",
    subtitle: "Review archived live classrooms and post-course 15-day retention.",
  },
  resources: {
    title: "Resource Review Pipeline",
    subtitle: "Approve tutor-submitted study materials before publishing.",
  },
  hub: {
    title: "Resource Hub Content",
    subtitle: "Manage live announcements, official links, reference books, and FAQs.",
  },
  alerts: {
    title: "Global Notifications",
    subtitle:
      "Broadcast live banner alerts to Tutor, Student, Parent, and Admin portals.",
  },
  directory: {
    title: "Platform User Directory",
    subtitle: "Search, filter, and export all multi-role accounts.",
  },
};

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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sessionArchives, setSessionArchives] = useState<
    DailySessionResource[]
  >([]);
  const [activeGlobalAlerts, setActiveGlobalAlerts] = useState(0);

  useEffect(() => {
    const sync = () =>
      setActiveGlobalAlerts(
        loadGlobalNotifications().filter((n) => n.active).length
      );
    sync();
    return subscribeGlobalNotifications(sync);
  }, []);

  useEffect(() => {
    const tabParam = searchParams.get("tab") as AdminTabId | null;
    if (tabParam && VALID_ADMIN_TABS.includes(tabParam)) {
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
    const pendingPtms = ptms.filter((p) => p.requestStatus === "Pending").length;

    return {
      pendingTutors,
      activeTutors,
      totalStudents,
      assignedStudents,
      unassignedStudents,
      ongoingCourseStudents,
      idOnlyStudents,
      pendingResources,
      pendingPtms,
    };
  }, [tutors, accounts, lectures, resources, ptms]);

  const currentMeta = TAB_TITLES[activeTab];

  return (
    <RolePortalLayout
      portalRole="admin"
      onOpenMobileMenu={() => setMobileMenuOpen(true)}
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        {/* Left Teacher-Style Grouped Sidebar */}
        <AdminSidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          badges={{
            tutors: metrics.pendingTutors,
            assignments: metrics.unassignedStudents,
            counsellor: metrics.pendingPtms,
            sessions: sessionArchives.length,
            resources: metrics.pendingResources,
            alerts: activeGlobalAlerts,
            directory: accounts.length,
          }}
        />

        {/* Right Main Workspace */}
        <div className="min-w-0 flex-1 space-y-6">
          <PageHeader
            eyebrow="Academic Governance & Onboarding"
            eyebrowColorClass="text-amber-700"
            title={currentMeta.title}
            subtitle={currentMeta.subtitle}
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

          {/* Top KPI Snapshot Strip shown cleanly on Overview */}
          {activeTab === "overview" && (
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
                  {metrics.ongoingCourseStudents} ongoing ·{" "}
                  {metrics.idOnlyStudents} ID only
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
          )}

          {/* Active Module View */}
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

          {activeTab === "hub" && <AdminHubContentTab />}

          {activeTab === "alerts" && <AdminGlobalNotificationsTab />}

          {activeTab === "directory" && (
            <AdminUserDirectory accounts={accounts} />
          )}
        </div>
      </div>
    </RolePortalLayout>
  );
});
