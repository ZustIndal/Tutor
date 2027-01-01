"use client";

import { UserRole } from "@/types";

export type GlobalNotificationSeverity =
  | "info"
  | "success"
  | "warning"
  | "urgent";

export interface GlobalNotification {
  id: string;
  title: string;
  message: string;
  severity: GlobalNotificationSeverity;
  targets: UserRole[];
  active: boolean;
  pinned?: boolean;
  createdAt: string;
}

const STORAGE_KEY = "mentorarc:global-notifications:v1";
const CHANNEL_NAME = "mentorarc:global-notifications";
const FALLBACK_EVENT = "mentorarc:global-notifications-updated";
const DISMISS_PREFIX = "mentorarc:global-notif-dismissed:";

function canUseBrowser(): boolean {
  return typeof window !== "undefined";
}

function notify(): void {
  if (!canUseBrowser()) return;
  window.dispatchEvent(new CustomEvent(FALLBACK_EVENT));
  if (typeof BroadcastChannel !== "undefined") {
    try {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage({ type: "updated" });
      ch.close();
    } catch {
      // Ignore safely
    }
  }
}

export function loadGlobalNotifications(): GlobalNotification[] {
  if (!canUseBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as GlobalNotification[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveGlobalNotifications(items: GlobalNotification[]): void {
  if (!canUseBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota errors
  }
  notify();
}

export function createGlobalNotification(input: {
  title: string;
  message: string;
  severity: GlobalNotificationSeverity;
  targets: UserRole[];
  pinned?: boolean;
}): GlobalNotification {
  const item: GlobalNotification = {
    id: `GNOTIF-${Date.now()}`,
    title: input.title.trim(),
    message: input.message.trim(),
    severity: input.severity,
    targets: input.targets.length > 0 ? input.targets : ["tutor", "student", "parent", "admin"],
    active: true,
    pinned: Boolean(input.pinned),
    createdAt: new Date().toISOString(),
  };
  const current = loadGlobalNotifications();
  saveGlobalNotifications([item, ...current].slice(0, 50));
  return item;
}

export function toggleGlobalNotificationPinned(id: string): void {
  const current = loadGlobalNotifications();
  saveGlobalNotifications(
    current.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n))
  );
}

export function toggleGlobalNotificationActive(id: string): void {
  const current = loadGlobalNotifications();
  saveGlobalNotifications(
    current.map((n) => (n.id === id ? { ...n, active: !n.active } : n))
  );
}

export function deleteGlobalNotification(id: string): void {
  const current = loadGlobalNotifications();
  saveGlobalNotifications(current.filter((n) => n.id !== id));
}

export function loadDismissedNotificationIds(): Set<string> {
  if (!canUseBrowser()) return new Set();
  try {
    const raw = window.sessionStorage.getItem(`${DISMISS_PREFIX}ids`);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as string[];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function dismissNotificationForSession(id: string): void {
  if (!canUseBrowser()) return;
  try {
    const next = loadDismissedNotificationIds();
    next.add(id);
    window.sessionStorage.setItem(
      `${DISMISS_PREFIX}ids`,
      JSON.stringify(Array.from(next))
    );
  } catch {
    // Ignore safely
  }
}

const POPUP_SEEN_KEY = "mentorarc:global-notif-popup-seen:v1";

export function loadSeenPopupIds(role: UserRole): Set<string> {
  if (!canUseBrowser()) return new Set();
  try {
    const raw = window.localStorage.getItem(`${POPUP_SEEN_KEY}:${role}`);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as string[];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function markPopupSeen(role: UserRole, id: string): void {
  if (!canUseBrowser()) return;
  try {
    const next = loadSeenPopupIds(role);
    next.add(id);
    window.localStorage.setItem(
      `${POPUP_SEEN_KEY}:${role}`,
      JSON.stringify(Array.from(next).slice(-100))
    );
  } catch {
    // Ignore safely
  }
}

export function subscribeGlobalNotifications(onChange: () => void): () => void {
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
