"use client";

export const PTM_MAX_DURATION_SEC = 30 * 60; // 30 minutes
export const PTM_MAX_DURATION_MS = PTM_MAX_DURATION_SEC * 1000;

export interface WhiteboardStroke {
  id: string;
  authorRole: "tutor" | "student";
  tool: "pen" | "highlighter" | "eraser";
  color: string;
  width: number;
  points: Array<{ x: number; y: number }>; // Normalized [0, 1]
}

export interface WhiteboardPage {
  id: string;
  title: string;
  strokes: WhiteboardStroke[];
}

export interface ClassroomChatMessage {
  id: string;
  senderRole: "tutor" | "student" | "parent" | "counsellor" | "system";
  senderName: string;
  text: string;
  timeLabel: string;
}

export interface SessionSummaryMeta {
  sessionId: string;
  roomCode: string;
  dateISO: string;
  timeIST: string;
  pageCount: number;
  strokeCount: number;
  updatedAt: number;
}

export interface LiveRoomState {
  sessionId: string;
  sessionDate: string;
  sessionTimeIST: string;
  roomCode: string;
  tutorPresent: boolean;
  tutorName: string;
  studentPresent: boolean;
  studentName: string;
  studentWaiting: boolean;
  studentAdmitted: boolean;
  studentDenied: boolean;
  roomLocked: boolean;
  waitingRoomEnabled: boolean;
  studentCanDraw: boolean;
  studentMicMutedByHost: boolean;
  recordingByStudent: boolean;
  handRaised: boolean;
  sessionEnded: boolean;
  ptmStartedAt?: number;
  tutorMicOn: boolean;
  tutorCamOn: boolean;
  studentMicOn: boolean;
  studentCamOn: boolean;
  counsellorPresent?: boolean;
  counsellorName?: string;
  counsellorMicOn?: boolean;
  counsellorCamOn?: boolean;
  parentPresent?: boolean;
  parentName?: string;
  parentMicOn?: boolean;
  parentCamOn?: boolean;
  screenSharingBy: "tutor" | "student" | null;
  pages: WhiteboardPage[];
  activePageIndex: number;
  strokes: WhiteboardStroke[];
  messages: ClassroomChatMessage[];
  updatedAt: number;
}

export type ClassroomSignalPayload =
  | {
      type: "state-sync";
      sessionId: string;
      roomCode: string;
      senderId: string;
      state: LiveRoomState;
    }
  | {
      type: "stroke-add";
      sessionId: string;
      roomCode: string;
      senderId: string;
      pageId: string;
      stroke: WhiteboardStroke;
    }
  | {
      type: "board-clear";
      sessionId: string;
      roomCode: string;
      senderId: string;
      pageId: string;
    }
  | {
      type: "board-undo";
      sessionId: string;
      roomCode: string;
      senderId: string;
      pageId: string;
      strokeId: string;
    }
  | {
      type: "page-add";
      sessionId: string;
      roomCode: string;
      senderId: string;
      page: WhiteboardPage;
      activePageIndex: number;
    }
  | {
      type: "page-switch";
      sessionId: string;
      roomCode: string;
      senderId: string;
      activePageIndex: number;
    }
  | {
      type: "page-delete";
      sessionId: string;
      roomCode: string;
      senderId: string;
      pageId: string;
      activePageIndex: number;
    }
  | {
      type: "chat-add";
      sessionId: string;
      roomCode: string;
      senderId: string;
      message: ClassroomChatMessage;
    };

const SESSION_STORAGE_PREFIX = "mentorarc:classroom:v2:";
const SESSION_INDEX_PREFIX = "mentorarc:classroom:index:v1:";

export function getClassroomStorageKey(sessionId: string): string {
  return `${SESSION_STORAGE_PREFIX}${sessionId}`;
}

export function buildSessionId(
  roomCode: string,
  dateISO: string,
  timeIST: string
): string {
  const safeRoom = roomCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
  const safeDate =
    dateISO.trim().replace(/\D/g, "").slice(0, 8) ||
    new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const safeTime =
    timeIST.trim().replace(/\D/g, "").slice(0, 4).padStart(4, "0") || "0000";
  return `SES-${safeRoom}-${safeDate}-${safeTime}`;
}

