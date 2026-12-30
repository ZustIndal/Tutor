"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  addSessionRecordingMeta,
  saveRecordingBlob,
  SessionRecordingMeta,
} from "@/modules/classroom/session-recordings";

export type RecordingCaptureMode = "board" | "screen" | "composite";

interface UseSessionRecorderOptions {
  roomCode: string;
  subject: string;
  topic: string;
  tutorName: string;
  studentName: string;
  getWhiteboardCanvas: () => HTMLCanvasElement | null;
  getScreenStream?: () => MediaStream | null;
  isScreenViewActive?: () => boolean;
  getLocalMicStream?: () => MediaStream | null;
  /** Future WebRTC remote peer (Teacher / Student) audio stream — auto-mixed when present. */
  getRemoteAudioStream?: () => MediaStream | null;
  onSaved?: (meta: SessionRecordingMeta) => void;
  onError?: (message: string) => void;
}

function pickSupportedMimeType(hasAudio: boolean): string {
  if (typeof window === "undefined" || !("MediaRecorder" in window)) {
    return "video/webm";
  }
  // Prefer MP4 (plays natively on Windows, macOS, mobile, and browsers),
  // and ONLY include an audio codec when the stream actually has an audio track!
  const candidates = hasAudio
    ? [
        "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
        "video/mp4",
        "video/webm;codecs=vp8,opus",
        "video/webm;codecs=vp9,opus",
        "video/webm",
      ]
    : [
        "video/mp4;codecs=avc1.42E01E",
        "video/mp4",
        "video/webm;codecs=vp8",
        "video/webm;codecs=vp9",
        "video/webm",
      ];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    } catch {
      // Ignore unsupported mime query safely
    }
  }
  return "";
}

function getBaseMimeType(mime: string, fallback = "video/webm"): string {
  const clean = mime.trim().split(";")[0];
  return clean || fallback;
}

function drawContained(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
  bgColor: string
) {
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, dstW, dstH);
  if (srcW <= 0 || srcH <= 0) return;
  const scale = Math.min(dstW / srcW, dstH / srcH);
  const drawW = Math.round(srcW * scale);
  const drawH = Math.round(srcH * scale);
  const offsetX = Math.round((dstW - drawW) / 2);
  const offsetY = Math.round((dstH - drawH) / 2);
  ctx.drawImage(source, offsetX, offsetY, drawW, drawH);
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), "image/png");
    } catch {
      resolve(null);
    }
  });
}

