"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { BRAND_CONFIG, TimezoneCode } from "@/lib/brand";
import {
  AiToolPreset,
  AttendanceStatus,
  AvailabilityState,
  DemoRequest,
  HomeworkItem,
  LectureRequest,
  NotificationItem,
  PtmFeedbackDraft,
  PtmRecord,
  ResourceItem,
  ResourceStatus,
  SlotStatus,
  StudentThread,
} from "@/types";
import {
  DASHBOARD_SEED,
  DAYS_OF_WEEK,
  INITIAL_AVAILABILITY,
  INITIAL_DEMOS,
  INITIAL_HOMEWORK,
  INITIAL_LECTURES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PTMS,
  INITIAL_RESOURCES,
  INITIAL_THREADS,
} from "@/data";
import { safeStorage } from "@/lib/utils";
import { isApiMode, registerAuthTokenGetter, services } from "@/services";
import { resetMockStore } from "@/services/adapters/mock/mock-services";
import { ToastMessage, ToastProvider, useToasts } from "./ToastProvider";
import { OverlayProvider, useOverlays } from "./OverlayProvider";

export type DensityMode = "comfortable" | "compact";
export type { ToastMessage };

interface PreferencesState {
  isAuthenticated: boolean;
  authToken: string | null;
  timezone: TimezoneCode;
  density: DensityMode;
}

interface DomainDataState {
  lectures: LectureRequest[];
  resources: ResourceItem[];
  ptms: PtmRecord[];
  demos: DemoRequest[];
  homework: HomeworkItem[];
  availability: AvailabilityState;
  threads: StudentThread[];
  notifications: NotificationItem[];
  prepChecklist: typeof DASHBOARD_SEED.nextClass.prepChecklist;
}

type PersistedSnapshot = PreferencesState & DomainDataState;

const STORAGE_KEY = "mentorarc:platform:v1";

function getInitialPreferences(): PreferencesState {
  return {
    isAuthenticated: false,
    authToken: null,
    timezone: BRAND_CONFIG.defaultTeacher.primaryTimezone,
    density: "comfortable",
  };
}

function getInitialDomainData(): DomainDataState {
  return {
    lectures: INITIAL_LECTURES,
    resources: INITIAL_RESOURCES,
    ptms: INITIAL_PTMS,
    demos: INITIAL_DEMOS,
    homework: INITIAL_HOMEWORK,
    availability: INITIAL_AVAILABILITY,
    threads: INITIAL_THREADS,
    notifications: INITIAL_NOTIFICATIONS,
    prepChecklist: DASHBOARD_SEED.nextClass.prepChecklist,
  };
}

interface PreferencesContextValue {
  hydrated: boolean;
  isAuthenticated: boolean;
  teacher: typeof BRAND_CONFIG.defaultTeacher;
  timezone: TimezoneCode;
  density: DensityMode;
  login: (token?: string) => void;
  logout: () => void;
  setTimezone: (tz: TimezoneCode) => void;
  setDensity: (density: DensityMode) => void;
}

