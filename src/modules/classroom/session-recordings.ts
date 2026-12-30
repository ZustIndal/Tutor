"use client";

export interface SessionRecordingMeta {
  id: string;
  roomCode: string;
  subject: string;
  topic: string;
  tutorName: string;
  studentName: string;
  recordedAt: string;
  durationSeconds: number;
  sizeBytes: number;
  mimeType: string;
  source: "whiteboard-video" | "screen-video" | "snapshot-fallback";
}

const META_STORAGE_KEY = "mentorarc:recordings:v1";
const DB_NAME = "mentorarc-recordings-db";
const STORE_NAME = "blobs";

function openRecordingsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open failed"));
  });
}

export async function saveRecordingBlob(id: string, blob: Blob): Promise<void> {
  try {
    const db = await openRecordingsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(blob, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Graceful noop if IndexedDB blocked in restricted browser mode
  }
}

export async function getRecordingBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openRecordingsDb();
    const blob = await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return blob;
  } catch {
    return null;
  }
}

export async function deleteRecordingBlob(id: string): Promise<void> {
  try {
    const db = await openRecordingsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore safely
  }
}

export function listSessionRecordings(): SessionRecordingMeta[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SessionRecordingMeta[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addSessionRecordingMeta(meta: SessionRecordingMeta): void {
  if (typeof window === "undefined") return;
  try {
    const existing = listSessionRecordings().filter((r) => r.id !== meta.id);
    window.localStorage.setItem(
      META_STORAGE_KEY,
      JSON.stringify([meta, ...existing].slice(0, 30))
    );
  } catch {
    // Ignore quota safely
  }
}

export async function deleteSessionRecording(id: string): Promise<void> {
  if (typeof window !== "undefined") {
    try {
      const remaining = listSessionRecordings().filter((r) => r.id !== id);
      window.localStorage.setItem(META_STORAGE_KEY, JSON.stringify(remaining));
    } catch {
      // Ignore safely
    }
  }
  await deleteRecordingBlob(id);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDurationSeconds(total: number): string {
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
