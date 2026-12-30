"use client";

import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Bot,
  CalendarClock,
  CheckSquare,
  Download,
  FileText,
  Globe2,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  PlusCircle,
  RotateCcw,
  Search,
  Sparkles,
  Users,
  Video,
  Wrench,
} from "lucide-react";
import {
  useOverlays,
  usePlatformData,
  useToasts,
} from "@/components/providers/PlatformProvider";
import { CURRICULUM_REGIONS } from "@/lib/mock-data";
import { cn, exportToCsv } from "@/lib/utils";

interface PaletteItem {
  id: string;
  label: string;
  subtitle: string;
  category: "Navigation" | "Quick Actions" | "Students & Lectures" | "Curriculum Hub";
  icon: React.ReactNode;
  keywords: string;
  onSelect: () => void;
}

export function CommandPalette() {
  const router = useRouter();
  const {
    isCommandPaletteOpen,
    setCommandPaletteOpen,
    openStudentConnectState,
  } = useOverlays();
  const { lectures, ptms, threads, markThreadRead, resetDemoData } =
    usePlatformData();
  const { addToast } = useToasts();
  const openStudentConnect = React.useCallback(
    (threadId?: string) => {
      const targetId = openStudentConnectState(threadId);
      markThreadRead(targetId);
    },
    [openStudentConnectState, markThreadRead]
  );

  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isCommandPaletteOpen]);

  useEffect(() => {
    if (!isCommandPaletteOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCommandPaletteOpen(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isCommandPaletteOpen, setCommandPaletteOpen]);

  const allItems = useMemo<PaletteItem[]>(() => {
    const closeAnd = (fn: () => void) => () => {
      setCommandPaletteOpen(false);
      fn();
    };

    const navItems: PaletteItem[] = [
      {
        id: "nav-lectures",
        label: "Lectures Acceptance",
        subtitle: "Default workspace view · Manage teaching requests & slots",
        category: "Navigation",
        icon: <CheckSquare className="h-4 w-4 text-[#4F46E5]" />,
        keywords: "lectures acceptance slots requests default",
        onSelect: closeAnd(() => router.push("/lectures")),
      },
      {
        id: "nav-dashboard",
        label: "Teacher Dashboard",
        subtitle: "Next live class countdown, earnings sparkline & weekly load",
        category: "Navigation",
        icon: <LayoutDashboard className="h-4 w-4 text-[#0EA5E9]" />,
        keywords: "dashboard earnings payout next class chart",
        onSelect: closeAnd(() => router.push("/dashboard")),
      },
      {
        id: "nav-resources",
        label: "Resource Management",
        subtitle: "Approval pipeline, study packets & upload requests",
        category: "Navigation",
        icon: <FileText className="h-4 w-4 text-[#0D94B0]" />,
        keywords: "resources worksheets slides materials",
        onSelect: closeAnd(() => router.push("/resources")),
      },
      {
        id: "nav-ptm",
        label: "PTM (Parent-Teacher Meetings)",
        subtitle: "14-column tracker, CSV export & AI feedback drawer",
        category: "Navigation",
        icon: <Users className="h-4 w-4 text-emerald-600" />,
        keywords: "ptm parent teacher meetings feedback csv",
        onSelect: closeAnd(() => router.push("/ptm")),
      },
      {
        id: "nav-homework",
        label: "Homework & Grading",
        subtitle: "Assign homework, review submissions & score 0–100",
        category: "Navigation",
        icon: <GraduationCap className="h-4 w-4 text-amber-600" />,
        keywords: "homework grading assignments rubric score",
        onSelect: closeAnd(() => router.push("/homework")),
      },
      {
        id: "nav-demos",
        label: "Demo Requests",
        subtitle: "Open, Accepted & Declined trial sessions with student briefs",
        category: "Navigation",
        icon: <Sparkles className="h-4 w-4 text-[#4F46E5]" />,
        keywords: "demos trials accept decline",
        onSelect: closeAnd(() => router.push("/demos")),
      },
      {
        id: "nav-availability",
        label: "Availability & Leave",
        subtitle: "Weekly 7x13 hour grid, buffers & vacation dates",
        category: "Navigation",
        icon: <CalendarClock className="h-4 w-4 text-[#0EA5E9]" />,
        keywords: "availability leave schedule time off slots",
        onSelect: closeAnd(() => router.push("/availability")),
      },
      {
        id: "nav-tutor-connect",
        label: "Tutor Connect",
        subtitle: "Live classroom rooms & A/V readiness",
        category: "Navigation",
        icon: <Video className="h-4 w-4 text-emerald-600" />,
        keywords: "tutor connect classroom video live",
        onSelect: closeAnd(() => router.push("/tutor-connect")),
      },
      {
        id: "nav-ai-tools",
        label: "AI Tools",
        subtitle: "6 educator presets launching Virtual AI Tutor",
        category: "Navigation",
        icon: <Wrench className="h-4 w-4 text-[#0D94B0]" />,
        keywords: "ai tools blueprint quiz rubric",
        onSelect: closeAnd(() => router.push("/ai-tools")),
      },
      {
        id: "nav-virtual-tutor",
        label: "Virtual AI Tutor",
        subtitle: "Generate lesson plans, quizzes & save directly as resources",
        category: "Navigation",
        icon: <Bot className="h-4 w-4 text-[#4F46E5]" />,
        keywords: "virtual ai tutor chat assistant lesson outline",
        onSelect: closeAnd(() => router.push("/virtual-tutor")),
      },
      {
        id: "nav-hub",
        label: "Switch to Resource Hub",
        subtitle: "Global curriculum guides, policies, release notes & FAQ",
        category: "Navigation",
        icon: <BookOpen className="h-4 w-4 text-[#F05232]" />,
        keywords: "hub curriculum policies release notes faq",
        onSelect: closeAnd(() => router.push("/hub")),
      },
    ];

    const quickActions: PaletteItem[] = [
      {
        id: "act-req-resource",
        label: "Request Resource",
        subtitle: "Open the new Resource Request modal",
        category: "Quick Actions",
        icon: <PlusCircle className="h-4 w-4 text-[#4F46E5]" />,
        keywords: "request resource create new upload",
        onSelect: closeAnd(() => router.push("/resources?action=new")),
      },
      {
        id: "act-assign-hw",
        label: "Assign Homework",
        subtitle: "Create a new assignment for a student",
        category: "Quick Actions",
        icon: <PlusCircle className="h-4 w-4 text-[#0EA5E9]" />,
        keywords: "assign homework create new",
        onSelect: closeAnd(() => router.push("/homework?action=new")),
      },
      {
        id: "act-export-ptm",
        label: "Export PTM CSV",
        subtitle: `Download report (${ptms.length} PTM rows)`,
        category: "Quick Actions",
        icon: <Download className="h-4 w-4 text-emerald-600" />,
        keywords: "export ptm csv download report",
        onSelect: closeAnd(() => {
          exportToCsv(
            `mentorarc-ptm-report-${new Date().toISOString().slice(0, 10)}.csv`,
            [
              "PTM ID",
              "Student Name",
              "Student ID",
              "Parent",
              "Grade",
              "Subject",
              "Counsellor",
              "Requested By",
              "Meeting Date",
              "Meeting Time (IST)",
              "Request Status",
              "Meeting Status",
              "Feedback Status",
            ],
            ptms.map((p) => [
              p.id,
              p.studentName,
              p.studentId,
              p.parentName,
              p.grade,
              p.subject,
              p.counsellor,
              p.requestedBy,
              p.meetingDate,
              p.meetingTimeIST,
              p.requestStatus,
              p.meetingStatus,
              p.feedbackStatus,
            ])
          );
          addToast({
            title: "PTM CSV exported",
            description: `Downloaded ${ptms.length} rows via Command Palette.`,
            variant: "success",
          });
        }),
      },
      {
        id: "act-student-connect",
        label: "Open Student Connect Drawer",
        subtitle: "Message students and send quick-reply chips",
        category: "Quick Actions",
        icon: <MessageSquare className="h-4 w-4 text-[#0D94B0]" />,
        keywords: "student connect chat message drawer",
        onSelect: closeAnd(() => openStudentConnect()),
      },
      {
        id: "act-reset-data",
        label: "Reset Demo Data",
        subtitle: "Restore seed schedules, grades, and notifications",
        category: "Quick Actions",
        icon: <RotateCcw className="h-4 w-4 text-rose-600" />,
        keywords: "reset demo data restore default",
        onSelect: closeAnd(() => resetDemoData()),
      },
    ];

    const studentItems: PaletteItem[] = lectures.map((lec) => {
      const thread = threads.find((t) => t.studentId === lec.studentId);
      return {
        id: `stu-${lec.id}`,
        label: `${lec.studentName} (${lec.studentId})`,
        subtitle: `${lec.id} · ${lec.courseName} · ${lec.status}`,
        category: "Students & Lectures",
        icon: <GraduationCap className="h-4 w-4 text-slate-600" />,
        keywords: `${lec.studentName} ${lec.studentId} ${lec.id} ${lec.courseName} ${lec.subject}`,
        onSelect: closeAnd(() => {
          if (thread) {
            router.push(`/lectures?q=${encodeURIComponent(lec.studentName)}`);
          } else {
            router.push(`/lectures?q=${encodeURIComponent(lec.studentName)}`);
          }
        }),
      };
    });

    const regionItems: PaletteItem[] = CURRICULUM_REGIONS.map((reg) => ({
      id: `reg-${reg.id}`,
      label: `Curriculum: ${reg.region}`,
      subtitle: `${reg.badge} · ${reg.gradesCovered}`,
      category: "Curriculum Hub",
      icon: <Globe2 className="h-4 w-4 text-[#0D94B0]" />,
      keywords: `${reg.region} ${reg.badge} curriculum syllabus hub`,
      onSelect: closeAnd(() => router.push(`/hub?region=${reg.id}`)),
    }));

    return [...quickActions, ...navItems, ...studentItems, ...regionItems];
  }, [
    lectures,
    ptms,
    threads,
    router,
    openStudentConnect,
    resetDemoData,
    addToast,
    setCommandPaletteOpen,
  ]);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    if (!q) return allItems.slice(0, 12);
    return allItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [allItems, deferredQuery]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [deferredQuery]);

  if (!isCommandPaletteOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === "Enter" && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].onSelect();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center bg-slate-900/45 px-3 pt-6 sm:px-4 sm:pt-20"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Global Command Palette"
        className="glass-modal w-full max-w-2xl overflow-hidden rounded-2xl border border-white/80 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200/80 px-4 py-3.5">
          <Search className="h-5 w-5 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jump to a view, student, lecture request, curriculum region, or action..."
            className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <kbd className="hidden shrink-0 rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 sm:inline-block">
            ESC
          </kbd>
        </div>

        <div className="max-h-[65dvh] overflow-y-auto p-2 thin-scrollbar sm:max-h-96">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No matching views, students, or actions for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="space-y-1">
              {filtered.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={item.onSelect}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                      isSelected
                        ? "bg-rose-50/90 text-slate-900"
                        : "hover:bg-slate-100/80 text-slate-700"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200/80 bg-white shadow-2xs">
                        {item.icon}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {item.label}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="hidden rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 sm:inline-block">
                        {item.category}
                      </span>
                      <ArrowRight
                        className={cn(
                          "h-4 w-4 transition-transform",
                          isSelected ? "translate-x-0.5 text-[#4F46E5]" : "text-slate-300"
                        )}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200/80 bg-slate-50/70 px-4 py-2 text-[11px] text-slate-500">
          <span>Use ↑↓ arrows and Enter to navigate</span>
          <span className="font-medium text-slate-600">MentorArc Spotlight</span>
        </div>
      </div>
    </div>
  );
}
