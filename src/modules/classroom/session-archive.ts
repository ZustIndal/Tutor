"use client";

import {
  ClassroomChatMessage,
  WhiteboardPage,
} from "@/modules/classroom/classroom-signaling";

export interface DailySessionResource {
  id: string; // sessionId
  roomCode: string;
  studentId: string;
  studentName: string;
  tutorName: string;
  subject: string;
  topic: string;
  sessionDate: string; // YYYY-MM-DD
  sessionTimeIST: string; // HH:mm
  endedAt: string; // ISO
  courseCompletedAt?: string; // ISO — set when course completes
  expiresAt?: string; // ISO — courseCompletedAt + 15 days
  pages: WhiteboardPage[];
  messages: ClassroomChatMessage[];
  pageCount: number;
  strokeCount: number;
  studentAttendance?: "Present" | "Absent" | "Late";
}

export interface ArchiveAccessStatus {
  accessible: boolean;
  expired: boolean;
  courseCompleted: boolean;
  daysLeft: number | null;
  label: string;
}

export const POST_COURSE_RETENTION_DAYS = 15;
const DAY_MS = 24 * 60 * 60 * 1000;
const STORAGE_KEY = "mentorarc:session-archives:v1";
const CHANNEL_NAME = "mentorarc:session-archives";

export function computeExpiryIso(courseCompletedAtIso: string): string {
  const base = new Date(courseCompletedAtIso).getTime();
  return new Date(base + POST_COURSE_RETENTION_DAYS * DAY_MS).toISOString();
}

export function getArchiveAccessStatus(
  record: Pick<DailySessionResource, "courseCompletedAt" | "expiresAt">,
  nowMs: number = Date.now()
): ArchiveAccessStatus {
  if (!record.courseCompletedAt) {
    return {
      accessible: true,
      expired: false,
      courseCompleted: false,
      daysLeft: null,
      label: "Active · +15d after course",
    };
  }
  const expiresMs = record.expiresAt
    ? new Date(record.expiresAt).getTime()
    : new Date(computeExpiryIso(record.courseCompletedAt)).getTime();
  const diffMs = expiresMs - nowMs;

  if (diffMs <= 0) {
    return {
      accessible: false,
      expired: true,
      courseCompleted: true,
      daysLeft: 0,
      label: "Expired (15-day window ended)",
    };
  }

  const daysLeft = Math.max(1, Math.ceil(diffMs / DAY_MS));
  return {
    accessible: true,
    expired: false,
    courseCompleted: true,
    daysLeft,
    label: `Accessible · ${daysLeft} day${daysLeft === 1 ? "" : "s"} left`,
  };
}

function notifyUpdated(): void {
  if (typeof window === "undefined" || !("BroadcastChannel" in window)) return;
  try {
    const ch = new BroadcastChannel(CHANNEL_NAME);
    ch.postMessage({ type: "archives-updated", ts: Date.now() });
    ch.close();
  } catch {
    // Ignore safely
  }
}

export function subscribeDailySessionResources(
  onUpdate: () => void
): () => void {
  if (typeof window === "undefined") return () => {};
  const ch =
    "BroadcastChannel" in window ? new BroadcastChannel(CHANNEL_NAME) : null;
  if (ch) {
    ch.onmessage = () => onUpdate();
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) onUpdate();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    ch?.close();
    window.removeEventListener("storage", onStorage);
  };
}

export function listDailySessionResources(): DailySessionResource[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as DailySessionResource[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.id === "string")
      .sort((a, b) => {
        if (a.sessionDate !== b.sessionDate) {
          return b.sessionDate.localeCompare(a.sessionDate);
        }
        return b.endedAt.localeCompare(a.endedAt);
      });
  } catch {
    return [];
  }
}

export function saveDailySessionResource(
  record: Omit<DailySessionResource, "pageCount" | "strokeCount">
): DailySessionResource {
  const pages = record.pages.map((p) => ({
    ...p,
    strokes: Array.isArray(p.strokes) ? p.strokes.slice(-250) : [],
  }));
  const strokeCount = pages.reduce((sum, p) => sum + p.strokes.length, 0);
  const completedAt = record.courseCompletedAt;
  const saved: DailySessionResource = {
    ...record,
    pages,
    messages: Array.isArray(record.messages) ? record.messages.slice(-80) : [],
    pageCount: pages.length,
    strokeCount,
    courseCompletedAt: completedAt,
    expiresAt: completedAt
      ? record.expiresAt ?? computeExpiryIso(completedAt)
      : undefined,
  };

  if (typeof window !== "undefined") {
    try {
      const existing = listDailySessionResources().filter(
        (r) => r.id !== saved.id
      );
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([saved, ...existing].slice(0, 60))
      );
    } catch {
      // Ignore quota errors safely
    }
  }
  notifyUpdated();
  return saved;
}

export function markCourseCompletedForRoom(
  roomCode: string,
  completedAtIso: string = new Date().toISOString()
): void {
  if (typeof window === "undefined") return;
  const expiresAt = computeExpiryIso(completedAtIso);
  try {
    const updated = listDailySessionResources().map((item) =>
      item.roomCode.toLowerCase() === roomCode.toLowerCase()
        ? { ...item, courseCompletedAt: completedAtIso, expiresAt }
        : item
    );
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore safely
  }
  notifyUpdated();
}

export function reopenCourseForRoom(roomCode: string): void {
  if (typeof window === "undefined") return;
  try {
    const updated = listDailySessionResources().map((item) =>
      item.roomCode.toLowerCase() === roomCode.toLowerCase()
        ? { ...item, courseCompletedAt: undefined, expiresAt: undefined }
        : item
    );
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore safely
  }
  notifyUpdated();
}

export function updateArchiveAttendance(
  id: string,
  studentAttendance: "Present" | "Absent" | "Late"
): void {
  if (typeof window === "undefined") return;
  try {
    const updated = listDailySessionResources().map((item) =>
      item.id === id ? { ...item, studentAttendance } : item
    );
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore safely
  }
  notifyUpdated();
}

export function deleteDailySessionResource(id: string): void {
  if (typeof window === "undefined") return;
  try {
    const remaining = listDailySessionResources().filter((r) => r.id !== id);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
  } catch {
    // Ignore safely
  }
  notifyUpdated();
}

export function formatDayHeading(dateISO: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return dateISO;
  const [y, m, d] = dateISO.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
