"use client";

import { getClassroomSessionUrl } from "@/modules/classroom/classroom-signaling";

export type CounsellorSenderRole = "tutor" | "counsellor";
export type CounsellorCallStatus = "Requested" | "Confirmed" | "Completed";

export interface CounsellorMessage {
  id: string;
  senderRole: CounsellorSenderRole;
  senderName: string;
  text: string;
  studentName?: string;
  createdAt: string;
}

export interface CounsellorCallRequest {
  id: string;
  roomCode: string;
  tutorName: string;
  counsellorName: string;
  studentName?: string;
  topic: string;
  date: string;
  timeIST: string;
  status: CounsellorCallStatus;
  createdAt: string;
}

interface CounsellorDeskState {
  messages: CounsellorMessage[];
  calls: CounsellorCallRequest[];
}

const STORAGE_KEY = "mentorarc:counsellor-desk:v1";
const CHANNEL_NAME = "mentorarc:counsellor-desk";
const FALLBACK_EVENT = "mentorarc:counsellor-desk-updated";

const DEFAULT_STATE: CounsellorDeskState = {
  messages: [
    {
      id: "CMSG-WELCOME",
      senderRole: "counsellor",
      senderName: "Neha Kulkarni",
      text: "Hello! Need help with a student, parent follow-up, or PTM slot? Message here or book a quick 1-on-1 call.",
      createdAt: new Date().toISOString(),
    },
  ],
  calls: [],
};

function canUseBrowser(): boolean {
  return typeof window !== "undefined";
}

function broadcastUpdate(): void {
  if (!canUseBrowser()) return;
  window.dispatchEvent(new CustomEvent(FALLBACK_EVENT));
  if (typeof BroadcastChannel !== "undefined") {
    try {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage({ type: "updated" });
      ch.close();
    } catch {
      // Ignore broadcast errors in restricted contexts
    }
  }
}

export function loadCounsellorDesk(): CounsellorDeskState {
  if (!canUseBrowser()) return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<CounsellorDeskState>;
    return {
      messages: Array.isArray(parsed.messages)
        ? parsed.messages
        : DEFAULT_STATE.messages,
      calls: Array.isArray(parsed.calls) ? parsed.calls : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function saveCounsellorDesk(state: CounsellorDeskState): void {
  if (!canUseBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
  broadcastUpdate();
}

export function sendCounsellorMessage(input: {
  senderRole: CounsellorSenderRole;
  senderName: string;
  text: string;
  studentName?: string;
}): CounsellorMessage {
  const msg: CounsellorMessage = {
    id: `CMSG-${Date.now()}`,
    senderRole: input.senderRole,
    senderName: input.senderName,
    text: input.text.trim(),
    studentName: input.studentName?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };
  const current = loadCounsellorDesk();
  saveCounsellorDesk({
    ...current,
    messages: [...current.messages, msg].slice(-100),
  });
  return msg;
}

export function requestCounsellorCall(input: {
  tutorName: string;
  counsellorName?: string;
  studentName?: string;
  topic: string;
  date: string;
  timeIST: string;
}): CounsellorCallRequest {
  const id = `CNS-${Math.floor(100 + Math.random() * 899)}`;
  const call: CounsellorCallRequest = {
    id,
    roomCode: `${id}-LIVE`,
    tutorName: input.tutorName,
    counsellorName: input.counsellorName ?? "Neha Kulkarni",
    studentName: input.studentName?.trim() || undefined,
    topic: input.topic.trim(),
    date: input.date,
    timeIST: input.timeIST,
    status: "Requested",
    createdAt: new Date().toISOString(),
  };
  const current = loadCounsellorDesk();
  saveCounsellorDesk({
    ...current,
    calls: [call, ...current.calls],
  });
  return call;
}

export function updateCounsellorCallStatus(
  id: string,
  status: CounsellorCallStatus
): void {
  const current = loadCounsellorDesk();
  saveCounsellorDesk({
    ...current,
    calls: current.calls.map((c) => (c.id === id ? { ...c, status } : c)),
  });
}

export function getCounsellorCallUrl(call: CounsellorCallRequest): string {
  return getClassroomSessionUrl(call.roomCode, call.date, call.timeIST);
}

export function subscribeCounsellorDesk(onChange: () => void): () => void {
  if (!canUseBrowser()) return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) onChange();
  };
  window.addEventListener(FALLBACK_EVENT, onChange);
  window.addEventListener("storage", onStorage);

  let ch: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== "undefined") {
    try {
      ch = new BroadcastChannel(CHANNEL_NAME);
      ch.onmessage = () => onChange();
    } catch {
      ch = null;
    }
  }

  return () => {
    window.removeEventListener(FALLBACK_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
    ch?.close();
  };
}
