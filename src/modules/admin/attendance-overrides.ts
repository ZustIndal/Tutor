"use client";

const STORAGE_KEY = "mentorarc:admin-payout-overrides:v1";
const CHANNEL_NAME = "mentorarc:admin-payout-overrides";
const FALLBACK_EVENT = "mentorarc:admin-payout-overrides-updated";

export type PayoutOverrideMap = Record<string, boolean>;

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

export function loadPayoutOverrides(): PayoutOverrideMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as PayoutOverrideMap;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function setPayoutOverride(recordId: string, payable: boolean): void {
  if (typeof window === "undefined") return;
  const current = loadPayoutOverrides();
  if (payable) {
    current[recordId] = true;
  } else {
    delete current[recordId];
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore quota errors
  }
  notify();
}

export function subscribePayoutOverrides(onChange: () => void): () => void {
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
