"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface DocumentPictureInPictureApi {
  requestWindow: (options?: {
    width?: number;
    height?: number;
  }) => Promise<Window>;
}

interface StudentPopoutState {
  roomCode: string;
  studentName: string;
  initials: string;
  roleLabel?: string;
  showMuteControl?: boolean;
  micOn: boolean;
  camOn: boolean;
  present: boolean;
  handRaised: boolean;
  mutedByHost: boolean;
  recording: boolean;
  stream: MediaStream | null;
}

interface UseStudentPopoutPipOptions {
  state: StudentPopoutState;
  onToggleHostMuteStudent: () => void;
  onNotify?: (title: string, description?: string) => void;
}

export function useStudentPopoutPip({
  state,
  onToggleHostMuteStudent,
  onNotify,
}: UseStudentPopoutPipOptions) {
  const [isPoppedOut, setIsPoppedOut] = useState(false);

  const pipWindowRef = useRef<Window | null>(null);
  const domRefs = useRef<{
    nameEl?: HTMLElement;
    statusEl?: HTMLElement;
    micBadgeEl?: HTMLElement;
    handBadgeEl?: HTMLElement;
    recBadgeEl?: HTMLElement;
    muteBtnEl?: HTMLButtonElement;
    videoEl?: HTMLVideoElement;
    avatarEl?: HTMLElement;
  }>({});

  const fallbackCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fallbackVideoRef = useRef<HTMLVideoElement | null>(null);

  const paintFallbackCanvas = useCallback((s: StudentPopoutState) => {
    const canvas = fallbackCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#141226";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle border
    ctx.strokeStyle = s.handRaised ? "#F59E0B" : "#334155";
    ctx.lineWidth = s.handRaised ? 8 : 3;
    ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

    // Avatar circle
    ctx.fillStyle = "#0EA5E9";
    ctx.beginPath();
    ctx.arc(canvas.width / 2, 74, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 24px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(s.initials, canvas.width / 2, 76);

    // Student Name
    ctx.font = "bold 18px system-ui, sans-serif";
    ctx.fillStyle = "#F7F7FC";
    ctx.fillText(s.studentName, canvas.width / 2, 130);

    // Audio / Presence status
    const statusText = !s.present
      ? "Awaiting Student"
      : s.mutedByHost
        ? "Host Muted"
        : s.micOn
          ? "Live Audio"
          : "Mic Muted";
    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.fillStyle =
      s.present && s.micOn && !s.mutedByHost ? "#34D399" : "#FB7185";
    ctx.fillText(statusText, canvas.width / 2, 156);

    if (s.handRaised) {
      ctx.fillStyle = "#FBBF24";
      ctx.fillRect(canvas.width / 2 - 70, 12, 140, 24);
      ctx.fillStyle = "#141226";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.fillText("HAND RAISED", canvas.width / 2, 24);
    }
  }, []);

  const syncDomPip = useCallback((s: StudentPopoutState) => {
    const refs = domRefs.current;
    if (!refs.nameEl) return;

    refs.nameEl.textContent = s.studentName;
    if (refs.statusEl) {
      const label = s.roleLabel ?? "Student";
      refs.statusEl.textContent = s.present
        ? s.camOn
          ? `Live ${label} Cam`
          : "Camera Paused"
        : `Awaiting ${label}`;
    }
    if (refs.micBadgeEl) {
      const activeAudio = s.micOn && !s.mutedByHost;
      refs.micBadgeEl.textContent = s.mutedByHost
        ? "Host Muted"
        : s.micOn
          ? "Live Audio"
          : "Muted";
      refs.micBadgeEl.style.background = activeAudio ? "#10B981" : "#E11D48";
    }
    if (refs.handBadgeEl) {
      refs.handBadgeEl.style.display = s.handRaised ? "inline-flex" : "none";
    }
    if (refs.recBadgeEl) {
      refs.recBadgeEl.style.display = s.recording ? "inline-flex" : "none";
    }
    if (refs.muteBtnEl) {
      refs.muteBtnEl.style.display = s.showMuteControl === false ? "none" : "inline-flex";
      refs.muteBtnEl.textContent = s.mutedByHost
        ? "Unmute Student"
        : "Mute Student";
    }
    if (refs.videoEl && refs.avatarEl) {
      if (s.stream && s.camOn) {
        if (refs.videoEl.srcObject !== s.stream) {
          refs.videoEl.srcObject = s.stream;
        }
        refs.videoEl.style.display = "block";
        refs.avatarEl.style.display = "none";
      } else {
        refs.videoEl.srcObject = null;
        refs.videoEl.style.display = "none";
        refs.avatarEl.style.display = "flex";
      }
    }
  }, []);

  // Keep open PiP view synced live with student interactions (hand raise, mic, cam, rec)
  useEffect(() => {
    if (!isPoppedOut) return;
    syncDomPip(state);
    paintFallbackCanvas(state);
  }, [isPoppedOut, state, syncDomPip, paintFallbackCanvas]);

  const closePip = useCallback(() => {
    if (pipWindowRef.current && !pipWindowRef.current.closed) {
      pipWindowRef.current.close();
    }
    pipWindowRef.current = null;
    domRefs.current = {};

    if (typeof document !== "undefined" && document.pictureInPictureElement) {
      void document.exitPictureInPicture().catch(() => {});
    }
    setIsPoppedOut(false);
  }, []);

  const openPip = useCallback(async (): Promise<boolean> => {
    if (typeof window === "undefined") return false;

    // 1. Document Picture-in-Picture API (stays on top of ALL OS windows & other screens)
    const docPip = (
      window as unknown as {
        documentPictureInPicture?: DocumentPictureInPictureApi;
      }
    ).documentPictureInPicture;

    if (docPip && typeof docPip.requestWindow === "function") {
      try {
        if (pipWindowRef.current && !pipWindowRef.current.closed) {
          pipWindowRef.current.focus();
          return true;
        }

        const pipWin = await docPip.requestWindow({
          width: 320,
          height: 224,
        });
        pipWindowRef.current = pipWin;

        const doc = pipWin.document;
        doc.title = `${state.studentName} · MentorArc Student Cam`;
        doc.body.style.cssText =
          "margin:0;padding:12px;background:#141226;color:#F7F7FC;font-family:system-ui,-apple-system,sans-serif;height:100vh;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;gap:8px;";

        const topRow = doc.createElement("div");
        topRow.style.cssText =
          "display:flex;align-items:center;justify-content:space-between;gap:6px;";

        const titleWrap = doc.createElement("div");
        titleWrap.style.cssText = "display:flex;align-items:center;gap:6px;min-width:0;";

        const liveDot = doc.createElement("span");
        liveDot.style.cssText =
          "width:8px;height:8px;border-radius:999px;background:#34D399;flex-shrink:0;";

        const nameEl = doc.createElement("span");
        nameEl.style.cssText =
          "font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";
        titleWrap.append(liveDot, nameEl);

        const badgeWrap = doc.createElement("div");
        badgeWrap.style.cssText = "display:flex;align-items:center;gap:4px;";

        const handBadgeEl = doc.createElement("span");
        handBadgeEl.textContent = "Hand Raised";
        handBadgeEl.style.cssText =
          "display:none;align-items:center;padding:2px 6px;border-radius:999px;background:#FBBF24;color:#141226;font-size:10px;font-weight:800;";

        const recBadgeEl = doc.createElement("span");
        recBadgeEl.textContent = "REC";
        recBadgeEl.style.cssText =
          "display:none;align-items:center;padding:2px 6px;border-radius:999px;background:#F05232;color:#fff;font-size:10px;font-weight:800;";

        badgeWrap.append(handBadgeEl, recBadgeEl);
        topRow.append(titleWrap, badgeWrap);

        // Stage area (video or avatar)
        const stageEl = doc.createElement("div");
        stageEl.style.cssText =
          "position:relative;flex:1;min-height:110px;border-radius:12px;overflow:hidden;background:#1E293B;border:1px solid #334155;display:flex;align-items:center;justify-content:center;";

        const videoEl = doc.createElement("video");
        videoEl.autoplay = true;
        videoEl.playsInline = true;
        videoEl.muted = true;
        videoEl.style.cssText =
          "display:none;width:100%;height:100%;object-fit:cover;";

        const avatarEl = doc.createElement("div");
        avatarEl.style.cssText =
          "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;";

        const circle = doc.createElement("div");
        circle.textContent = state.initials;
        circle.style.cssText =
          "width:48px;height:48px;border-radius:14px;background:linear-gradient(135deg,#0EA5E9,#4F46E5);color:#fff;font-weight:800;font-size:16px;display:flex;align-items:center;justify-content:center;";

        const statusEl = doc.createElement("span");
        statusEl.style.cssText = "font-size:11px;font-weight:600;color:#CBD5E1;";
        avatarEl.append(circle, statusEl);

        const micBadgeEl = doc.createElement("span");
        micBadgeEl.style.cssText =
          "position:absolute;bottom:6px;right:6px;padding:2px 7px;border-radius:8px;font-size:10px;font-weight:700;color:#fff;background:#10B981;";

        stageEl.append(videoEl, avatarEl, micBadgeEl);

        // Action row
        const footer = doc.createElement("div");
        footer.style.cssText = "display:flex;gap:6px;";

        const muteBtnEl = doc.createElement("button");
        muteBtnEl.type = "button";
        muteBtnEl.style.cssText =
          "flex:1;border:1px solid #475569;background:#1E293B;color:#F7F7FC;border-radius:8px;padding:6px 8px;font-size:11px;font-weight:700;cursor:pointer;";
        muteBtnEl.onclick = () => onToggleHostMuteStudent();

        const focusBtn = doc.createElement("button");
        focusBtn.type = "button";
        focusBtn.textContent = "Back to Class";
        focusBtn.style.cssText =
          "flex:1;border:none;background:#4F46E5;color:#FFFFFF;border-radius:8px;padding:6px 8px;font-size:11px;font-weight:700;cursor:pointer;";
        focusBtn.onclick = () => window.focus();

        footer.append(muteBtnEl, focusBtn);
        doc.body.append(topRow, stageEl, footer);

        domRefs.current = {
          nameEl,
          statusEl,
          micBadgeEl,
          handBadgeEl,
          recBadgeEl,
          muteBtnEl,
          videoEl,
          avatarEl,
        };
        syncDomPip(state);
        setIsPoppedOut(true);

        pipWin.addEventListener("pagehide", () => {
          pipWindowRef.current = null;
          domRefs.current = {};
          setIsPoppedOut(false);
        });
        return true;
      } catch {
        // Fall through to standard video Picture-in-Picture
      }
    }

    // 2. Fallback: Canvas -> Video -> standard requestPictureInPicture()
    if (
      typeof document !== "undefined" &&
      document.pictureInPictureEnabled
    ) {
      try {
        if (!fallbackCanvasRef.current) {
          const c = document.createElement("canvas");
          c.width = 320;
          c.height = 180;
          fallbackCanvasRef.current = c;
        }
        paintFallbackCanvas(state);

        if (!fallbackVideoRef.current) {
          const v = document.createElement("video");
          v.muted = true;
          v.playsInline = true;
          v.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;";
          document.body.appendChild(v);
          fallbackVideoRef.current = v;
        }

        const v = fallbackVideoRef.current;
        const stream =
          state.stream && state.camOn
            ? state.stream
            : fallbackCanvasRef.current.captureStream(2);
        v.srcObject = stream;
        await v.play();
        await v.requestPictureInPicture();
        setIsPoppedOut(true);
        v.onleavepictureinpicture = () => {
          setIsPoppedOut(false);
        };
        return true;
      } catch {
        onNotify?.(
          "Always-on-top popout blocked",
          "Allow pop-up/Picture-in-Picture in your browser to float Student Cam over other apps."
        );
      }
    } else {
      onNotify?.(
        "Use Chrome/Edge for Always-on-Top PiP",
        "Your browser does not support floating Picture-in-Picture windows over other apps."
      );
    }

    return false;
  }, [state, syncDomPip, paintFallbackCanvas, onToggleHostMuteStudent, onNotify]);

  // Close PiP window cleanly on unmount
  useEffect(() => {
    return () => {
      if (pipWindowRef.current && !pipWindowRef.current.closed) {
        pipWindowRef.current.close();
      }
      if (fallbackVideoRef.current) {
        fallbackVideoRef.current.remove();
        fallbackVideoRef.current = null;
      }
    };
  }, []);

  return {
    isPoppedOut,
    openPip,
    closePip,
  };
}