interface PlatformDataContextValue extends DomainDataState {
  isSyncing: boolean;
  unreadNotificationsCount: number;
  unreadMessagesCount: number;
  resetDemoData: () => void;
  updateSlotStatus: (lectureId: string, slotId: string, status: SlotStatus) => void;
  proposeSlotReschedule: (
    lectureId: string,
    slotId: string,
    proposedDate: string,
    proposedTimeIST: string,
    note: string
  ) => void;
  markSlotAttendance: (
    lectureId: string,
    slotId: string,
    attendance: AttendanceStatus,
    summary: string
  ) => void;
  addResource: (
    item: Omit<ResourceItem, "id" | "requestedDate" | "status"> & {
      status?: ResourceStatus;
    }
  ) => ResourceItem;
  deleteResource: (id: string) => void;
  advanceResourceStatus: (id: string) => void;
  setResourcesEmpty: () => void;
  loadSampleResources: () => void;
  submitPtmFeedback: (id: string, feedback: PtmFeedbackDraft, rating?: number) => void;
  clearPtms: () => void;
  loadSamplePtms: () => void;
  updateDemoStatus: (id: string, status: DemoRequest["status"]) => void;
  clearDemos: () => void;
  loadSampleDemos: () => void;
  addHomework: (item: Omit<HomeworkItem, "id" | "assignedDate" | "status">) => void;
  gradeHomework: (id: string, score: number, feedbackNote: string) => void;
  toggleAvailabilitySlot: (day: string, hour: string) => void;
  copyMondayToWeekdays: () => void;
  updateAvailabilitySettings: (bufferMinutes: 0 | 10 | 15, maxDailyClasses: number) => void;
  addBlockedDate: (startDate: string, endDate: string, reason: string) => void;
  removeBlockedDate: (id: string) => void;
  sendThreadMessage: (threadId: string, text: string, attachment?: string) => void;
  markThreadRead: (threadId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  togglePrepChecklistItem: (id: string) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);
const PlatformDataContext = createContext<PlatformDataContextValue | null>(null);

function PlatformProvidersInner({ children }: { children: React.ReactNode }) {
  const { addToast } = useToasts();
  const { closeStudentConnect, setCommandPaletteOpen, setAccountSettingsOpen } =
    useOverlays();

  const [prefs, setPrefs] = useState<PreferencesState>(getInitialPreferences);
  const [data, setData] = useState<DomainDataState>(getInitialDomainData);
  const [hydrated, setHydrated] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const snapshotRef = useRef<PersistedSnapshot>({
    ...prefs,
    ...data,
  });
  snapshotRef.current = { ...prefs, ...data };

  useEffect(() => {
    registerAuthTokenGetter(() => prefs.authToken);
  }, [prefs.authToken]);

  // Initial hydration
  useEffect(() => {
    const saved = safeStorage.get<Partial<PersistedSnapshot> | null>(STORAGE_KEY, null);
    if (saved) {
      setPrefs((prev) => ({
        isAuthenticated: saved.isAuthenticated ?? prev.isAuthenticated,
        authToken: saved.authToken ?? prev.authToken,
        timezone: saved.timezone ?? prev.timezone,
        density: saved.density ?? prev.density,
      }));
      setData((prev) => ({
        lectures: saved.lectures ?? prev.lectures,
        resources: saved.resources ?? prev.resources,
        ptms: saved.ptms ?? prev.ptms,
        demos: saved.demos ?? prev.demos,
        homework: saved.homework ?? prev.homework,
        availability: saved.availability ?? prev.availability,
        threads: saved.threads ?? prev.threads,
        notifications: saved.notifications ?? prev.notifications,
        prepChecklist: saved.prepChecklist ?? prev.prepChecklist,
      }));
    }
    setHydrated(true);

    if (isApiMode) {
      setIsSyncing(true);
      Promise.allSettled([
        services.lectures.list(),
        services.resources.list(),
        services.ptm.list(),
        services.demos.list(),
        services.homework.list(),
        services.availability.get(),
        services.messaging.listThreads(),
        services.notifications.list(),
      ])
        .then((results) => {
          setData((prev) => ({
            ...prev,
            lectures: results[0].status === "fulfilled" ? results[0].value : prev.lectures,
            resources: results[1].status === "fulfilled" ? results[1].value : prev.resources,
            ptms: results[2].status === "fulfilled" ? results[2].value : prev.ptms,
            demos: results[3].status === "fulfilled" ? results[3].value : prev.demos,
            homework: results[4].status === "fulfilled" ? results[4].value : prev.homework,
            availability:
              results[5].status === "fulfilled" ? results[5].value : prev.availability,
            threads: results[6].status === "fulfilled" ? results[6].value : prev.threads,
            notifications:
              results[7].status === "fulfilled" ? results[7].value : prev.notifications,
          }));
        })
        .finally(() => setIsSyncing(false));
    }
  }, []);

  // Idle-deferred localStorage persistence (keeps JSON.stringify off INP interaction frames)
  useEffect(() => {
    if (!hydrated || isApiMode) return;

    let idleHandle: number | null = null;
    const timer = window.setTimeout(() => {
      const write = () => safeStorage.set(STORAGE_KEY, snapshotRef.current);
      if (typeof window.requestIdleCallback === "function") {
        idleHandle = window.requestIdleCallback(write, { timeout: 800 });
      } else {
        write();
      }
    }, 320);

    return () => {
      window.clearTimeout(timer);
      if (idleHandle !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      }
    };
  }, [prefs, data, hydrated]);

  // Ensure state flushes cleanly on page hide / tab close
  useEffect(() => {
    if (isApiMode) return;
    const flush = () => safeStorage.set(STORAGE_KEY, snapshotRef.current);
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, []);

  const login = useCallback((token = "demo-session-token") => {
    setPrefs((prev) => ({ ...prev, isAuthenticated: true, authToken: token }));
  }, []);

  const logout = useCallback(() => {
    void services.auth.logout().catch(() => {});
    setPrefs((prev) => ({ ...prev, isAuthenticated: false, authToken: null }));
    closeStudentConnect();
    setCommandPaletteOpen(false);
    setAccountSettingsOpen(false);
  }, [closeStudentConnect, setCommandPaletteOpen, setAccountSettingsOpen]);

  const setTimezone = useCallback(
    (timezone: TimezoneCode) => {
      setPrefs((prev) => ({ ...prev, timezone }));
      addToast({
        title: `Display timezone updated to ${timezone}`,
        description: "All lecture slots, PTM meetings, and classroom cards recalculated.",
        variant: "info",
      });
    },
    [addToast]
  );

  const setDensity = useCallback(
    (density: DensityMode) => {
      setPrefs((prev) => ({ ...prev, density }));
      addToast({
        title: `Table density set to ${density}`,
        variant: "info",
      });
    },
    [addToast]
  );

  const resetDemoData = useCallback(() => {
    resetMockStore();
    setPrefs((prev) => ({
      ...getInitialPreferences(),
      isAuthenticated: prev.isAuthenticated,
      authToken: prev.authToken,
    }));
    setData(getInitialDomainData());
    safeStorage.remove(STORAGE_KEY);
    addToast({
      title: "Demo data restored",
      description: "All schedules, grades, resources, and preferences reset to defaults.",
      variant: "success",
    });
  }, [addToast]);

  const markThreadRead = useCallback((threadId: string) => {
    void services.messaging.markThreadRead(threadId).catch(() => {});
    setData((prev) => ({
      ...prev,
      threads: prev.threads.map((t) =>
        t.id === threadId ? { ...t, unreadCount: 0 } : t
      ),
    }));
  }, []);

  const updateSlotStatus = useCallback(
    (lectureId: string, slotId: string, status: SlotStatus) => {
      setData((prev) => ({
        ...prev,
        lectures: prev.lectures.map((lec) => {
          if (lec.id !== lectureId) return lec;
          const updatedSlots = lec.slots.map((s) =>
            s.id === slotId ? { ...s, status } : s
          );
          const allAccepted = updatedSlots.every((s) => s.status === "Accepted");
          const allRejected = updatedSlots.every((s) => s.status === "Rejected");
          const nextStatus: LectureRequest["status"] = allAccepted
            ? "Accepted"
            : allRejected
            ? "Rejected"
            : updatedSlots.some((s) => s.status === "Accepted")
            ? "Accepted"
            : "Open";
          return {
            ...lec,
            slots: updatedSlots,
            respondedBy: BRAND_CONFIG.defaultTeacher.name,
            status: nextStatus,
          };
        }),
      }));
      void services.lectures.updateSlotStatus(lectureId, slotId, status).catch(() => {});
      addToast({
        title: `Session slot ${status.toLowerCase()}`,
        description: `Updated ${lectureId} slot ${slotId} live.`,
        variant: status === "Rejected" ? "warning" : "success",
      });
    },
    [addToast]
  );

  const proposeSlotReschedule = useCallback(
    (
      lectureId: string,
      slotId: string,
      proposedDate: string,
      proposedTimeIST: string,
      note: string
    ) => {
      setData((prev) => ({
        ...prev,
        lectures: prev.lectures.map((lec) => {
          if (lec.id !== lectureId) return lec;
          return {
            ...lec,
            respondedBy: BRAND_CONFIG.defaultTeacher.name,
            slots: lec.slots.map((s) =>
              s.id === slotId
                ? {
                    ...s,
                    status: "Rescheduled",
                    proposedDate,
                    proposedTimeIST,
                    rescheduleNote: note,
                  }
                : s
            ),
          };
        }),
      }));
      void services.lectures
        .proposeReschedule(lectureId, slotId, { proposedDate, proposedTimeIST, note })
        .catch(() => {});
      addToast({
        title: "Reschedule proposal sent",
        description: `Proposed ${proposedDate} at ${proposedTimeIST} IST to student & parent.`,
        variant: "info",
      });
    },
    [addToast]
  );

  const markSlotAttendance = useCallback(
    (
      lectureId: string,
      slotId: string,
      attendance: AttendanceStatus,
      summary: string
    ) => {
      setData((prev) => {
        const targetLec = prev.lectures.find((l) => l.id === lectureId);
        return {
          ...prev,
          lectures: prev.lectures.map((lec) => {
            if (lec.id !== lectureId) return lec;
            return {
              ...lec,
              slots: lec.slots.map((s) =>
                s.id === slotId ? { ...s, attendance, sessionSummary: summary } : s
              ),
            };
          }),
          notifications: [
            {
              id: `NOTIF-${Date.now()}`,
              title: `Attendance Saved: ${targetLec?.studentName ?? lectureId}`,
              description: `Marked ${attendance} for ${slotId}.`,
              category: "ptm" as const,
              timeLabel: "Just now",
              read: true,
              href: "/lectures",
            },
            ...prev.notifications,
          ].slice(0, 12),
        };
      });
      void services.lectures
        .markAttendance(lectureId, slotId, { attendance, summary })
        .catch(() => {});
      addToast({
        title: `Attendance saved (${attendance})`,
        description: "Class notes attached to session record.",
        variant: "success",
      });
    },
    [addToast]
  );

  const addResource = useCallback(
    (
      item: Omit<ResourceItem, "id" | "requestedDate" | "status"> & {
        status?: ResourceStatus;
      }
    ): ResourceItem => {
      const created: ResourceItem = {
        ...item,
        id: `RES-${Math.floor(200 + Math.random() * 799)}`,
        requestedDate: new Date().toISOString().slice(0, 10),
        status: item.status ?? "Requested",
      };
      setData((prev) => ({ ...prev, resources: [created, ...prev.resources] }));
      void services.resources.create(item).catch(() => {});
      addToast({
        title: "Resource added",
        description: `"${created.title}" is now in Resource Management (${created.status}).`,
        variant: "success",
      });
      return created;
    },
    [addToast]
  );

  const deleteResource = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        resources: prev.resources.filter((r) => r.id !== id),
      }));
      void services.resources.remove(id).catch(() => {});
      addToast({ title: "Resource removed", variant: "info" });
    },
    [addToast]
  );

  const advanceResourceStatus = useCallback(
    (id: string) => {
      const order: ResourceStatus[] = ["Requested", "In Review", "Ready"];
      let nextStage: ResourceStatus = "In Review";
      setData((prev) => ({
        ...prev,
        resources: prev.resources.map((r) => {
          if (r.id !== id) return r;
          const idx = order.indexOf(r.status);
          nextStage = order[(idx + 1) % order.length];
          return { ...r, status: nextStage };
        }),
        notifications: prev.notifications.map((n) =>
          n.category === "resource" ? { ...n, read: true } : n
        ),
      }));
      void services.resources.advanceStatus(id).catch(() => {});
      addToast({
        title: `Resource moved to ${nextStage}`,
        variant: "success",
      });
    },
    [addToast]
  );

  const setResourcesEmpty = useCallback(() => {
    setData((prev) => ({ ...prev, resources: [] }));
    addToast({
      title: "Empty state preview active",
      description: "Cleared resources to preview empty banner.",
      variant: "info",
    });
  }, [addToast]);

  const loadSampleResources = useCallback(() => {
    setData((prev) => ({ ...prev, resources: INITIAL_RESOURCES }));
    addToast({
      title: "Sample resources loaded",
      description: `Restored ${INITIAL_RESOURCES.length} resource items.`,
      variant: "success",
    });
  }, [addToast]);

  const submitPtmFeedback = useCallback(
    (id: string, feedback: PtmFeedbackDraft, rating = 5) => {
      setData((prev) => {
        const target = prev.ptms.find((r) => r.id === id);
        return {
          ...prev,
          ptms: prev.ptms.map((row) =>
            row.id === id
              ? {
                  ...row,
                  feedback,
                  feedbackStatus: "Submitted",
                  meetingStatus: "Completed",
                  rating,
                }
              : row
          ),
          notifications: [
            {
              id: `NOTIF-${Date.now()}`,
              title: `PTM Feedback Submitted (${target?.studentName ?? id})`,
              description: `Completed parent report (${rating}/5 rating).`,
              category: "ptm" as const,
              timeLabel: "Just now",
              read: true,
              href: "/ptm",
            },
            ...prev.notifications.map((n) =>
              n.category === "ptm" ? { ...n, read: true } : n
            ),
          ].slice(0, 12),
        };
      });
      void services.ptm.submitFeedback(id, feedback, rating).catch(() => {});
      addToast({
        title: "PTM feedback submitted",
        description: `Parent & counsellor report updated for ${id}.`,
        variant: "success",
      });
    },
    [addToast]
  );

  const clearPtms = useCallback(() => {
    setData((prev) => ({ ...prev, ptms: [] }));
    addToast({ title: "PTM rows cleared", variant: "info" });
  }, [addToast]);

  const loadSamplePtms = useCallback(() => {
    setData((prev) => ({ ...prev, ptms: INITIAL_PTMS }));
    addToast({
      title: "Sample PTM records loaded",
      description: `Restored ${INITIAL_PTMS.length} PTM rows.`,
      variant: "success",
    });
  }, [addToast]);

  const updateDemoStatus = useCallback(
    (id: string, status: DemoRequest["status"]) => {
      setData((prev) => {
        const target = prev.demos.find((d) => d.id === id);
        return {
          ...prev,
          demos: prev.demos.map((d) => (d.id === id ? { ...d, status } : d)),
          notifications: [
            {
              id: `NOTIF-${Date.now()}`,
              title: `Demo ${status}: ${target?.studentName ?? id}`,
              description: `${target?.subject ?? "Demo"} trial moved to ${status} Demos.`,
              category: "demo" as const,
              timeLabel: "Just now",
              read: true,
              href: "/demos",
            },
            ...prev.notifications.map((n) =>
              n.category === "demo" ? { ...n, read: true } : n
            ),
          ].slice(0, 12),
        };
      });
      void services.demos.updateStatus(id, status).catch(() => {});
      addToast({
        title: `Demo ${status.toLowerCase()}`,
        description: `Moved ${id} to ${status} Demos.`,
        variant: status === "Accepted" ? "success" : "warning",
      });
    },
    [addToast]
  );

  const clearDemos = useCallback(() => {
    setData((prev) => ({ ...prev, demos: [] }));
    addToast({ title: "Demo queue cleared", variant: "info" });
  }, [addToast]);

  const loadSampleDemos = useCallback(() => {
    setData((prev) => ({ ...prev, demos: INITIAL_DEMOS }));
    addToast({
      title: "Sample demos loaded",
      description: `Restored ${INITIAL_DEMOS.length} demo trials.`,
      variant: "success",
    });
  }, [addToast]);

  const addHomework = useCallback(
    (item: Omit<HomeworkItem, "id" | "assignedDate" | "status">) => {
      const created: HomeworkItem = {
        ...item,
        id: `HW-${Math.floor(800 + Math.random() * 199)}`,
        assignedDate: new Date().toISOString().slice(0, 10),
        status: "Assigned",
      };
      setData((prev) => ({ ...prev, homework: [created, ...prev.homework] }));
      void services.homework.create(item).catch(() => {});
      addToast({
        title: "Homework assigned",
        description: `Sent "${created.title}" to ${created.studentName}.`,
        variant: "success",
      });
    },
    [addToast]
  );

  const gradeHomework = useCallback(
    (id: string, score: number, feedbackNote: string) => {
      setData((prev) => {
        const target = prev.homework.find((hw) => hw.id === id);
        return {
          ...prev,
          homework: prev.homework.map((hw) =>
            hw.id === id ? { ...hw, status: "Graded", score, feedbackNote } : hw
          ),
          notifications: [
            {
              id: `NOTIF-${Date.now()}`,
              title: `Graded: ${target?.studentName ?? id} (${score}/100)`,
              description: target?.title ?? "Homework returned to student.",
              category: "homework" as const,
              timeLabel: "Just now",
              read: true,
              href: "/homework",
            },
            ...prev.notifications.map((n) =>
              n.category === "homework" ? { ...n, read: true } : n
            ),
          ].slice(0, 12),
        };
      });
      void services.homework.grade(id, { score, feedbackNote }).catch(() => {});
      addToast({
        title: `Graded work returned (${score}/100)`,
        description: `Notification sent to student for ${id}.`,
        variant: "success",
      });
    },
    [addToast]
  );

  const toggleAvailabilitySlot = useCallback((day: string, hour: string) => {
    const key = `${day}-${hour}`;
    setData((prev) => {
      const nextAvail: AvailabilityState = {
        ...prev.availability,
        grid: { ...prev.availability.grid, [key]: !prev.availability.grid[key] },
      };
      void services.availability.save(nextAvail).catch(() => {});
      return { ...prev, availability: nextAvail };
    });
  }, []);

  const copyMondayToWeekdays = useCallback(() => {
    setData((prev) => {
      const nextGrid = { ...prev.availability.grid };
      const mondayKeys = Object.keys(nextGrid).filter((k) => k.startsWith("Mon-"));
      for (const day of DAYS_OF_WEEK.slice(1, 5)) {
        for (const mKey of mondayKeys) {
          const hour = mKey.replace("Mon-", "");
          nextGrid[`${day}-${hour}`] = nextGrid[mKey];
        }
      }
      const nextAvail = { ...prev.availability, grid: nextGrid };
      void services.availability.save(nextAvail).catch(() => {});
      return { ...prev, availability: nextAvail };
    });
    addToast({ title: "Monday schedule copied to Tue–Fri", variant: "info" });
  }, [addToast]);

  const updateAvailabilitySettings = useCallback(
    (bufferMinutes: 0 | 10 | 15, maxDailyClasses: number) => {
      setData((prev) => {
        const nextAvail = { ...prev.availability, bufferMinutes, maxDailyClasses };
        void services.availability.save(nextAvail).catch(() => {});
        return { ...prev, availability: nextAvail };
      });
      addToast({
        title: "Availability preferences saved",
        description: `${bufferMinutes}m buffer · max ${maxDailyClasses} classes/day.`,
        variant: "success",
      });
    },
    [addToast]
  );

  const addBlockedDate = useCallback(
    (startDate: string, endDate: string, reason: string) => {
      setData((prev) => {
        const nextAvail: AvailabilityState = {
          ...prev.availability,
          blockedDates: [
            ...prev.availability.blockedDates,
            {
              id: `BLK-${Date.now()}`,
              startDate,
              endDate,
              reason: reason || "Personal Time Off",
            },
          ],
        };
        void services.availability.save(nextAvail).catch(() => {});
        return { ...prev, availability: nextAvail };
      });
      addToast({
        title: "Time off added",
        description: `${startDate} to ${endDate} blocked from automatic scheduling.`,
        variant: "info",
      });
    },
    [addToast]
  );

  const removeBlockedDate = useCallback(
    (id: string) => {
      setData((prev) => {
        const nextAvail = {
          ...prev.availability,
          blockedDates: prev.availability.blockedDates.filter((b) => b.id !== id),
        };
        void services.availability.save(nextAvail).catch(() => {});
        return { ...prev, availability: nextAvail };
      });
      addToast({ title: "Blocked dates removed", variant: "info" });
    },
    [addToast]
  );

  const sendThreadMessage = useCallback(
    (threadId: string, text: string, attachment?: string) => {
      const now = new Date();
      const timeIST = `${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes()
      ).padStart(2, "0")}`;
      setData((prev) => ({
        ...prev,
        threads: prev.threads.map((t) =>
          t.id === threadId
            ? {
                ...t,
                unreadCount: 0,
                messages: [
                  ...t.messages,
                  {
                    id: `M-${Date.now()}`,
                    sender: "teacher",
                    text,
                    timeIST,
                    attachment,
                  },
                ],
              }
            : t
        ),
      }));
      void services.messaging.sendMessage(threadId, { text, attachment }).catch(() => {});
    },
    []
  );

  const markNotificationRead = useCallback((id: string) => {
    void services.notifications.markRead(id).catch(() => {});
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    void services.notifications.markAllRead().catch(() => {});
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    addToast({ title: "All notifications marked as read", variant: "info" });
  }, [addToast]);

  const togglePrepChecklistItem = useCallback(
    (id: string) => {
      setData((prev) => {
        const nextList = prev.prepChecklist.map((item) =>
          item.id === id ? { ...item, done: !item.done } : item
        );
        const allDone = nextList.every((item) => item.done);
        if (allDone) {
          addToast({
            title: "Pre-class checklist complete!",
            description: "All 3 classroom readiness checks verified.",
            variant: "success",
          });
        }
        return { ...prev, prepChecklist: nextList };
      });
    },
    [addToast]
  );

  const unreadNotificationsCount = useMemo(
    () => data.notifications.filter((n) => !n.read).length,
    [data.notifications]
  );

  const unreadMessagesCount = useMemo(
    () => data.threads.reduce((sum, t) => sum + t.unreadCount, 0),
    [data.threads]
  );

  const prefValue = useMemo<PreferencesContextValue>(
    () => ({
      hydrated,
      isAuthenticated: prefs.isAuthenticated,
      teacher: BRAND_CONFIG.defaultTeacher,
      timezone: prefs.timezone,
      density: prefs.density,
      login,
      logout,
      setTimezone,
      setDensity,
    }),
    [hydrated, prefs.isAuthenticated, prefs.timezone, prefs.density, login, logout, setTimezone, setDensity]
  );

  const dataValue = useMemo<PlatformDataContextValue>(
    () => ({
      ...data,
      isSyncing,
      unreadNotificationsCount,
      unreadMessagesCount,
      resetDemoData,
      updateSlotStatus,
      proposeSlotReschedule,
      markSlotAttendance,
      addResource,
      deleteResource,
      advanceResourceStatus,
      setResourcesEmpty,
      loadSampleResources,
      submitPtmFeedback,
      clearPtms,
      loadSamplePtms,
      updateDemoStatus,
      clearDemos,
      loadSampleDemos,
      addHomework,
      gradeHomework,
      toggleAvailabilitySlot,
      copyMondayToWeekdays,
      updateAvailabilitySettings,
      addBlockedDate,
      removeBlockedDate,
      sendThreadMessage,
      markThreadRead,
      markNotificationRead,
      markAllNotificationsRead,
      togglePrepChecklistItem,
    }),
    [
      data,
      isSyncing,
      unreadNotificationsCount,
      unreadMessagesCount,
      resetDemoData,
      updateSlotStatus,
      proposeSlotReschedule,
      markSlotAttendance,
      addResource,
      deleteResource,
      advanceResourceStatus,
      setResourcesEmpty,
      loadSampleResources,
      submitPtmFeedback,
      clearPtms,
      loadSamplePtms,
      updateDemoStatus,
      clearDemos,
      loadSampleDemos,
      addHomework,
      gradeHomework,
      toggleAvailabilitySlot,
      copyMondayToWeekdays,
      updateAvailabilitySettings,
      addBlockedDate,
      removeBlockedDate,
      sendThreadMessage,
      markThreadRead,
      markNotificationRead,
      markAllNotificationsRead,
      togglePrepChecklistItem,
    ]
  );

  return (
    <PreferencesContext.Provider value={prefValue}>
      <PlatformDataContext.Provider value={dataValue}>
        {children}
      </PlatformDataContext.Provider>
    </PreferencesContext.Provider>
  );
}

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <OverlayProvider>
        <PlatformProvidersInner>{children}</PlatformProvidersInner>
      </OverlayProvider>
    </ToastProvider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error("usePreferences must be used within PlatformProvider");
  return ctx;
}

