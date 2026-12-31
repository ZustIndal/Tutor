"use client";

import {
  HUB_ANNOUNCEMENTS,
  HUB_FAQS,
  OFFICIAL_CURRICULUM_LINKS,
  REFERENCE_BOOKS,
} from "@/data";
import { OfficialCurriculumLink, ReferenceBookGroup } from "@/types";

export interface HubAnnouncementItem {
  id: string;
  tag: string;
  title: string;
  date: string;
  summary: string;
}

export interface HubFaqItem {
  q: string;
  a: string;
}

export interface HubContentState {
  announcements: HubAnnouncementItem[];
  officialLinks: OfficialCurriculumLink[];
  referenceBooks: ReferenceBookGroup[];
  faqs: HubFaqItem[];
}

const STORAGE_KEY = "mentorarc:hub-content:v1";
const CHANNEL_NAME = "mentorarc:hub-content";
const FALLBACK_EVENT = "mentorarc:hub-content-updated";

export function getDefaultHubContent(): HubContentState {
  return {
    announcements: HUB_ANNOUNCEMENTS.map((a) => ({ ...a })),
    officialLinks: OFFICIAL_CURRICULUM_LINKS.map((l) => ({ ...l })),
    referenceBooks: REFERENCE_BOOKS.map((g) => ({
      subject: g.subject,
      items: g.items.map((item) => ({ ...item })),
    })),
    faqs: HUB_FAQS.map((f) => ({ ...f })),
  };
}

function notify(): void {
  if (typeof window === "undefined") return;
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

export function loadHubContent(): HubContentState {
  if (typeof window === "undefined") return getDefaultHubContent();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultHubContent();
    const parsed = JSON.parse(raw) as Partial<HubContentState>;
    const defaults = getDefaultHubContent();
    return {
      announcements: Array.isArray(parsed.announcements)
        ? parsed.announcements
        : defaults.announcements,
      officialLinks: Array.isArray(parsed.officialLinks)
        ? parsed.officialLinks
        : defaults.officialLinks,
      referenceBooks: Array.isArray(parsed.referenceBooks)
        ? parsed.referenceBooks
        : defaults.referenceBooks,
      faqs: Array.isArray(parsed.faqs) ? parsed.faqs : defaults.faqs,
    };
  } catch {
    return getDefaultHubContent();
  }
}

export function saveHubContent(next: HubContentState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  notify();
}

export function resetHubContent(): HubContentState {
  const defaults = getDefaultHubContent();
  saveHubContent(defaults);
  return defaults;
}

export function subscribeHubContent(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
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