export function getClassroomSessionUrl(
  roomCode: string,
  dateISO?: string,
  timeIST?: string
): string {
  const params = new URLSearchParams({ room: roomCode });
  if (dateISO) params.set("date", dateISO);
  if (timeIST) params.set("time", timeIST);
  return `/classroom?${params.toString()}`;
}

export function formatSessionSlotLabel(dateISO: string, timeIST: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) {
    return `${dateISO} · ${timeIST}`;
  }
  const [y, m, d] = dateISO.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const shortDate = dt.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
  return `${shortDate} · ${timeIST} IST`;
}

export function listRoomSessions(roomCode: string): SessionSummaryMeta[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(`${SESSION_INDEX_PREFIX}${roomCode}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SessionSummaryMeta[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.sessionId === "string")
      .sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

function upsertSessionIndex(state: LiveRoomState): void {
  if (typeof window === "undefined") return;
  try {
    const totalStrokes = state.pages.reduce(
      (sum, pg) => sum + (Array.isArray(pg.strokes) ? pg.strokes.length : 0),
      0
    );
    const entry: SessionSummaryMeta = {
      sessionId: state.sessionId,
      roomCode: state.roomCode,
      dateISO: state.sessionDate,
      timeIST: state.sessionTimeIST,
      pageCount: state.pages.length,
      strokeCount: totalStrokes,
      updatedAt: state.updatedAt || Date.now(),
    };
    const existing = listRoomSessions(state.roomCode).filter(
      (item) => item.sessionId !== state.sessionId
    );
    const next = [entry, ...existing]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, 30);
    window.localStorage.setItem(
      `${SESSION_INDEX_PREFIX}${state.roomCode}`,
      JSON.stringify(next)
    );
  } catch {
    // Ignore storage quota safely
  }
}

export function createInitialPage(
  index = 0,
  strokes: WhiteboardStroke[] = []
): WhiteboardPage {
  return {
    id: `PG-${index + 1}-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`,
    title: `Page ${index + 1}`,
    strokes,
  };
}

export function createInitialLiveRoomState(
  roomCode: string,
  sessionId: string,
  sessionDate: string,
  sessionTimeIST: string,
  tutorName: string,
  studentName: string,
  waitingRoomEnabled = true
): LiveRoomState {
  return {
    sessionId,
    sessionDate,
    sessionTimeIST,
    roomCode,
    tutorPresent: false,
    tutorName,
    studentPresent: false,
    studentName,
    studentWaiting: false,
    studentAdmitted: !waitingRoomEnabled,
    studentDenied: false,
    roomLocked: false,
    waitingRoomEnabled,
    studentCanDraw: false,
    studentMicMutedByHost: false,
    recordingByStudent: false,
    handRaised: false,
    sessionEnded: false,
    tutorMicOn: true,
    tutorCamOn: true,
    studentMicOn: true,
    studentCamOn: true,
    screenSharingBy: null,
    pages: [createInitialPage(0)],
    activePageIndex: 0,
    strokes: [],
    messages: [
      {
        id: `SYS-${sessionId}`,
        senderRole: "system",
        senderName: "MentorArc Security Shield",
        text: `Session ${formatSessionSlotLabel(sessionDate, sessionTimeIST)} initialized (${roomCode}).`,
        timeLabel: "System",
      },
    ],
    updatedAt: Date.now(),
  };
}

export function normalizeRoomPages(
  parsed: Partial<LiveRoomState>
): { pages: WhiteboardPage[]; activePageIndex: number } {
  if (Array.isArray(parsed.pages) && parsed.pages.length > 0) {
    const pages = parsed.pages.map((p, idx) => ({
      id: typeof p.id === "string" ? p.id : `PG-${idx + 1}`,
      title: typeof p.title === "string" ? p.title : `Page ${idx + 1}`,
      strokes: Array.isArray(p.strokes) ? p.strokes.slice(-250) : [],
    }));
    const rawIdx =
      typeof parsed.activePageIndex === "number" ? parsed.activePageIndex : 0;
    const activePageIndex = Math.min(Math.max(0, rawIdx), pages.length - 1);
    return { pages, activePageIndex };
  }
  const legacyStrokes = Array.isArray(parsed.strokes)
    ? parsed.strokes.slice(-250)
    : [];
  return { pages: [createInitialPage(0, legacyStrokes)], activePageIndex: 0 };
}

export function loadPersistedRoomState(
  roomCode: string,
  sessionId: string,
  sessionDate: string,
  sessionTimeIST: string,
  tutorName: string,
  studentName: string,
  waitingRoomEnabled = true
): LiveRoomState {
  const fallback = createInitialLiveRoomState(
    roomCode,
    sessionId,
    sessionDate,
    sessionTimeIST,
    tutorName,
    studentName,
    waitingRoomEnabled
  );
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(getClassroomStorageKey(sessionId));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<LiveRoomState>;
    if (!parsed || parsed.sessionId !== sessionId) return fallback;
    const { pages, activePageIndex } = normalizeRoomPages(parsed);
    return {
      ...fallback,
      ...parsed,
      sessionId,
      sessionDate,
      sessionTimeIST,
      roomCode,
      // Enforce teacher-only whiteboard drawing regardless of older cached snapshots
      studentCanDraw: false,
      // MediaStream screen-share tracks never survive a reload — clear stale banner state
      screenSharingBy: null,
      pages,
      activePageIndex,
      strokes: pages[activePageIndex]?.strokes ?? [],
      messages: Array.isArray(parsed.messages)
        ? parsed.messages.slice(-80)
        : fallback.messages,
    };
  } catch {
    return fallback;
  }
}

const pendingSaves = new Map<string, LiveRoomState>();
const pendingSaveTimers = new Map<string, number>();
const SAVE_DEBOUNCE_MS = 250;

function writeRoomStateNow(state: LiveRoomState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      getClassroomStorageKey(state.sessionId),
      JSON.stringify(state)
    );
    upsertSessionIndex(state);
  } catch {
    // Ignore storage quota / restricted iframe errors safely.
  }
}

export function flushPersistedRoomState(sessionId?: string): void {
  if (typeof window === "undefined") return;
  const ids = sessionId ? [sessionId] : Array.from(pendingSaves.keys());
  for (const id of ids) {
    const timer = pendingSaveTimers.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      pendingSaveTimers.delete(id);
    }
    const latest = pendingSaves.get(id);
    if (latest) {
      pendingSaves.delete(id);
      writeRoomStateNow(latest);
    }
  }
}

export function savePersistedRoomState(
  state: LiveRoomState,
  immediate = false
): void {
  if (typeof window === "undefined") return;
  if (immediate) {
    const timer = pendingSaveTimers.get(state.sessionId);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      pendingSaveTimers.delete(state.sessionId);
    }
    pendingSaves.delete(state.sessionId);
    writeRoomStateNow(state);
    return;
  }

  pendingSaves.set(state.sessionId, state);
  const existing = pendingSaveTimers.get(state.sessionId);
  if (existing !== undefined) {
    window.clearTimeout(existing);
  }
  const timerId = window.setTimeout(() => {
    pendingSaveTimers.delete(state.sessionId);
    const latest = pendingSaves.get(state.sessionId);
    if (latest) {
      pendingSaves.delete(state.sessionId);
      writeRoomStateNow(latest);
    }
  }, SAVE_DEBOUNCE_MS);
  pendingSaveTimers.set(state.sessionId, timerId);
}

export function isValidClassroomSignal(
  raw: unknown,
  expectedSessionId: string,
  selfSenderId: string
): raw is ClassroomSignalPayload {
  if (!raw || typeof raw !== "object") return false;
  const candidate = raw as Record<string, unknown>;
  if (candidate.sessionId !== expectedSessionId) return false;
  if (
    typeof candidate.senderId !== "string" ||
    candidate.senderId === selfSenderId
  ) {
    return false;
  }
  const allowedTypes = [
    "state-sync",
    "stroke-add",
    "board-clear",
    "board-undo",
    "page-add",
    "page-switch",
    "page-delete",
    "chat-add",
  ];
  return (
    typeof candidate.type === "string" && allowedTypes.includes(candidate.type)
  );
}

export function createClassroomChannel(
  sessionId: string
): BroadcastChannel | null {
  if (typeof window === "undefined" || !("BroadcastChannel" in window)) {
    return null;
  }
  return new BroadcastChannel(`mentorarc:classroom:${sessionId}`);
}
