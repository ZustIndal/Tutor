"use client";

export interface SharedNoteRecord {
  id: string;
  studentId: string;
  studentName: string;
  tutorName: string;
  subject: string;
  title: string;
  message: string;
  attachmentName?: string;
  attachmentType?: string;
  attachmentSize?: number;
  createdAt: string; // ISO string
}

const META_STORAGE_KEY = "mentorarc:shared-notes:v1";
const DB_NAME = "mentorarc-notes-db";
const STORE_NAME = "files";
const CHANNEL_NAME = "mentorarc:shared-notes";

export const INITIAL_SHARED_NOTES: SharedNoteRecord[] = [
  {
    id: "NOTE-101",
    studentId: "STU-8841",
    studentName: "Aarav Sharma",
    tutorName: "Dr. Ananya Rao",
    subject: "AP Calculus",
    title: "Polar Curves Formula Cheat Sheet",
    message:
      "Key formulas for dy/dx in polar form, area inside inner loops, and arc length. Review before Wednesday's live class.",
    createdAt: "2026-12-22T14:30:00.000Z",
  },
  {
    id: "NOTE-102",
    studentId: "STU-8912",
    studentName: "Maya Lin",
    tutorName: "Dr. Ananya Rao",
    subject: "Physics",
    title: "Free-Body Diagram Worked Examples",
    message:
      "3 step-by-step pulley and inclined-plane tension problems to practice before your quiz.",
    createdAt: "2026-12-23T11:15:00.000Z",
  },
];

function openNotesDb(): Promise<IDBDatabase> {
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

export async function saveNoteFileBlob(id: string, file: Blob): Promise<void> {
  try {
    const db = await openNotesDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(file, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Graceful noop if IndexedDB blocked
  }
}

export async function getNoteFileBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openNotesDb();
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

export async function deleteNoteFileBlob(id: string): Promise<void> {
  try {
    const db = await openNotesDb();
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

export function listSharedNotes(): SharedNoteRecord[] {
  if (typeof window === "undefined") return INITIAL_SHARED_NOTES;
  try {
    const raw = window.localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return INITIAL_SHARED_NOTES;
    const parsed = JSON.parse(raw) as SharedNoteRecord[];
    return Array.isArray(parsed) ? parsed : INITIAL_SHARED_NOTES;
  } catch {
    return INITIAL_SHARED_NOTES;
  }
}

export function notifySharedNotesUpdated(): void {
  if (typeof window === "undefined" || !("BroadcastChannel" in window)) return;
  try {
    const ch = new BroadcastChannel(CHANNEL_NAME);
    ch.postMessage({ type: "notes-updated", ts: Date.now() });
    ch.close();
  } catch {
    // Ignore safely
  }
}

export function subscribeSharedNotes(onUpdate: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const ch =
    "BroadcastChannel" in window ? new BroadcastChannel(CHANNEL_NAME) : null;
  if (ch) {
    ch.onmessage = () => onUpdate();
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === META_STORAGE_KEY) onUpdate();
  };
  window.addEventListener("storage", onStorage);

  return () => {
    ch?.close();
    window.removeEventListener("storage", onStorage);
  };
}

export async function createSharedNote(
  note: Omit<SharedNoteRecord, "id" | "createdAt">,
  file?: File | null
): Promise<SharedNoteRecord> {
  const created: SharedNoteRecord = {
    ...note,
    id: `NOTE-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    attachmentName: file?.name ?? note.attachmentName,
    attachmentType: file?.type ?? note.attachmentType,
    attachmentSize: file?.size ?? note.attachmentSize,
    createdAt: new Date().toISOString(),
  };

  if (file) {
    await saveNoteFileBlob(created.id, file);
  }

  if (typeof window !== "undefined") {
    try {
      const existing = listSharedNotes();
      window.localStorage.setItem(
        META_STORAGE_KEY,
        JSON.stringify([created, ...existing].slice(0, 100))
      );
    } catch {
      // Ignore quota safely
    }
  }

  notifySharedNotesUpdated();
  return created;
}

export async function deleteSharedNote(id: string): Promise<void> {
  if (typeof window !== "undefined") {
    try {
      const remaining = listSharedNotes().filter((n) => n.id !== id);
      window.localStorage.setItem(META_STORAGE_KEY, JSON.stringify(remaining));
    } catch {
      // Ignore safely
    }
  }
  await deleteNoteFileBlob(id);
  notifySharedNotesUpdated();
}

export function formatFileSize(bytes?: number): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