export function useTimezone() {
  return usePreferences().timezone;
}

export function usePlatformData() {
  const ctx = useContext(PlatformDataContext);
  if (!ctx) throw new Error("usePlatformData must be used within PlatformProvider");
  return ctx;
}

export function usePlatform() {
  const prefs = usePreferences();
  const data = usePlatformData();
  const overlays = useOverlays();
  const toastCtx = useToasts();

  const openStudentConnect = useCallback(
    (threadId?: string) => {
      const targetId = overlays.openStudentConnectState(threadId);
      data.markThreadRead(targetId);
    },
    [overlays, data]
  );

  return useMemo(
    () => ({
      ...prefs,
      ...data,
      ...toastCtx,
      isStudentConnectOpen: overlays.isStudentConnectOpen,
      activeThreadId: overlays.activeThreadId,
      openStudentConnect,
      closeStudentConnect: overlays.closeStudentConnect,
      setActiveThreadId: overlays.setActiveThreadId,
      isCommandPaletteOpen: overlays.isCommandPaletteOpen,
      setCommandPaletteOpen: overlays.setCommandPaletteOpen,
      isAccountSettingsOpen: overlays.isAccountSettingsOpen,
      setAccountSettingsOpen: overlays.setAccountSettingsOpen,
      activeAiPreset: overlays.activeAiPreset as AiToolPreset | null,
      setActiveAiPreset: overlays.setActiveAiPreset,
    }),
    [prefs, data, toastCtx, overlays, openStudentConnect]
  );
}

export { useToasts, useOverlays };