export function useSessionRecorder({
  roomCode,
  subject,
  topic,
  tutorName,
  studentName,
  getWhiteboardCanvas,
  getScreenStream,
  isScreenViewActive,
  getLocalMicStream,
  getRemoteAudioStream,
  onSaved,
  onError,
}: UseSessionRecorderOptions) {
  const [isRecording, setIsRecording] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [captureMode, setCaptureMode] = useState<RecordingCaptureMode>("composite");
  const [hasAudioTrack, setHasAudioTrack] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const ownedTracksRef = useRef<MediaStreamTrack[]>([]);
  const mixedAudioCtxRef = useRef<AudioContext | null>(null);
  const screenVideoElRef = useRef<HTMLVideoElement | null>(null);
  const attachedScreenStreamRef = useRef<MediaStream | null>(null);
  const connectedAudioTrackIdsRef = useRef<Set<string>>(new Set());
  const audioDestRef = useRef<MediaStreamAudioDestinationNode | null>(null);

  const pumpTimerRef = useRef<number | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);
  const activeSourceRef =
    useRef<SessionRecordingMeta["source"]>("whiteboard-video");
  const isRecordingRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (pumpTimerRef.current !== null) {
      window.clearInterval(pumpTimerRef.current);
      pumpTimerRef.current = null;
    }
  }, []);

  const cleanupResources = useCallback(() => {
    ownedTracksRef.current.forEach((t) => t.stop());
    ownedTracksRef.current = [];
    connectedAudioTrackIdsRef.current.clear();
    audioDestRef.current = null;
    attachedScreenStreamRef.current = null;
    if (screenVideoElRef.current) {
      screenVideoElRef.current.srcObject = null;
      screenVideoElRef.current = null;
    }
    if (mixedAudioCtxRef.current) {
      void mixedAudioCtxRef.current.close().catch(() => {});
      mixedAudioCtxRef.current = null;
    }
    setHasAudioTrack(false);
  }, []);

  const connectAudioStreamToMixer = useCallback(
    (stream: MediaStream | null | undefined) => {
      const ctx = mixedAudioCtxRef.current;
      const dest = audioDestRef.current;
      if (!ctx || !dest || !stream) return false;

      let addedAny = false;
      const tracks = stream.getAudioTracks();
      for (const track of tracks) {
        if (
          track.readyState !== "live" ||
          connectedAudioTrackIdsRef.current.has(track.id)
        ) {
          continue;
        }
        try {
          const src = ctx.createMediaStreamSource(new MediaStream([track]));
          src.connect(dest);
          connectedAudioTrackIdsRef.current.add(track.id);
          addedAny = true;
        } catch {
          // Ignore already-attached or restricted tracks safely
        }
      }
      return addedAny;
    },
    []
  );

  const finalizeAndPersist = useCallback(
    async (
      blob: Blob,
      durationSec: number,
      source: SessionRecordingMeta["source"]
    ) => {
      setIsSaving(true);
      const id = `REC-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const meta: SessionRecordingMeta = {
        id,
        roomCode,
        subject,
        topic,
        tutorName,
        studentName,
        recordedAt: new Date().toISOString(),
        durationSeconds: Math.max(1, durationSec),
        sizeBytes: blob.size,
        mimeType: getBaseMimeType(blob.type || "video/webm"),
        source,
      };
      await saveRecordingBlob(id, blob);
      addSessionRecordingMeta(meta);
      setIsSaving(false);
      onSaved?.(meta);
    },
    [roomCode, subject, topic, tutorName, studentName, onSaved]
  );

  const stopRecording = useCallback(async () => {
    if (!isRecordingRef.current) return;
    isRecordingRef.current = false;
    clearTimers();
    setIsRecording(false);

    const recorder = recorderRef.current;
    const elapsed = Math.max(
      1,
      Math.round((Date.now() - startedAtRef.current) / 1000)
    );

    if (recorder && recorder.state !== "inactive") {
      try {
        if (recorder.state === "recording") {
          recorder.requestData();
        }
      } catch {
        // Safe ignore if browser disallows requestData right before stop
      }
      recorder.stop();
      return;
    }

    const canvas = getWhiteboardCanvas();
    cleanupResources();
    setRecordingSeconds(0);
    if (canvas) {
      const pngBlob = await canvasToPngBlob(canvas);
      if (pngBlob) {
        await finalizeAndPersist(pngBlob, elapsed, "snapshot-fallback");
      }
    }
  }, [clearTimers, getWhiteboardCanvas, cleanupResources, finalizeAndPersist]);

  const startRecording = useCallback(
    async (mode: RecordingCaptureMode = "composite"): Promise<boolean> => {
      if (isRecordingRef.current) return true;
      setCaptureMode(mode);
      chunksRef.current = [];
      setRecordingSeconds(0);
      ownedTracksRef.current = [];
      connectedAudioTrackIdsRef.current.clear();

      // 1. Build 1280x720 even-dimension compositing canvas that seamlessly records
      // BOTH live whiteboard strokes AND live screen share whenever active
      const width = 1280;
      const height = 720;
      const recCanvas = document.createElement("canvas");
      recCanvas.width = width;
      recCanvas.height = height;
      const recCtx = recCanvas.getContext("2d");

      const hiddenVideo = document.createElement("video");
      hiddenVideo.muted = true;
      hiddenVideo.playsInline = true;
      hiddenVideo.autoplay = true;
      screenVideoElRef.current = hiddenVideo;

      let sawScreenFrame = false;
      let sawBoardFrame = false;

      const syncScreenVideoElement = (stream: MediaStream | null) => {
        if (attachedScreenStreamRef.current === stream) return;
        attachedScreenStreamRef.current = stream;
        hiddenVideo.srcObject = stream;
        if (stream) {
          void hiddenVideo.play().catch(() => {});
        }
      };

      const drawCompositeFrame = () => {
        if (!recCtx) return;

        // Dynamically attach/mix any newly started screen-share, mic, or remote teacher audio
        const screenStream = getScreenStream?.() ?? null;
        syncScreenVideoElement(screenStream);
        connectAudioStreamToMixer(screenStream);
        connectAudioStreamToMixer(getLocalMicStream?.() ?? null);
        connectAudioStreamToMixer(getRemoteAudioStream?.() ?? null);

        const wantScreen =
          (mode === "screen" || Boolean(isScreenViewActive?.())) &&
          Boolean(screenStream);

        if (
          wantScreen &&
          hiddenVideo.readyState >= 2 &&
          hiddenVideo.videoWidth > 0 &&
          hiddenVideo.videoHeight > 0
        ) {
          try {
            drawContained(
              recCtx,
              hiddenVideo,
              hiddenVideo.videoWidth,
              hiddenVideo.videoHeight,
              width,
              height,
              "#0F172A"
            );
            sawScreenFrame = true;
            return;
          } catch {
            // Fall through cleanly to whiteboard frame
          }
        }

        const wb = getWhiteboardCanvas();
        if (wb && wb.width > 0 && wb.height > 0) {
          try {
            drawContained(
              recCtx,
              wb,
              wb.width,
              wb.height,
              width,
              height,
              "#FFFFFF"
            );
            sawBoardFrame = true;
            return;
          } catch {
            // Ignore transient resize frame
          }
        }

        if (!sawScreenFrame && !sawBoardFrame) {
          recCtx.fillStyle = "#FFFFFF";
          recCtx.fillRect(0, 0, width, height);
        }
      };

      // 2. Prepare mixed audio track: Local Mic + Remote Peer (Teacher/Student) + Shared Screen Audio
      let hasAudio = false;
      let audioDestTrack: MediaStreamTrack | null = null;
      const AudioContextCtor =
        typeof window !== "undefined"
          ? window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
              .webkitAudioContext
          : undefined;

      if (AudioContextCtor) {
        try {
          const audioCtx = new AudioContextCtor();
          void audioCtx.resume().catch(() => {});
          const dest = audioCtx.createMediaStreamDestination();
          mixedAudioCtxRef.current = audioCtx;
          audioDestRef.current = dest;

          let localMicStream = getLocalMicStream?.() ?? null;
          if (
            (!localMicStream || localMicStream.getAudioTracks().length === 0) &&
            typeof window !== "undefined" &&
            window.isSecureContext &&
            navigator.mediaDevices?.getUserMedia
          ) {
            try {
              const fallbackMic = await navigator.mediaDevices.getUserMedia({
                audio: { echoCancellation: true, noiseSuppression: true },
              });
              ownedTracksRef.current.push(...fallbackMic.getTracks());
              localMicStream = fallbackMic;
            } catch {
              // Permission denied or no mic — proceed cleanly with video only
            }
          }

          const remoteStream = getRemoteAudioStream?.() ?? null;
          const screenStream = getScreenStream?.() ?? null;

          const gotLocal = connectAudioStreamToMixer(localMicStream);
          const gotRemote = connectAudioStreamToMixer(remoteStream);
          const gotScreenAudio = connectAudioStreamToMixer(screenStream);

          if (gotLocal || gotRemote || gotScreenAudio) {
            audioDestTrack = dest.stream.getAudioTracks()[0] ?? null;
            hasAudio = Boolean(audioDestTrack);
          } else {
            void audioCtx.close().catch(() => {});
            mixedAudioCtxRef.current = null;
            audioDestRef.current = null;
          }
        } catch {
          // Graceful fallback to video-only recording
        }
      }

      // 3. Draw initial frame & build final MediaStream (video + optional mixed audio)
      drawCompositeFrame();

      if (typeof recCanvas.captureStream !== "function") {
        cleanupResources();
        onError?.("Your browser does not support live canvas recording.");
        return false;
      }

      const canvasStream = recCanvas.captureStream(15);
      const canvasVideoTracks = canvasStream.getVideoTracks();
      ownedTracksRef.current.push(...canvasVideoTracks);

      const finalStream = new MediaStream();
      canvasVideoTracks.forEach((t) => finalStream.addTrack(t));
      if (audioDestTrack && hasAudio) {
        finalStream.addTrack(audioDestTrack);
      }

      setHasAudioTrack(hasAudio);
      activeSourceRef.current =
        sawScreenFrame || mode === "screen"
          ? "screen-video"
          : "whiteboard-video";

      startedAtRef.current = Date.now();
      isRecordingRef.current = true;
      setIsRecording(true);

      pumpTimerRef.current = window.setInterval(
        drawCompositeFrame,
        Math.round(1000 / 15)
      );
      timerRef.current = window.setInterval(() => {
        setRecordingSeconds(
          Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000))
        );
      }, 1000);

      if (typeof window !== "undefined" && "MediaRecorder" in window) {
        try {
          const trackHasAudio = finalStream.getAudioTracks().length > 0;
          const preferredMime = pickSupportedMimeType(trackHasAudio);
          const recorder = preferredMime
            ? new MediaRecorder(finalStream, {
                mimeType: preferredMime,
                videoBitsPerSecond: 1_500_000,
                audioBitsPerSecond: trackHasAudio ? 64_000 : undefined,
              })
            : new MediaRecorder(finalStream, {
                videoBitsPerSecond: 1_500_000,
              });
          recorderRef.current = recorder;

          recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) {
              chunksRef.current.push(ev.data);
            }
          };

          recorder.onstop = () => {
            const elapsed = Math.max(
              1,
              Math.round((Date.now() - startedAtRef.current) / 1000)
            );
            const finalMime = getBaseMimeType(
              recorder.mimeType || preferredMime || "video/webm"
            );
            const blob = new Blob(chunksRef.current, { type: finalMime });
            chunksRef.current = [];
            recorderRef.current = null;
            const recordedSource = sawScreenFrame
              ? "screen-video"
              : activeSourceRef.current;
            cleanupResources();
            setRecordingSeconds(0);
            if (blob.size > 0) {
              void finalizeAndPersist(blob, elapsed, recordedSource);
            } else {
              const wb = getWhiteboardCanvas();
              if (wb) {
                void canvasToPngBlob(wb).then((png) => {
                  if (png) {
                    void finalizeAndPersist(png, elapsed, "snapshot-fallback");
                  }
                });
              }
            }
          };

          recorder.start(250);
          return true;
        } catch {
          clearTimers();
          cleanupResources();
          isRecordingRef.current = false;
          setIsRecording(false);
          onError?.("Could not start video recorder in this browser.");
          return false;
        }
      }

      return true;
    },
    [
      getWhiteboardCanvas,
      getScreenStream,
      isScreenViewActive,
      getLocalMicStream,
      getRemoteAudioStream,
      connectAudioStreamToMixer,
      clearTimers,
      cleanupResources,
      finalizeAndPersist,
      onError,
    ]
  );

  // Stop & release owned capture tracks cleanly on unmount
  useEffect(() => {
    return () => {
      clearTimers();
      const rec = recorderRef.current;
      if (rec && rec.state !== "inactive") {
        rec.stop();
      } else {
        cleanupResources();
      }
    };
  }, [clearTimers, cleanupResources]);

  return {
    isRecording,
    isSaving,
    recordingSeconds,
    captureMode,
    hasAudioTrack,
    startRecording,
    stopRecording,
  };
}
