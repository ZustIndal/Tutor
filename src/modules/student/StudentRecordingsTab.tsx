"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Download,
  Film,
  PlayCircle,
  Trash2,
  Video,
} from "lucide-react";
import {
  deleteSessionRecording,
  formatBytes,
  formatDurationSeconds,
  getRecordingBlob,
  listSessionRecordings,
  SessionRecordingMeta,
} from "@/modules/classroom/session-recordings";
import { useToasts } from "@/components/providers/PlatformProvider";
import { ModalDialog } from "@/components/ui/ModalDialog";

interface StudentRecordingsTabProps {
  studentRoomCode: string;
}

export function StudentRecordingsTab({
  studentRoomCode,
}: StudentRecordingsTabProps) {
  const { addToast } = useToasts();
  const [recordings, setRecordings] = useState<SessionRecordingMeta[]>([]);
  const [activeMeta, setActiveMeta] = useState<SessionRecordingMeta | null>(null);
  const [activeUrl, setActiveUrl] = useState<string | null>(null);
  const [loadingBlob, setLoadingBlob] = useState(false);
  const [playbackError, setPlaybackError] = useState(false);

  useEffect(() => {
    setRecordings(listSessionRecordings());
  }, []);

  // Revoke object URL on change / unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      if (activeUrl) URL.revokeObjectURL(activeUrl);
    };
  }, [activeUrl]);

  const handleOpenReplay = async (meta: SessionRecordingMeta) => {
    if (activeUrl) {
      URL.revokeObjectURL(activeUrl);
      setActiveUrl(null);
    }
    setActiveMeta(meta);
    setPlaybackError(false);
    setLoadingBlob(true);
    const blob = await getRecordingBlob(meta.id);
    setLoadingBlob(false);
    if (blob) {
      const normalizedBlob = blob.type
        ? blob
        : new Blob([blob], { type: meta.mimeType || "video/webm" });
      setActiveUrl(URL.createObjectURL(normalizedBlob));
    } else {
      addToast({
        title: "Recording file unavailable",
        description:
          "Browser storage may have cleared the saved video blob. Re-record in the classroom to watch again.",
        variant: "warning",
      });
    }
  };

  const handleCloseReplay = () => {
    if (activeUrl) {
      URL.revokeObjectURL(activeUrl);
      setActiveUrl(null);
    }
    setPlaybackError(false);
    setActiveMeta(null);
  };

  const getFileExtension = (meta: SessionRecordingMeta) => {
    if (meta.source === "snapshot-fallback" || meta.mimeType.includes("png")) {
      return "png";
    }
    if (meta.mimeType.includes("mp4")) return "mp4";
    return "webm";
  };

  const handleDownload = async (meta: SessionRecordingMeta) => {
    const blob = await getRecordingBlob(meta.id);
    if (!blob) {
      addToast({
        title: "Unable to download",
        description: "Recording file was not found in browser storage.",
        variant: "warning",
      });
      return;
    }
    const normalizedBlob = blob.type
      ? blob
      : new Blob([blob], { type: meta.mimeType || "video/webm" });
    const url = URL.createObjectURL(normalizedBlob);
    const a = document.createElement("a");
    const ext = getFileExtension(meta);
    a.href = url;
    a.download = `${meta.roomCode.toLowerCase()}-${meta.id.toLowerCase()}.${ext}`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    addToast({
      title: `Downloaded ${meta.subject} recording`,
      variant: "success",
    });
  };

  const handleDelete = async (id: string) => {
    await deleteSessionRecording(id);
    setRecordings((prev) => prev.filter((r) => r.id !== id));
    if (activeMeta?.id === id) handleCloseReplay();
    addToast({ title: "Recording deleted", variant: "info" });
  };

  if (recordings.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
        <Film className="mx-auto h-10 w-10 text-slate-300" />
        <h3 className="mt-3 text-sm font-extrabold text-slate-900">
          No recorded sessions yet
        </h3>
        <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 leading-relaxed">
          During any live class, click <strong>Record Session</strong> in the
          bottom toolbar to capture your tutor&apos;s whiteboard lesson and watch it
          later right here.
        </p>
        <Link
          href={`/classroom?room=${encodeURIComponent(studentRoomCode)}`}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#F05232]"
        >
          <Video className="h-3.5 w-3.5" />
          Open Live Classroom
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {recordings.map((rec) => {
          const dateLabel = new Date(rec.recordedAt).toLocaleString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          });

          return (
            <article
              key={rec.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-lg bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-[#F05232]">
                    {rec.subject}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 tabular-nums">
                    <Clock className="h-3 w-3" />
                    {formatDurationSeconds(rec.durationSeconds)}
                  </span>
                </div>

                <h3 className="mt-2 text-sm font-extrabold text-slate-900">
                  {rec.topic}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Tutor: <strong className="text-slate-700">{rec.tutorName}</strong> ·{" "}
                  {rec.roomCode}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 tabular-nums">
                  <span>{dateLabel}</span>
                  <span>·</span>
                  <span>{formatBytes(rec.sizeBytes)}</span>
                  <span>·</span>
                  <span className="font-semibold text-[#0EA5E9]">
                    {rec.source === "snapshot-fallback"
                      ? "PNG Snapshot"
                      : rec.mimeType.includes("mp4")
                        ? "MP4 Replay"
                        : "WebM Replay"}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => void handleOpenReplay(rec)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  <PlayCircle className="h-3.5 w-3.5" />
                  Watch Later
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Download ${rec.topic} recording`}
                    onClick={() => void handleDownload(rec)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${rec.topic} recording`}
                    onClick={() => void handleDelete(rec.id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-[#F05232] hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Replay Video Modal */}
      <ModalDialog
        open={Boolean(activeMeta)}
        onClose={handleCloseReplay}
        title={activeMeta ? `${activeMeta.subject} · Replay` : "Session Replay"}
        subtitle={
          activeMeta
            ? `${activeMeta.topic} · Tutor: ${activeMeta.tutorName} (${formatDurationSeconds(
                activeMeta.durationSeconds
              )})`
            : undefined
        }
        maxWidthClass="max-w-3xl"
      >
        {loadingBlob ? (
          <div className="py-12 text-center text-xs font-semibold text-slate-500">
            Loading saved session video...
          </div>
        ) : activeUrl && activeMeta ? (
          <div className="space-y-3">
            {activeMeta.source === "snapshot-fallback" ? (
              <img
                src={activeUrl}
                alt={`Recorded whiteboard snapshot for ${activeMeta.topic}`}
                className="max-h-[65vh] w-full rounded-xl border border-slate-200 bg-white object-contain"
              />
            ) : playbackError ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-center text-xs text-amber-900">
                <p className="font-bold">
                  Yeh purani recording play nahi ho pa rahi (corrupted/unsupported codec).
                </p>
                <p className="mt-1 text-[11px] text-amber-800">
                  Is recording ko delete karke live classroom mein ek nayi recording banayein — ab MP4/clean WebM codec aur steady frame pump ke saath save hogi.
                </p>
              </div>
            ) : (
              <video
                key={activeUrl}
                src={activeUrl}
                controls
                playsInline
                preload="metadata"
                onError={() => setPlaybackError(true)}
                className="max-h-[65vh] w-full rounded-xl bg-slate-950"
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-500">
                Stored securely in your browser (offline-capable).
              </span>
              <button
                type="button"
                onClick={() => void handleDownload(activeMeta)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-100"
              >
                <Download className="h-3.5 w-3.5 text-[#0EA5E9]" />
                Download Copy
              </button>
            </div>
          </div>
        ) : (
          <p className="py-8 text-center text-xs text-slate-500">
            Could not load recording file from local browser storage.
          </p>
        )}
      </ModalDialog>
    </div>
  );
}
