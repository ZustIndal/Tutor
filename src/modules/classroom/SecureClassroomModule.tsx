"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PhoneOff, PictureInPicture2, ShieldAlert } from "lucide-react";
import { ClassroomRoom } from "@/types";
import { BRAND_CONFIG } from "@/lib/brand";
import { ROLE_PORTAL_META } from "@/lib/navigation";
import {
  usePlatformData,
  usePreferences,
  useToasts,
} from "@/components/providers/PlatformProvider";
import {
  buildSessionId,
  ClassroomChatMessage,
  createClassroomChannel,
  createInitialPage,
  flushPersistedRoomState,
  getClassroomSessionUrl,
  getClassroomStorageKey,
  isValidClassroomSignal,
  listRoomSessions,
  LiveRoomState,
  loadPersistedRoomState,
  normalizeRoomPages,
  PTM_MAX_DURATION_MS,
  PTM_MAX_DURATION_SEC,
  savePersistedRoomState,
  SessionSummaryMeta,
  WhiteboardPage,
  WhiteboardStroke,
} from "@/modules/classroom/classroom-signaling";
import { useMediaPreview } from "@/modules/classroom/useMediaPreview";
import { useSessionRecorder } from "@/modules/classroom/useSessionRecorder";
import { useStudentPopoutPip } from "@/modules/classroom/useStudentPopoutPip";
import {
  formatDurationSeconds,
  SessionRecordingMeta,
} from "@/modules/classroom/session-recordings";
import { saveDailySessionResource } from "@/modules/classroom/session-archive";
import { ClassroomWhiteboard } from "@/modules/classroom/ClassroomWhiteboard";
import { ClassroomSecurityPanel } from "@/modules/classroom/ClassroomSecurityPanel";
import { FloatingCameraCard } from "@/modules/classroom/FloatingCameraCard";
import {
  LiveSessionTimer,
  VideoTile,
} from "@/modules/classroom/ClassroomVideoTiles";
import {
  ClassroomEndedView,
  ClassroomLobby,
} from "@/modules/classroom/ClassroomLobby";
import {
  ClassroomTopBar,
  MobileWorkspaceView,
} from "@/modules/classroom/ClassroomTopBar";
import {
  ScreenShareStage,
  ScreenShareSwitcher,
} from "@/modules/classroom/ScreenShareStage";
import { ClassroomChatCard } from "@/modules/classroom/ClassroomChatCard";
import { SlideDrawer } from "@/components/ui/SlideDrawer";
import { cn } from "@/lib/utils";

type ClassroomStage = "lobby" | "waiting" | "live" | "ended";
type RightPanelTab = "chat" | "security";

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export function SecureClassroomModule() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedRoomParam = searchParams.get("room")?.trim() || "";
  const requestedDateParam = searchParams.get("date")?.trim() || "";
  const requestedTimeParam = searchParams.get("time")?.trim() || "";

  const { hydrated, isAuthenticated, activeRole } = usePreferences();
  const {
    classrooms,
    currentAccount,
    lectures,
    ptms,
    confirmPtmRequest,
    completePtmMeeting,
    switchRoleDemo,
  } = usePlatformData();
  const { addToast } = useToasts();

  const senderIdRef = useRef(
    `client-${Math.random().toString(36).slice(2, 9)}`
  );
  const channelRef = useRef<BroadcastChannel | null>(null);

  const room: ClassroomRoom = useMemo(() => {
    const matched = classrooms.find(
      (r) =>
        r.roomCode.toLowerCase() === requestedRoomParam.toLowerCase() ||
        r.id.toLowerCase() === requestedRoomParam.toLowerCase()
    );
    if (matched) return matched;

    if (activeRole === "student" && currentAccount) {
      const forStudent = classrooms.find(
        (r) => r.studentName.toLowerCase() === currentAccount.name.toLowerCase()
      );
      if (forStudent) return forStudent;
    }

    const firstLecture = lectures[0];
    if (requestedRoomParam && firstLecture) {
      const upperCode = requestedRoomParam.toUpperCase();
      const isPtmRoom = upperCode.startsWith("PTM-");
      const isCounsellorRoom = upperCode.startsWith("CNS-");
      return {
        id: requestedRoomParam,
        roomCode: requestedRoomParam,
        studentId: firstLecture.studentId,
        studentName: isCounsellorRoom
          ? "Academic Counsellor"
          : firstLecture.studentName,
        tutorName: firstLecture.respondedBy,
        subject: isPtmRoom
          ? "Virtual PTM"
          : isCounsellorRoom
            ? "Counsellor Meeting"
            : firstLecture.subject,
        topic: isPtmRoom
          ? "Parent-Teacher Review Meeting"
          : isCounsellorRoom
            ? "Private Tutor ↔ Counsellor Sync"
            : firstLecture.courseName,
        date: firstLecture.startDate,
        startTimeIST: firstLecture.preferredTimings.timeIST,
        studentTimezone: firstLecture.studentTimezone,
        status: "Live Now",
        whiteboardReady: true,
        avChecked: true,
        participants: 2,
        passcode: "8841",
        waitingRoomEnabled: true,
        encryptionLabel: "DTLS-SRTP · E2EE Verified",
      };
    }

    return (
      classrooms[0] ?? {
        id: "RM-DEFAULT",
        roomCode: "ARC-8841-LIVE",
        studentId: "STU-8841",
        studentName: "Aarav Sharma",
        tutorName: BRAND_CONFIG.defaultTeacher.name,
        subject: "Mathematics",
        topic: "1-on-1 Live Coaching",
        date: "2026-12-29",
        startTimeIST: "19:30",
        studentTimezone: "IST",
        status: "Live Now",
        whiteboardReady: true,
        avChecked: true,
        participants: 2,
        passcode: "8841",
        waitingRoomEnabled: true,
        encryptionLabel: "DTLS-SRTP · E2EE Verified",
      }
    );
  }, [classrooms, requestedRoomParam, activeRole, currentAccount, lectures]);

  const upperRoomCode = room.roomCode.toUpperCase();
  const isPtmRoom = upperRoomCode.startsWith("PTM-");
  const isCounsellorRoom = upperRoomCode.startsWith("CNS-");
  const isMeetingRoom = isPtmRoom || isCounsellorRoom;
  const isHost =
    activeRole === "tutor" ||
    (activeRole === "admin" && isMeetingRoom);
  const isOneToOne = room.participants <= 2;
  const isAuthorizedParticipant = isCounsellorRoom
    ? activeRole === "tutor" || activeRole === "admin"
    : isPtmRoom
      ? activeRole === "tutor" ||
        activeRole === "parent" ||
        activeRole === "admin"
      : activeRole === "tutor" || activeRole === "student";

  const matchedPtm = useMemo(() => {
    if (!isPtmRoom) return null;
    const baseId = room.roomCode.replace(/-LIVE$/i, "").toLowerCase();
    return ptms.find((p) => p.id.toLowerCase() === baseId) ?? null;
  }, [isPtmRoom, room.roomCode, ptms]);

  const isPtmApproved =
    !isPtmRoom ||
    (matchedPtm
      ? matchedPtm.requestStatus === "Approved" ||
        matchedPtm.meetingStatus === "Completed"
      : true);

  const myParticipantRole: "tutor" | "student" | "parent" | "counsellor" =
    activeRole === "admin"
      ? "counsellor"
      : activeRole === "parent"
        ? "parent"
        : activeRole === "tutor"
          ? "tutor"
          : "student";

  const expectedPasscode = room.passcode ?? "8841";
  const sessionDate = requestedDateParam || room.date;
  const sessionTimeIST = requestedTimeParam || room.startTimeIST;
  const sessionId = useMemo(
    () => buildSessionId(room.roomCode, sessionDate, sessionTimeIST),
    [room.roomCode, sessionDate, sessionTimeIST]
  );
  const [pastSessions, setPastSessions] = useState<SessionSummaryMeta[]>([]);
  const tutorDisplayName =
    myParticipantRole === "tutor" && currentAccount
      ? currentAccount.name
      : room.tutorName ?? BRAND_CONFIG.defaultTeacher.name;
  const studentDisplayName =
    (activeRole === "student" || activeRole === "parent") && currentAccount
      ? currentAccount.name
      : room.studentName;
  const counsellorDisplayName =
    myParticipantRole === "counsellor" && currentAccount
      ? currentAccount.name
      : matchedPtm?.counsellor ?? "Neha Kulkarni";
  const parentDisplayName =
    myParticipantRole === "parent" && currentAccount
      ? currentAccount.name
      : matchedPtm?.parentName ?? "Vikram Sharma";
  const myDisplayName =
    myParticipantRole === "counsellor"
      ? counsellorDisplayName
      : myParticipantRole === "parent"
        ? parentDisplayName
        : myParticipantRole === "tutor"
          ? tutorDisplayName
          : studentDisplayName;

  const [stage, setStage] = useState<ClassroomStage>("lobby");
  const [viewingArchive, setViewingArchive] = useState(false);
  const [ptmNowMs, setPtmNowMs] = useState(() => Date.now());
  const ptmAutoEndedRef = useRef(false);
  const isPtmMarkedCompleted =
    isPtmRoom && matchedPtm?.meetingStatus === "Completed";
  const shouldAutoStartMedia =
    hydrated &&
    isAuthenticated &&
    isAuthorizedParticipant &&
    isPtmApproved &&
    !isPtmMarkedCompleted &&
    !viewingArchive &&
    (stage === "lobby" || stage === "waiting" || stage === "live");

  const {
    state: media,
    toggleCamera,
    toggleMic,
    selectMicDevice,
    toggleScreenShare,
    toggleScreenPause,
    setScreenQualityMode,
    stopAllMedia,
  } = useMediaPreview(
    true,
    true,
    stage === "lobby" || stage === "waiting",
    shouldAutoStartMedia
  );

  const [rightTab, setRightTab] = useState<RightPanelTab>("chat");
  const [mobileView, setMobileView] = useState<MobileWorkspaceView>("stage");
  const [stageFocus, setStageFocus] = useState<"screen" | "whiteboard">(
    "whiteboard"
  );
  const [isScreenFullscreen, setIsScreenFullscreen] = useState(false);
  const [pinInput, setPinInput] = useState(expectedPasscode);
  const [pinError, setPinError] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [isVideoRowVisible, setIsVideoRowVisible] = useState(true);
  const [floatingMinimized, setFloatingMinimized] = useState(false);
  const [floatingShowBoth, setFloatingShowBoth] = useState(false);
  const [securityDrawerOpen, setSecurityDrawerOpen] = useState(false);
  const [studentViewPageIndex, setStudentViewPageIndex] = useState<
    number | null
  >(null);

  const videoRowRef = useRef<HTMLDivElement>(null);
  const whiteboardCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sharedScreenBoxRef = useRef<HTMLDivElement>(null);
  const prevScreenShareActiveRef = useRef(false);
  const isStartingShareRef = useRef(false);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const isScreenViewActiveRef = useRef(false);
  const redoStacksRef = useRef<Map<string, WhiteboardStroke[]>>(new Map());
  const [redoVersion, setRedoVersion] = useState(0);
  const [deletedPages, setDeletedPages] = useState<
    Array<{ page: WhiteboardPage; index: number; label: string }>
  >([]);
  const [showRestoreBanner, setShowRestoreBanner] = useState(false);
  const restoreBannerTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (restoreBannerTimerRef.current !== null) {
        window.clearTimeout(restoreBannerTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    screenStreamRef.current = media.screenStream;
  }, [media.screenStream]);

  useEffect(() => {
    micStreamRef.current = media.micStream;
  }, [media.micStream]);

  useEffect(() => {
    isScreenViewActiveRef.current =
      stageFocus === "screen" && Boolean(media.screenStream);
  }, [stageFocus, media.screenStream]);

  const handleCanvasReady = useCallback((canvas: HTMLCanvasElement | null) => {
    whiteboardCanvasRef.current = canvas;
  }, []);

  const recorder = useSessionRecorder({
    roomCode: room.roomCode,
    subject: room.subject,
    topic: room.topic,
    tutorName: tutorDisplayName,
    studentName: studentDisplayName,
    getWhiteboardCanvas: useCallback(() => whiteboardCanvasRef.current, []),
    getScreenStream: useCallback(() => screenStreamRef.current, []),
    isScreenViewActive: useCallback(() => isScreenViewActiveRef.current, []),
    getLocalMicStream: useCallback(() => micStreamRef.current, []),
    // Ready slot for future WebRTC remote peer (Teacher / Student) audio stream
    getRemoteAudioStream: useCallback(() => null, []),
    onSaved: useCallback(
      (meta: SessionRecordingMeta) => {
        addToast({
          title: "Recording saved to Watch Later!",
          description: `${meta.subject} (${formatDurationSeconds(
            meta.durationSeconds
          )}) is ready in Student Portal → Recordings.`,
          variant: "success",
        });
      },
      [addToast]
    ),
    onError: useCallback(
      (message: string) => {
        addToast({
          title: "Recording notice",
          description: message,
          variant: "info",
        });
      },
      [addToast]
    ),
  });

  const [roomState, setRoomState] = useState<LiveRoomState>(() =>
    loadPersistedRoomState(
      room.roomCode,
      sessionId,
      sessionDate,
      sessionTimeIST,
      tutorDisplayName,
      studentDisplayName,
      room.waitingRoomEnabled ?? true
    )
  );

  // Flush any pending debounced whiteboard writes when closing tab or switching session
  useEffect(() => {
    const flush = () => flushPersistedRoomState(sessionId);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("beforeunload", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("beforeunload", flush);
      document.removeEventListener("visibilitychange", onVisibility);
      flush();
    };
  }, [sessionId]);

  useEffect(() => {
    if (stage !== "live") {
      setIsVideoRowVisible(true);
      return;
    }
    const target = videoRowRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVideoRowVisible(entry.isIntersecting);
      },
      { threshold: 0.12 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [stage, mobileView]);

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [hydrated, isAuthenticated, router]);

  useEffect(() => {
    const initial = loadPersistedRoomState(
      room.roomCode,
      sessionId,
      sessionDate,
      sessionTimeIST,
      tutorDisplayName,
      studentDisplayName,
      room.waitingRoomEnabled ?? true
    );
    redoStacksRef.current.clear();
    setRedoVersion((v) => v + 1);
    setDeletedPages([]);
    setShowRestoreBanner(false);
    setViewingArchive(initial.sessionEnded);
    setStudentViewPageIndex(null);
    setRoomState(initial);
    setPastSessions(listRoomSessions(room.roomCode));
    setPinInput(expectedPasscode);
    setPinError("");
  }, [
    room.roomCode,
    sessionId,
    sessionDate,
    sessionTimeIST,
    tutorDisplayName,
    studentDisplayName,
    room.waitingRoomEnabled,
    expectedPasscode,
  ]);

  const broadcastStateUpdate = useCallback(
    (nextState: LiveRoomState, immediate = false) => {
      savePersistedRoomState(nextState, immediate);
      if (immediate) {
        setPastSessions(listRoomSessions(nextState.roomCode));
      }
      channelRef.current?.postMessage({
        type: "state-sync",
        sessionId: nextState.sessionId,
        roomCode: nextState.roomCode,
        senderId: senderIdRef.current,
        state: nextState,
      });
    },
    []
  );

  const updateAndSyncRoom = useCallback(
    (updater: (prev: LiveRoomState) => LiveRoomState, immediate = false) => {
      setRoomState((prev) => {
        const next = { ...updater(prev), updatedAt: Date.now() };
        broadcastStateUpdate(next, immediate);
        return next;
      });
    },
    [broadcastStateUpdate]
  );

  // Cross-tab BroadcastChannel + localStorage fallback scoped strictly by sessionId
  useEffect(() => {
    const ch = createClassroomChannel(sessionId);
    channelRef.current = ch;

    const handleSignal = (raw: unknown) => {
      if (!isValidClassroomSignal(raw, sessionId, senderIdRef.current)) {
        return;
      }

      if (raw.type === "state-sync") {
        const { pages, activePageIndex } = normalizeRoomPages(raw.state);
        const normalized: LiveRoomState = {
          ...raw.state,
          studentCanDraw: false,
          pages,
          activePageIndex,
          strokes: pages[activePageIndex]?.strokes ?? [],
        };
        setRoomState(normalized);
        savePersistedRoomState(normalized);
      } else if (raw.type === "stroke-add") {
        if (raw.stroke.authorRole !== "tutor") return;
        setRoomState((prev) => {
          const pages = prev.pages.map((p) =>
            p.id === raw.pageId
              ? { ...p, strokes: [...p.strokes, raw.stroke].slice(-250) }
              : p
          );
          const next = {
            ...prev,
            pages,
            strokes: pages[prev.activePageIndex]?.strokes ?? [],
          };
          savePersistedRoomState(next);
          return next;
        });
      } else if (raw.type === "board-clear") {
        setRoomState((prev) => {
          const pages = prev.pages.map((p) =>
            p.id === raw.pageId ? { ...p, strokes: [] } : p
          );
          const next = {
            ...prev,
            pages,
            strokes: pages[prev.activePageIndex]?.strokes ?? [],
          };
          savePersistedRoomState(next);
          return next;
        });
      } else if (raw.type === "board-undo") {
        setRoomState((prev) => {
          const pages = prev.pages.map((p) =>
            p.id === raw.pageId
              ? { ...p, strokes: p.strokes.filter((s) => s.id !== raw.strokeId) }
              : p
          );
          const next = {
            ...prev,
            pages,
            strokes: pages[prev.activePageIndex]?.strokes ?? [],
          };
          savePersistedRoomState(next);
          return next;
        });
      } else if (raw.type === "page-add") {
        setStudentViewPageIndex(null);
        setRoomState((prev) => {
          const exists = prev.pages.some((p) => p.id === raw.page.id);
          const pages = exists ? prev.pages : [...prev.pages, raw.page];
          const activePageIndex = Math.min(
            Math.max(0, raw.activePageIndex),
            pages.length - 1
          );
          const next = {
            ...prev,
            pages,
            activePageIndex,
            strokes: pages[activePageIndex]?.strokes ?? [],
          };
          savePersistedRoomState(next);
          return next;
        });
      } else if (raw.type === "page-switch") {
        setStudentViewPageIndex(null);
        setRoomState((prev) => {
          const activePageIndex = Math.min(
            Math.max(0, raw.activePageIndex),
            prev.pages.length - 1
          );
          const next = {
            ...prev,
            activePageIndex,
            strokes: prev.pages[activePageIndex]?.strokes ?? [],
          };
          savePersistedRoomState(next);
          return next;
        });
      } else if (raw.type === "page-delete") {
        setStudentViewPageIndex(null);
        setRoomState((prev) => {
          const remaining = prev.pages.filter((p) => p.id !== raw.pageId);
          const pages =
            remaining.length > 0 ? remaining : [createInitialPage(0)];
          const activePageIndex = Math.min(
            Math.max(0, raw.activePageIndex),
            pages.length - 1
          );
          const next = {
            ...prev,
            pages,
            activePageIndex,
            strokes: pages[activePageIndex]?.strokes ?? [],
          };
          savePersistedRoomState(next);
          return next;
        });
      } else if (raw.type === "chat-add") {
        setRoomState((prev) => ({
          ...prev,
          messages: prev.messages.some((m) => m.id === raw.message.id)
            ? prev.messages
            : [...prev.messages, raw.message].slice(-80),
        }));
      }
    };

    if (ch) ch.onmessage = (event) => handleSignal(event.data);

    const onStorage = (e: StorageEvent) => {
      if (e.key === getClassroomStorageKey(sessionId) && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as LiveRoomState;
          if (parsed && parsed.sessionId === sessionId) {
            setRoomState(parsed);
          }
        } catch {
          // Ignore malformed storage payload safely
        }
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      ch?.close();
      channelRef.current = null;
      window.removeEventListener("storage", onStorage);
    };
  }, [sessionId]);

  // Student waiting room admission / denial
  useEffect(() => {
    if (isHost) return;
    if (
      stage === "waiting" &&
      roomState.studentAdmitted &&
      !roomState.sessionEnded
    ) {
      setStage("live");
      addToast({
        title: "Admitted to live classroom!",
        description: `${roomState.tutorName} verified your entry.`,
        variant: "success",
      });
    } else if (stage === "waiting" && roomState.studentDenied) {
      addToast({
        title: "Entry declined by host",
        description: "Please verify your scheduled slot with your tutor.",
        variant: "warning",
      });
    }
  }, [
    isHost,
    stage,
    roomState.studentAdmitted,
    roomState.studentDenied,
    roomState.sessionEnded,
    roomState.tutorName,
    addToast,
  ]);

  // Keep remote state in sync with local auto-started mic/cam in live stage (all 3 PTM roles + normal class)
  useEffect(() => {
    if (stage !== "live" || !isPtmApproved) return;
    if (myParticipantRole === "counsellor") {
      if (
        roomState.counsellorMicOn !== media.micEnabled ||
        roomState.counsellorCamOn !== media.camEnabled ||
        !roomState.counsellorPresent
      ) {
        updateAndSyncRoom((prev) => ({
          ...prev,
          counsellorPresent: true,
          counsellorName: counsellorDisplayName,
          counsellorMicOn: media.micEnabled,
          counsellorCamOn: media.camEnabled,
        }));
      }
    } else if (myParticipantRole === "parent") {
      if (
        roomState.parentMicOn !== media.micEnabled ||
        roomState.parentCamOn !== media.camEnabled ||
        !roomState.parentPresent
      ) {
        updateAndSyncRoom((prev) => ({
          ...prev,
          parentPresent: true,
          parentName: parentDisplayName,
          parentMicOn: media.micEnabled,
          parentCamOn: media.camEnabled,
        }));
      }
    } else if (myParticipantRole === "tutor") {
      if (
        roomState.tutorMicOn !== media.micEnabled ||
        roomState.tutorCamOn !== media.camEnabled
      ) {
        updateAndSyncRoom((prev) => ({
          ...prev,
          tutorMicOn: media.micEnabled,
          tutorCamOn: media.camEnabled,
        }));
      }
    } else {
      const effectiveMic = roomState.studentMicMutedByHost
        ? false
        : media.micEnabled;
      if (
        roomState.studentMicOn !== effectiveMic ||
        roomState.studentCamOn !== media.camEnabled
      ) {
        updateAndSyncRoom((prev) => ({
          ...prev,
          studentMicOn: effectiveMic,
          studentCamOn: media.camEnabled,
        }));
      }
    }
  }, [
    stage,
    isPtmApproved,
    myParticipantRole,
    counsellorDisplayName,
    parentDisplayName,
    media.micEnabled,
    media.camEnabled,
    roomState.counsellorPresent,
    roomState.counsellorMicOn,
    roomState.counsellorCamOn,
    roomState.parentPresent,
    roomState.parentMicOn,
    roomState.parentCamOn,
    roomState.tutorMicOn,
    roomState.tutorCamOn,
    roomState.studentMicOn,
    roomState.studentCamOn,
    roomState.studentMicMutedByHost,
    updateAndSyncRoom,
  ]);

  // React when host ends session (auto-stop student recording, save day-wise archive & close PiP) or mutes student mic
  useEffect(() => {
    if (stage !== "live" || viewingArchive) return;
    if (roomState.sessionEnded) {
      if (recorder.isRecording) {
        void recorder.stopRecording();
      }
      saveDailySessionResource({
        id: sessionId,
        roomCode: room.roomCode,
        studentId: room.studentId ?? room.roomCode,
        studentName: roomState.studentName,
        tutorName: roomState.tutorName,
        subject: room.subject,
        topic: room.topic,
        sessionDate,
        sessionTimeIST,
        endedAt: new Date().toISOString(),
        pages: roomState.pages,
        messages: roomState.messages,
        studentAttendance:
          roomState.studentPresent || roomState.studentAdmitted
            ? "Present"
            : "Absent",
      });
      flushPersistedRoomState(sessionId);
      stopAllMedia();
      setStage("ended");
      return;
    }
    if (!isHost && roomState.studentMicMutedByHost && media.micEnabled) {
      void toggleMic(false);
      addToast({
        title: "Microphone muted by tutor",
        description: "Host enabled quiet focus mode.",
        variant: "info",
      });
    }
  }, [
    stage,
    viewingArchive,
    isHost,
    roomState.sessionEnded,
    roomState.studentMicMutedByHost,
    roomState.studentName,
    roomState.tutorName,
    roomState.pages,
    roomState.messages,
    room.roomCode,
    room.studentId,
    room.subject,
    room.topic,
    sessionDate,
    sessionTimeIST,
    media.micEnabled,
    recorder.isRecording,
    recorder.stopRecording,
    sessionId,
    toggleMic,
    stopAllMedia,
    addToast,
  ]);

  const studentInitials = useMemo(
    () => getInitials(roomState.studentName),
    [roomState.studentName]
  );
  const tutorInitials = useMemo(
    () => getInitials(roomState.tutorName),
    [roomState.tutorName]
  );

  // Role-aware OS PiP: Tutor floats Student Cam; Student floats Teacher Cam
  const studentPopoutPip = useStudentPopoutPip({
    state: isHost
      ? {
          roomCode: room.roomCode,
          studentName: roomState.studentName,
          initials: studentInitials,
          roleLabel: "Student",
          showMuteControl: true,
          micOn: roomState.studentMicOn,
          camOn: roomState.studentCamOn,
          present: roomState.studentPresent,
          handRaised: roomState.handRaised,
          mutedByHost: roomState.studentMicMutedByHost,
          recording: roomState.recordingByStudent,
          stream: null,
        }
      : {
          roomCode: room.roomCode,
          studentName: roomState.tutorName,
          initials: tutorInitials,
          roleLabel: "Teacher",
          showMuteControl: false,
          micOn: roomState.tutorMicOn,
          camOn: roomState.tutorCamOn,
          present: roomState.tutorPresent,
          handRaised: false,
          mutedByHost: false,
          recording: false,
          stream: null,
        },
    onToggleHostMuteStudent: () => {
      if (!isHost) return;
      updateAndSyncRoom((prev) => ({
        ...prev,
        studentMicMutedByHost: !prev.studentMicMutedByHost,
      }));
    },
    onNotify: (title, description) =>
      addToast({ title, description, variant: "info" }),
  });

  const isRemoteSharing = isHost
    ? roomState.screenSharingBy === "student" && roomState.studentPresent
    : roomState.screenSharingBy === "tutor" && roomState.tutorPresent;
  const isScreenSharingActive = media.screenEnabled || isRemoteSharing;

  useEffect(() => {
    if (stage !== "live") {
      if (studentPopoutPip.isPoppedOut) studentPopoutPip.closePip();
      prevScreenShareActiveRef.current = false;
      return;
    }

    if (isScreenSharingActive && !prevScreenShareActiveRef.current) {
      setFloatingMinimized(false);
      setFloatingShowBoth(false);
      setStageFocus("screen");
    }

    if (!isScreenSharingActive && prevScreenShareActiveRef.current) {
      setStageFocus("whiteboard");
      if (typeof document !== "undefined" && document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      }
    }

    if (
      prevScreenShareActiveRef.current &&
      !isScreenSharingActive &&
      !isStartingShareRef.current &&
      studentPopoutPip.isPoppedOut
    ) {
      studentPopoutPip.closePip();
    }

    prevScreenShareActiveRef.current = isScreenSharingActive;
  }, [
    stage,
    isScreenSharingActive,
    studentPopoutPip.isPoppedOut,
    studentPopoutPip.closePip,
  ]);

  // Sync fullscreen button state when exiting with ESC
  useEffect(() => {
    const onFsChange = () => {
      setIsScreenFullscreen(
        Boolean(
          typeof document !== "undefined" &&
            document.fullscreenElement === sharedScreenBoxRef.current
        )
      );
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const handleTutorEnterLive = useCallback(() => {
    updateAndSyncRoom(
      (prev) =>
        myParticipantRole === "counsellor"
          ? {
              ...prev,
              counsellorPresent: true,
              counsellorName: counsellorDisplayName,
              sessionEnded: false,
              counsellorMicOn: isPtmApproved ? media.micEnabled : false,
              counsellorCamOn: isPtmApproved ? media.camEnabled : false,
            }
          : {
              ...prev,
              tutorPresent: true,
              tutorName: tutorDisplayName,
              sessionEnded: false,
              tutorMicOn: isPtmApproved ? media.micEnabled : false,
              tutorCamOn: isPtmApproved ? media.camEnabled : false,
            },
      true
    );
    setStage("live");
  }, [
    updateAndSyncRoom,
    myParticipantRole,
    counsellorDisplayName,
    tutorDisplayName,
    isPtmApproved,
    media.micEnabled,
    media.camEnabled,
  ]);

  const handleStudentRequestEntry = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (myParticipantRole === "parent" && isPtmRoom) {
        updateAndSyncRoom(
          (prev) => ({
            ...prev,
            parentName: parentDisplayName,
            parentPresent: true,
            parentMicOn: isPtmApproved ? media.micEnabled : false,
            parentCamOn: isPtmApproved ? media.camEnabled : false,
            sessionEnded: false,
          }),
          true
        );
        setStage("live");
        return;
      }

      if (pinInput.trim() !== expectedPasscode) {
        setPinError(
          `Incorrect room passcode. Verify your 4-digit PIN (Demo PIN: ${expectedPasscode}).`
        );
        return;
      }
      if (roomState.roomLocked && !roomState.studentAdmitted) {
        setPinError("This classroom is currently locked by the tutor.");
        return;
      }

      const autoEnter =
        !roomState.waitingRoomEnabled || roomState.studentAdmitted;
      updateAndSyncRoom(
        (prev) => ({
          ...prev,
          studentName: studentDisplayName,
          studentPresent: autoEnter,
          studentWaiting: !autoEnter,
          studentDenied: false,
          sessionEnded: false,
          studentMicOn: media.micEnabled,
          studentCamOn: media.camEnabled,
        }),
        true
      );
      setStage(autoEnter ? "live" : "waiting");
    },
    [
      myParticipantRole,
      isPtmRoom,
      isPtmApproved,
      parentDisplayName,
      pinInput,
      expectedPasscode,
      roomState.roomLocked,
      roomState.studentAdmitted,
      roomState.waitingRoomEnabled,
      studentDisplayName,
      media.micEnabled,
      media.camEnabled,
      updateAndSyncRoom,
    ]
  );

  const handleLeaveClassroom = useCallback(async () => {
    if (studentPopoutPip.isPoppedOut) studentPopoutPip.closePip();
    if (!isHost && recorder.isRecording) await recorder.stopRecording();
    stopAllMedia();
    flushPersistedRoomState(sessionId);
    updateAndSyncRoom(
      (prev) =>
        myParticipantRole === "counsellor"
          ? { ...prev, counsellorPresent: false, counsellorCamOn: false, counsellorMicOn: false }
          : myParticipantRole === "parent"
            ? { ...prev, parentPresent: false, parentCamOn: false, parentMicOn: false }
            : myParticipantRole === "tutor"
              ? { ...prev, tutorPresent: false, screenSharingBy: null }
              : {
                  ...prev,
                  studentPresent: false,
                  studentWaiting: false,
                  recordingByStudent: false,
                  handRaised: false,
                },
      true
    );
    const exitHref =
      activeRole === "admin"
        ? "/admin"
        : activeRole === "parent"
          ? "/parent"
          : activeRole === "tutor"
            ? isPtmRoom || isCounsellorRoom
              ? "/ptm"
              : "/tutor-connect"
            : "/student";
    router.push(exitHref);
  }, [
    studentPopoutPip,
    isHost,
    activeRole,
    isPtmRoom,
    isCounsellorRoom,
    recorder,
    stopAllMedia,
    room.roomCode,
    updateAndSyncRoom,
    router,
  ]);

  const activeTutorPageIndex = Math.min(
    Math.max(0, roomState.activePageIndex),
    Math.max(0, roomState.pages.length - 1)
  );
  const displayedPageIndex = isHost
    ? activeTutorPageIndex
    : studentViewPageIndex !== null
      ? Math.min(
          Math.max(0, studentViewPageIndex),
          Math.max(0, roomState.pages.length - 1)
        )
      : activeTutorPageIndex;
  const displayedPage =
    roomState.pages[displayedPageIndex] ?? roomState.pages[0];

  const handleAddStroke = useCallback(
    (stroke: WhiteboardStroke) => {
      if (!isHost || viewingArchive || !displayedPage) return;
      const tutorStroke: WhiteboardStroke = { ...stroke, authorRole: "tutor" };
      const pageId = displayedPage.id;
      // New drawing clears redo history for this page
      if (redoStacksRef.current.has(pageId)) {
        redoStacksRef.current.delete(pageId);
        setRedoVersion((v) => v + 1);
      }
      setRoomState((prev) => {
        const pages = prev.pages.map((p) =>
          p.id === pageId
            ? { ...p, strokes: [...p.strokes, tutorStroke].slice(-250) }
            : p
        );
        const next = {
          ...prev,
          pages,
          strokes: pages[prev.activePageIndex]?.strokes ?? [],
          updatedAt: Date.now(),
        };
        savePersistedRoomState(next);
        return next;
      });
      channelRef.current?.postMessage({
        type: "stroke-add",
        sessionId,
        roomCode: room.roomCode,
        senderId: senderIdRef.current,
        pageId,
        stroke: tutorStroke,
      });
    },
    [isHost, displayedPage, sessionId, room.roomCode]
  );

  const handleUndoStroke = useCallback(() => {
    if (!isHost || viewingArchive || !displayedPage) return;
    const lastStroke = displayedPage.strokes[displayedPage.strokes.length - 1];
    if (!lastStroke) return;
    const pageId = displayedPage.id;
    const stack = redoStacksRef.current.get(pageId) ?? [];
    stack.push(lastStroke);
    redoStacksRef.current.set(pageId, stack);
    setRedoVersion((v) => v + 1);
    setRoomState((prev) => {
      const pages = prev.pages.map((p) =>
        p.id === pageId ? { ...p, strokes: p.strokes.slice(0, -1) } : p
      );
      const next = {
        ...prev,
        pages,
        strokes: pages[prev.activePageIndex]?.strokes ?? [],
        updatedAt: Date.now(),
      };
      savePersistedRoomState(next);
      return next;
    });
    channelRef.current?.postMessage({
      type: "board-undo",
      sessionId,
      roomCode: room.roomCode,
      senderId: senderIdRef.current,
      pageId,
      strokeId: lastStroke.id,
    });
  }, [isHost, displayedPage, sessionId, room.roomCode]);

  const handleRedoStroke = useCallback(() => {
    if (!isHost || viewingArchive || !displayedPage) return;
    const pageId = displayedPage.id;
    const stack = redoStacksRef.current.get(pageId);
    if (!stack || stack.length === 0) return;
    const redone = stack.pop();
    if (!redone) return;
    setRedoVersion((v) => v + 1);
    setRoomState((prev) => {
      const pages = prev.pages.map((p) =>
        p.id === pageId
          ? { ...p, strokes: [...p.strokes, redone].slice(-250) }
          : p
      );
      const next = {
        ...prev,
        pages,
        strokes: pages[prev.activePageIndex]?.strokes ?? [],
        updatedAt: Date.now(),
      };
      savePersistedRoomState(next);
      return next;
    });
    channelRef.current?.postMessage({
      type: "stroke-add",
      sessionId,
      roomCode: room.roomCode,
      senderId: senderIdRef.current,
      pageId,
      stroke: redone,
    });
  }, [isHost, displayedPage, sessionId, room.roomCode]);

  const handleClearBoard = useCallback(() => {
    if (!isHost || viewingArchive || !displayedPage) return;
    const pageId = displayedPage.id;
    if (redoStacksRef.current.has(pageId)) {
      redoStacksRef.current.delete(pageId);
      setRedoVersion((v) => v + 1);
    }
    setRoomState((prev) => {
      const pages = prev.pages.map((p) =>
        p.id === pageId ? { ...p, strokes: [] } : p
      );
      const next = {
        ...prev,
        pages,
        strokes: pages[prev.activePageIndex]?.strokes ?? [],
        updatedAt: Date.now(),
      };
      savePersistedRoomState(next);
      return next;
    });
    channelRef.current?.postMessage({
      type: "board-clear",
      sessionId,
      roomCode: room.roomCode,
      senderId: senderIdRef.current,
      pageId,
    });
  }, [isHost, displayedPage, sessionId, room.roomCode]);

  const handleAddPage = useCallback(() => {
    if (!isHost || viewingArchive) return;
    const newIndex = roomState.pages.length;
    const newPage = createInitialPage(newIndex);
    setRoomState((prev) => {
      const pages = [...prev.pages, newPage];
      const activePageIndex = pages.length - 1;
      const next = {
        ...prev,
        pages,
        activePageIndex,
        strokes: [],
        updatedAt: Date.now(),
      };
      savePersistedRoomState(next, true);
      return next;
    });
    channelRef.current?.postMessage({
      type: "page-add",
      sessionId,
      roomCode: room.roomCode,
      senderId: senderIdRef.current,
      page: newPage,
      activePageIndex: newIndex,
    });
  }, [isHost, roomState.pages.length, sessionId, room.roomCode]);

  const handleSwitchPage = useCallback(
    (targetIndex: number) => {
      const clamped = Math.min(
        Math.max(0, targetIndex),
        Math.max(0, roomState.pages.length - 1)
      );
      if (!isHost) {
        setStudentViewPageIndex(
          clamped === activeTutorPageIndex ? null : clamped
        );
        return;
      }
      setRoomState((prev) => {
        const next = {
          ...prev,
          activePageIndex: clamped,
          strokes: prev.pages[clamped]?.strokes ?? [],
          updatedAt: Date.now(),
        };
        savePersistedRoomState(next, true);
        return next;
      });
      channelRef.current?.postMessage({
        type: "page-switch",
        sessionId,
        roomCode: room.roomCode,
        senderId: senderIdRef.current,
        activePageIndex: clamped,
      });
    },
    [isHost, roomState.pages.length, activeTutorPageIndex, sessionId, room.roomCode]
  );

  const handleDeletePage = useCallback(() => {
    if (!isHost || viewingArchive || roomState.pages.length <= 1 || !displayedPage) return;
    const deletedPageSnapshot: WhiteboardPage = {
      ...displayedPage,
      strokes: [...displayedPage.strokes],
    };
    const deletedId = displayedPage.id;
    const deletedIdx = activeTutorPageIndex;
    const deletedLabel = `Page ${deletedIdx + 1}${
      deletedPageSnapshot.strokes.length > 0
        ? ` (${deletedPageSnapshot.strokes.length} ${
            deletedPageSnapshot.strokes.length === 1 ? "stroke" : "strokes"
          })`
        : ""
    }`;

    setDeletedPages((prev) =>
      [{ page: deletedPageSnapshot, index: deletedIdx, label: deletedLabel }, ...prev].slice(
        0,
        10
      )
    );
    setShowRestoreBanner(true);
    if (restoreBannerTimerRef.current !== null) {
      window.clearTimeout(restoreBannerTimerRef.current);
    }
    restoreBannerTimerRef.current = window.setTimeout(() => {
      setShowRestoreBanner(false);
      restoreBannerTimerRef.current = null;
    }, 10_000);

    const nextIdx = Math.max(0, activeTutorPageIndex - 1);
    setRoomState((prev) => {
      const remaining = prev.pages.filter((p) => p.id !== deletedId);
      const pages = remaining.length > 0 ? remaining : [createInitialPage(0)];
      const activePageIndex = Math.min(nextIdx, pages.length - 1);
      const next = {
        ...prev,
        pages,
        activePageIndex,
        strokes: pages[activePageIndex]?.strokes ?? [],
        updatedAt: Date.now(),
      };
      savePersistedRoomState(next, true);
      return next;
    });
    channelRef.current?.postMessage({
      type: "page-delete",
      sessionId,
      roomCode: room.roomCode,
      senderId: senderIdRef.current,
      pageId: deletedId,
      activePageIndex: nextIdx,
    });
  }, [
    isHost,
    roomState.pages.length,
    displayedPage,
    activeTutorPageIndex,
    sessionId,
    room.roomCode,
  ]);

  const handleRestoreDeletedPage = useCallback(() => {
    if (!isHost || viewingArchive || deletedPages.length === 0) return;
    const [latest, ...rest] = deletedPages;
    if (!latest) return;

    setDeletedPages(rest);
    setShowRestoreBanner(false);
    if (restoreBannerTimerRef.current !== null) {
      window.clearTimeout(restoreBannerTimerRef.current);
      restoreBannerTimerRef.current = null;
    }

    setRoomState((prev) => {
      const insertAt = Math.min(Math.max(0, latest.index), prev.pages.length);
      const nextPages = [...prev.pages];
      nextPages.splice(insertAt, 0, latest.page);
      const next: LiveRoomState = {
        ...prev,
        pages: nextPages,
        activePageIndex: insertAt,
        strokes: latest.page.strokes,
        updatedAt: Date.now(),
      };
      broadcastStateUpdate(next, true);
      return next;
    });
  }, [isHost, deletedPages, broadcastStateUpdate]);

  const handleSendChat = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const clean = chatInput.trim();
      if (!clean) return;
      const now = new Date();
      const msg: ClassroomChatMessage = {
        id: `MSG-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        senderRole: myParticipantRole,
        senderName: myDisplayName,
        text: clean,
        timeLabel: `${String(now.getHours()).padStart(2, "0")}:${String(
          now.getMinutes()
        ).padStart(2, "0")}`,
      };
      setRoomState((prev) => {
        const next = {
          ...prev,
          messages: [...prev.messages, msg].slice(-80),
          updatedAt: Date.now(),
        };
        savePersistedRoomState(next);
        return next;
      });
      channelRef.current?.postMessage({
        type: "chat-add",
        sessionId,
        roomCode: room.roomCode,
        senderId: senderIdRef.current,
        message: msg,
      });
      setChatInput("");
    },
    [chatInput, myParticipantRole, myDisplayName, sessionId, room.roomCode]
  );

  const handleSelectSession = useCallback(
    (nextDate: string, nextTime: string) => {
      flushPersistedRoomState(sessionId);
      setViewingArchive(false);
      setPastSessions(listRoomSessions(room.roomCode));
      router.replace(getClassroomSessionUrl(room.roomCode, nextDate, nextTime));
    },
    [sessionId, room.roomCode, router]
  );

  const handleStartNewTodaySession = useCallback(() => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const hh = String(now.getHours()).padStart(2, "0");
    const min = String(now.getMinutes()).padStart(2, "0");
    setViewingArchive(false);
    setStage("lobby");
    handleSelectSession(`${yyyy}-${mm}-${dd}`, `${hh}:${min}`);
  }, [handleSelectSession]);

  const handleAdmitStudent = useCallback(() => {
    updateAndSyncRoom(
      (prev) => ({
        ...prev,
        studentAdmitted: true,
        studentWaiting: false,
        studentPresent: true,
        studentDenied: false,
      }),
      true
    );
  }, [updateAndSyncRoom]);

  const handleDeclineStudent = useCallback(() => {
    updateAndSyncRoom(
      (prev) => ({
        ...prev,
        studentAdmitted: false,
        studentWaiting: false,
        studentPresent: false,
        studentDenied: true,
      }),
      true
    );
  }, [updateAndSyncRoom]);

  const handleToggleScreenFullscreen = useCallback(async () => {
    const el = sharedScreenBoxRef.current;
    if (!el || typeof document === "undefined") return;
    try {
      if (document.fullscreenElement === el) await document.exitFullscreen();
      else await el.requestFullscreen();
    } catch {
      // Ignore unsupported fullscreen safely
    }
  }, []);

  const handleToggleLiveMic = useCallback(async () => {
    if (!isPtmApproved) return;
    if (myParticipantRole === "student" && roomState.studentMicMutedByHost)
      return;
    const nextMic = await toggleMic();
    updateAndSyncRoom((prev) =>
      myParticipantRole === "counsellor"
        ? { ...prev, counsellorMicOn: nextMic }
        : myParticipantRole === "parent"
          ? { ...prev, parentMicOn: nextMic }
          : myParticipantRole === "tutor"
            ? { ...prev, tutorMicOn: nextMic }
            : { ...prev, studentMicOn: nextMic }
    );
  }, [
    isPtmApproved,
    myParticipantRole,
    roomState.studentMicMutedByHost,
    toggleMic,
    updateAndSyncRoom,
  ]);

  const handleToggleLiveCam = useCallback(async () => {
    if (!isPtmApproved) return;
    const nextCam = await toggleCamera();
    updateAndSyncRoom((prev) =>
      myParticipantRole === "counsellor"
        ? { ...prev, counsellorCamOn: nextCam }
        : myParticipantRole === "parent"
          ? { ...prev, parentCamOn: nextCam }
          : myParticipantRole === "tutor"
            ? { ...prev, tutorCamOn: nextCam }
            : { ...prev, studentCamOn: nextCam }
    );
  }, [isPtmApproved, myParticipantRole, toggleCamera, updateAndSyncRoom]);

  const handleToggleLiveShare = useCallback(async () => {
    const starting = !media.screenEnabled;
    if (starting) {
      isStartingShareRef.current = true;
      void studentPopoutPip.openPip();
    }
    try {
      const active = await toggleScreenShare();
      if (!active && studentPopoutPip.isPoppedOut) studentPopoutPip.closePip();
      updateAndSyncRoom((prev) => ({
        ...prev,
        screenSharingBy: active ? (isHost ? "tutor" : "student") : null,
      }));
    } finally {
      isStartingShareRef.current = false;
    }
  }, [
    media.screenEnabled,
    studentPopoutPip,
    toggleScreenShare,
    updateAndSyncRoom,
    isHost,
  ]);

  const handleToggleRecording = useCallback(async () => {
    if (recorder.isRecording) {
      await recorder.stopRecording();
      updateAndSyncRoom((prev) => ({ ...prev, recordingByStudent: false }));
    } else {
      const ok = await recorder.startRecording("composite");
      if (ok) {
        updateAndSyncRoom((prev) => ({ ...prev, recordingByStudent: true }));
      }
    }
  }, [recorder, updateAndSyncRoom]);

  const handleTogglePopout = useCallback(() => {
    if (studentPopoutPip.isPoppedOut) studentPopoutPip.closePip();
    else void studentPopoutPip.openPip();
  }, [studentPopoutPip]);

  const handleEndSessionForAll = useCallback(() => {
    if (isPtmRoom && matchedPtm) {
      completePtmMeeting(matchedPtm.id);
    } else {
      saveDailySessionResource({
        id: sessionId,
        roomCode: room.roomCode,
        studentId: room.studentId ?? room.roomCode,
        studentName: roomState.studentName,
        tutorName: roomState.tutorName,
        subject: room.subject,
        topic: room.topic,
        sessionDate,
        sessionTimeIST,
        endedAt: new Date().toISOString(),
        pages: roomState.pages,
        messages: roomState.messages,
        studentAttendance:
          roomState.studentPresent || roomState.studentAdmitted
            ? "Present"
            : "Absent",
      });
    }
    updateAndSyncRoom(
      (prev) => ({
        ...prev,
        sessionEnded: true,
        tutorPresent: false,
        studentPresent: false,
        counsellorPresent: false,
        parentPresent: false,
      }),
      true
    );
    setSecurityDrawerOpen(false);
    stopAllMedia();
    setStage("ended");
  }, [
    isPtmRoom,
    matchedPtm,
    completePtmMeeting,
    sessionId,
    room.roomCode,
    room.studentId,
    room.subject,
    room.topic,
    roomState.studentName,
    roomState.tutorName,
    roomState.pages,
    roomState.messages,
    sessionDate,
    sessionTimeIST,
    updateAndSyncRoom,
    stopAllMedia,
  ]);

  // --- Conditional renders (ALL hooks strictly above this line!) ---
  const ptmExpiresAtMs =
    isPtmRoom && roomState.ptmStartedAt
      ? roomState.ptmStartedAt + PTM_MAX_DURATION_MS
      : null;
  const ptmRemainingSec =
    ptmExpiresAtMs !== null
      ? Math.max(0, Math.ceil((ptmExpiresAtMs - ptmNowMs) / 1000))
      : PTM_MAX_DURATION_SEC;
  const isPtmExpired =
    isPtmRoom &&
    (isPtmMarkedCompleted ||
      (ptmExpiresAtMs !== null && ptmNowMs >= ptmExpiresAtMs));

  // Stamp PTM start time when first approved participant enters live meeting
  useEffect(() => {
    if (!isPtmRoom || !isPtmApproved || stage !== "live" || isPtmExpired) return;
    if (!roomState.ptmStartedAt) {
      updateAndSyncRoom(
        (prev) => ({ ...prev, ptmStartedAt: prev.ptmStartedAt ?? Date.now() }),
        true
      );
    }
  }, [
    isPtmRoom,
    isPtmApproved,
    stage,
    isPtmExpired,
    roomState.ptmStartedAt,
    updateAndSyncRoom,
  ]);

  // 1-second tick for the synced 30-minute Virtual PTM countdown
  useEffect(() => {
    if (!isPtmRoom || !roomState.ptmStartedAt || isPtmExpired) return;
    const id = window.setInterval(() => setPtmNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [isPtmRoom, roomState.ptmStartedAt, isPtmExpired]);

  // Auto-end meeting & complete PTM record when 30 minutes expire
  useEffect(() => {
    if (!isPtmRoom || !isPtmExpired || ptmAutoEndedRef.current) return;
    if (ptmExpiresAtMs !== null && ptmNowMs >= ptmExpiresAtMs) {
      ptmAutoEndedRef.current = true;
      stopAllMedia();
      if (matchedPtm && matchedPtm.meetingStatus !== "Completed") {
        completePtmMeeting(matchedPtm.id);
      }
      updateAndSyncRoom(
        (prev) => ({
          ...prev,
          sessionEnded: true,
          tutorPresent: false,
          counsellorPresent: false,
          parentPresent: false,
        }),
        true
      );
      setStage("ended");
      addToast({
        title: "Virtual PTM ended (30 min limit)",
        description: `Meeting ${room.roomCode} has expired automatically.`,
        variant: "info",
      });
    }
  }, [
    isPtmRoom,
    isPtmExpired,
    ptmExpiresAtMs,
    ptmNowMs,
    stopAllMedia,
    matchedPtm,
    completePtmMeeting,
    updateAndSyncRoom,
    addToast,
    room.roomCode,
  ]);

  if (!hydrated || !isAuthenticated) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#F7F7FC]">
        <div className="glass-surface flex items-center gap-3 rounded-2xl border border-slate-200 px-5 py-3 shadow-sm">
          <span className="h-3 w-3 animate-pulse rounded-full bg-[#4F46E5]" />
          <span className="text-sm font-semibold text-slate-700">
            Verifying classroom session...
          </span>
        </div>
      </div>
    );
  }

  if (!isAuthorizedParticipant) {
    const portal = ROLE_PORTAL_META[activeRole];
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#F7F7FC] p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-lg">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-[#F05232]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-extrabold text-slate-900">
            Private Classroom Security Barrier
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            {isCounsellorRoom ? (
              <>
                Private Counsellor meetings ({room.roomCode}) allow only the{" "}
                <strong>Tutor</strong> and <strong>Counsellor / Admin</strong>.
              </>
            ) : isPtmRoom ? (
              <>
                Virtual PTM rooms ({room.roomCode}) allow only the{" "}
                <strong>Parent</strong>, <strong>Tutor</strong>, and{" "}
                <strong>Counsellor / Admin</strong>.
              </>
            ) : (
              <>
                Live classrooms ({room.roomCode}) allow only the assigned{" "}
                <strong>Tutor</strong> and enrolled <strong>Student</strong>{" "}
                inside the encrypted session.
              </>
            )}{" "}
            You are currently signed in as <strong>{portal.label}</strong>.
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link
              href={portal.homeHref}
              className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
            >
              Return to {portal.label}
            </Link>
            <button
              type="button"
              onClick={() => switchRoleDemo("student")}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              Switch to Student Demo
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isPtmRoom && isPtmExpired) {
    const returnHref =
      activeRole === "admin"
        ? "/admin?tab=counsellor"
        : activeRole === "parent"
          ? "/parent?tab=ptm"
          : "/ptm";
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#F7F7FC] p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-lg">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-extrabold text-slate-900">
            Virtual PTM Link Expired
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            The 30-minute Virtual PTM session (<strong>{room.roomCode}</strong>)
            has ended and this meeting link is now closed. Please request a new
            PTM slot if you need more time.
          </p>
          <div className="mt-5 flex justify-center">
            <Link
              href={returnHref}
              className="rounded-xl bg-[#141226] px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
            >
              Back to PTM Section
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (stage === "ended") {
    return (
      <ClassroomEndedView
        room={room}
        sessionId={sessionId}
        isHost={isHost}
        onStartFreshSession={handleStartNewTodaySession}
        onViewArchive={() => {
          setViewingArchive(true);
          setStage("live");
        }}
      />
    );
  }

  if (stage === "lobby" || stage === "waiting") {
    return (
      <ClassroomLobby
        room={room}
        roomState={roomState}
        stage={stage}
        isHost={isHost}
        tutorDisplayName={tutorDisplayName}
        studentDisplayName={studentDisplayName}
        expectedPasscode={expectedPasscode}
        media={media}
        pinInput={pinInput}
        pinError={pinError}
        onPinInputChange={(val) => {
          setPinInput(val);
          if (pinError) setPinError("");
        }}
        onToggleMic={() => void toggleMic()}
        onSelectMicDevice={(id) => void selectMicDevice(id)}
        onToggleCamera={() => void toggleCamera()}
        onExitLobby={stopAllMedia}
        onTutorEnterLive={handleTutorEnterLive}
        onStudentRequestEntry={handleStudentRequestEntry}
        onSimulateHostAdmit={() => {
          updateAndSyncRoom(
            (prev) => ({
              ...prev,
              tutorPresent: true,
              studentAdmitted: true,
              studentWaiting: false,
              studentPresent: true,
            }),
            true
          );
          setStage("live");
        }}
      />
    );
  }

  const securityPanelProps = {
    room,
    roomState,
    isHost,
    isSecureContext: media.isSecureContext,
    hasMediaDevicesApi: media.hasMediaDevicesApi,
    onToggleRoomLock: () =>
      updateAndSyncRoom((prev) => ({ ...prev, roomLocked: !prev.roomLocked }), true),
    onToggleWaitingRoom: () =>
      updateAndSyncRoom(
        (prev) => ({ ...prev, waitingRoomEnabled: !prev.waitingRoomEnabled }),
        true
      ),
    onToggleStudentDraw: () =>
      updateAndSyncRoom(
        (prev) => ({ ...prev, studentCanDraw: !prev.studentCanDraw }),
        true
      ),
    onToggleHostMuteStudent: () =>
      updateAndSyncRoom(
        (prev) => ({
          ...prev,
          studentMicMutedByHost: !prev.studentMicMutedByHost,
        }),
        true
      ),
    onAdmitStudent: handleAdmitStudent,
    onDeclineStudent: handleDeclineStudent,
    onEndSessionForAll: handleEndSessionForAll,
  };

  const showFloating = !isVideoRowVisible;
  const showDualFloating = !isScreenSharingActive || floatingShowBoth;

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#F1F5F9] lg:h-[100dvh] lg:overflow-hidden">
      <ClassroomTopBar
        room={room}
        roomState={roomState}
        media={media}
        isHost={isHost}
        isOneToOne={isOneToOne}
        isLive={stage === "live"}
        isRecording={recorder.isRecording}
        recordingSeconds={recorder.recordingSeconds}
        sessionId={sessionId}
        sessionDate={sessionDate}
        sessionTimeIST={sessionTimeIST}
        sessions={pastSessions}
        onSelectSession={handleSelectSession}
        onStartNewTodaySession={handleStartNewTodaySession}
        mobileView={mobileView}
        onChangeMobileView={setMobileView}
        onToggleMic={() => void handleToggleLiveMic()}
        onSelectMicDevice={(id) => void selectMicDevice(id)}
        onToggleCamera={() => void handleToggleLiveCam()}
        onToggleScreenShare={() => void handleToggleLiveShare()}
        onToggleRecording={() => void handleToggleRecording()}
        onToggleRaiseHand={() =>
          updateAndSyncRoom((prev) => ({
            ...prev,
            handRaised: !prev.handRaised,
          }))
        }
        onOpenSecurity={() => setSecurityDrawerOpen(true)}
        onLeave={() => void handleLeaveClassroom()}
        onAdmitStudent={handleAdmitStudent}
        onDeclineStudent={handleDeclineStudent}
      />

      {/* Read-Only Archived Session Banner */}
      {viewingArchive && (
        <div
          role="status"
          className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-amber-300 bg-amber-50 px-4 py-2 text-xs text-amber-950"
        >
          <span className="font-semibold">
            Archived Session (Read-Only) · This past class has ended. Whiteboard drawing is locked to protect saved notes.
          </span>
          {isHost && (
            <button
              type="button"
              onClick={handleStartNewTodaySession}
              className="rounded-lg bg-[#4F46E5] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#4338CA]"
            >
              Start Fresh New Session
            </button>
          )}
        </div>
      )}

      {/* Unified Live Classroom Grid (Whiteboard) OR Video Meeting Grid (PTM / Counsellor) */}
      <div className="mx-auto flex w-full max-w-[1600px] min-h-0 flex-1 flex-col gap-3 p-2.5 sm:p-3 lg:flex-row">
        {/* Main Stage (Video Conference for PTM/Counsellor, Whiteboard for Classes, OR Shared Screen) */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5">
          {isScreenSharingActive && (
            <ScreenShareSwitcher
              roomState={roomState}
              media={media}
              stageFocus={stageFocus}
              isHost={isHost}
              isScreenFullscreen={isScreenFullscreen}
              isPoppedOut={studentPopoutPip.isPoppedOut}
              onSelectFocus={setStageFocus}
              onToggleQuality={setScreenQualityMode}
              onTogglePause={toggleScreenPause}
              onToggleFullscreen={() => void handleToggleScreenFullscreen()}
              onTogglePopout={handleTogglePopout}
              onStopShare={() => {
                studentPopoutPip.closePip();
                void toggleScreenShare(false);
                updateAndSyncRoom((prev) => ({
                  ...prev,
                  screenSharingBy: null,
                }));
              }}
            />
          )}

          {isScreenSharingActive && stageFocus === "screen" && (
            <ScreenShareStage
              sharedScreenBoxRef={sharedScreenBoxRef}
              screenStream={media.screenStream}
              screenPaused={media.screenPaused}
              roomState={roomState}
              isHost={isHost}
              isPoppedOut={studentPopoutPip.isPoppedOut}
              studentInitials={studentInitials}
              tutorInitials={tutorInitials}
              onTogglePopout={handleTogglePopout}
              onToggleHostMute={
                isHost ? securityPanelProps.onToggleHostMuteStudent : undefined
              }
            />
          )}

          {isMeetingRoom ? (
            <div
              className={cn(
                "flex min-h-[380px] flex-1 flex-col justify-center gap-4 rounded-2xl border border-slate-200 bg-slate-950 p-4 shadow-sm lg:min-h-0 lg:p-6",
                isScreenSharingActive && stageFocus === "screen" && "hidden"
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-2.5 py-1 text-[11px] font-bold text-indigo-200">
                    {isPtmRoom
                      ? "Virtual PTM · 3-Way Video Meeting"
                      : "Private Counsellor Call · Video Meeting"}
                  </span>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {isPtmRoom
                      ? isPtmApproved
                        ? "Counsellor approved · All 3 cameras active (Counsellor, Parent & Teacher)"
                        : "Waiting for Counsellor approval · Cameras stay OFF until approved"
                      : "Private call between Tutor and Academic Counsellor."}
                  </p>
                </div>

                {isPtmRoom && (
                  <div
                    className={cn(
                      "inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-extrabold tabular-nums",
                      ptmRemainingSec <= 30
                        ? "border-rose-400/60 bg-rose-500/20 text-rose-200"
                        : ptmRemainingSec <= 120
                          ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                          : "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                    )}
                  >
                    <span>
                      {roomState.ptmStartedAt
                        ? `${formatDurationSeconds(ptmRemainingSec)} left`
                        : "30:00 slot"}
                    </span>
                    <span className="text-[10px] font-semibold opacity-80">
                      {roomState.ptmStartedAt
                        ? ptmRemainingSec <= 120
                          ? "Wrap up soon"
                          : "30-min limit"
                        : "Starts when live"}
                    </span>
                  </div>
                )}

                {isPtmRoom && !isPtmApproved && matchedPtm && activeRole === "admin" && (
                  <button
                    type="button"
                    onClick={() => confirmPtmRequest(matchedPtm.id)}
                    className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
                  >
                    Approve &amp; Activate All 3 Cameras
                  </button>
                )}
              </div>

              {isPtmRoom && !isPtmApproved && (
                <div className="rounded-xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200">
                  Cameras &amp; mics are locked until the Counsellor approves{" "}
                  <strong>{matchedPtm?.id ?? room.roomCode}</strong>.
                </div>
              )}

              <div
                className={cn(
                  "grid flex-1 grid-cols-1 items-center gap-4",
                  isPtmRoom ? "sm:grid-cols-2 xl:grid-cols-3" : "sm:grid-cols-2"
                )}
              >
                {/* 1. Counsellor Cam Card */}
                <VideoTile
                  className="aspect-video w-full"
                  stream={
                    myParticipantRole === "counsellor" && isPtmApproved
                      ? media.videoStream
                      : null
                  }
                  name={roomState.counsellorName ?? counsellorDisplayName}
                  roleLabel="Academic Counsellor"
                  initials={getInitials(
                    roomState.counsellorName ?? counsellorDisplayName
                  )}
                  micOn={
                    isPtmApproved
                      ? myParticipantRole === "counsellor"
                        ? media.micEnabled
                        : Boolean(roomState.counsellorMicOn)
                      : false
                  }
                  camOn={
                    isPtmApproved
                      ? myParticipantRole === "counsellor"
                        ? media.camEnabled
                        : Boolean(roomState.counsellorCamOn)
                      : false
                  }
                  present={
                    myParticipantRole === "counsellor" ||
                    Boolean(roomState.counsellorPresent)
                  }
                  isSelf={myParticipantRole === "counsellor"}
                />

                {/* 2. Parent Cam Card (PTM only) */}
                {isPtmRoom && (
                  <VideoTile
                    className="aspect-video w-full"
                    stream={
                      myParticipantRole === "parent" && isPtmApproved
                        ? media.videoStream
                        : null
                    }
                    name={roomState.parentName ?? parentDisplayName}
                    roleLabel="Parent / Guardian"
                    initials={getInitials(
                      roomState.parentName ?? parentDisplayName
                    )}
                    micOn={
                      isPtmApproved
                        ? myParticipantRole === "parent"
                          ? media.micEnabled
                          : Boolean(roomState.parentMicOn)
                        : false
                    }
                    camOn={
                      isPtmApproved
                        ? myParticipantRole === "parent"
                          ? media.camEnabled
                          : Boolean(roomState.parentCamOn)
                        : false
                    }
                    present={
                      myParticipantRole === "parent" ||
                      Boolean(roomState.parentPresent)
                    }
                    isSelf={myParticipantRole === "parent"}
                  />
                )}

                {/* 3. Teacher / Host Tutor Cam Card */}
                <VideoTile
                  className="aspect-video w-full"
                  stream={
                    myParticipantRole === "tutor" && isPtmApproved
                      ? media.videoStream
                      : null
                  }
                  name={roomState.tutorName}
                  roleLabel="Teacher / Tutor"
                  initials={tutorInitials}
                  micOn={
                    isPtmApproved
                      ? myParticipantRole === "tutor"
                        ? media.micEnabled
                        : roomState.tutorMicOn
                      : false
                  }
                  camOn={
                    isPtmApproved
                      ? myParticipantRole === "tutor"
                        ? media.camEnabled
                        : roomState.tutorCamOn
                      : false
                  }
                  present={
                    myParticipantRole === "tutor" || roomState.tutorPresent
                  }
                  isSelf={myParticipantRole === "tutor"}
                />
              </div>
            </div>
          ) : (
            /* Huge Full-Height Whiteboard (Left-side hover page thumbnails inside) */
            <div
              className={cn(
                "min-h-[380px] min-w-0 flex-1 lg:min-h-0",
                isScreenSharingActive && stageFocus === "screen" && "hidden"
              )}
            >
              <ClassroomWhiteboard
                pages={roomState.pages}
                strokes={displayedPage?.strokes ?? []}
                pageIndex={displayedPageIndex}
                pageCount={roomState.pages.length}
                tutorActivePageIndex={activeTutorPageIndex}
                canDraw={isHost && !viewingArchive}
                authorRole={isHost ? "tutor" : "student"}
                onAddStroke={handleAddStroke}
                onUndoLastStroke={handleUndoStroke}
                onRedoStroke={handleRedoStroke}
                canRedo={
                  Boolean(displayedPage) &&
                  (redoStacksRef.current.get(displayedPage.id)?.length ?? 0) > 0 &&
                  redoVersion >= 0
                }
                onClearBoard={handleClearBoard}
                onPrevPage={() => handleSwitchPage(displayedPageIndex - 1)}
                onNextPage={() => handleSwitchPage(displayedPageIndex + 1)}
                onSelectPage={handleSwitchPage}
                onAddPage={isHost ? handleAddPage : undefined}
                onDeletePage={isHost ? handleDeletePage : undefined}
                deletedPagesCount={isHost ? deletedPages.length : 0}
                lastDeletedPageLabel={
                  isHost && showRestoreBanner ? deletedPages[0]?.label ?? null : null
                }
                onRestoreDeletedPage={isHost ? handleRestoreDeletedPage : undefined}
                onDismissRestoreBanner={() => setShowRestoreBanner(false)}
                onFollowTutorPage={
                  !isHost ? () => setStudentViewPageIndex(null) : undefined
                }
                onCanvasReady={handleCanvasReady}
                canvasHeightClass="min-h-[280px] lg:min-h-0"
              />
            </div>
          )}
        </div>

        {/* Right Side Rail: [Non-host Timer + Leave] -> (Live Cam Cards for Classes) -> Chatroom */}
        <aside className="flex shrink-0 flex-col gap-2.5 lg:h-full lg:w-[252px] xl:w-[276px]">
          {!isHost && (
            <div className="flex shrink-0 items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-2.5 py-2 shadow-xs">
              <LiveSessionTimer active={stage === "live"} />
              <button
                type="button"
                onClick={() => void handleLeaveClassroom()}
                aria-label="Leave live meeting"
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#F05232] px-3.5 py-2 text-sm font-bold text-white transition-colors hover:bg-rose-700"
              >
                <PhoneOff className="h-4 w-4" />
                <span>Leave</span>
              </button>
            </div>
          )}

          {!isMeetingRoom && (
            <div
              ref={videoRowRef}
              className="grid shrink-0 grid-cols-2 gap-2 lg:grid-cols-1"
            >
              <VideoTile
                compact
                className="aspect-video w-full"
                stream={isHost ? media.videoStream : null}
                name={roomState.tutorName}
                roleLabel="Host Tutor"
                initials={tutorInitials}
                micOn={isHost ? media.micEnabled : roomState.tutorMicOn}
                camOn={isHost ? media.camEnabled : roomState.tutorCamOn}
                present={isHost || roomState.tutorPresent}
                isSelf={isHost}
              />

              <VideoTile
                compact
                className="aspect-video w-full"
                stream={!isHost ? media.videoStream : null}
                name={roomState.studentName}
                roleLabel="Verified Student"
                initials={studentInitials}
                micOn={!isHost ? media.micEnabled : roomState.studentMicOn}
                camOn={!isHost ? media.camEnabled : roomState.studentCamOn}
                present={!isHost || roomState.studentPresent}
                handRaised={roomState.handRaised}
                mutedByHost={roomState.studentMicMutedByHost}
                isSelf={!isHost}
              />
            </div>
          )}

          <ClassroomChatCard
            messages={roomState.messages}
            isHost={isHost}
            selfRole={myParticipantRole}
            title={
              isPtmRoom
                ? "PTM Meeting Chat"
                : isCounsellorRoom
                  ? "Counsellor Chat"
                  : "Room Chat"
            }
            tutorPresent={
              roomState.tutorPresent || Boolean(roomState.counsellorPresent)
            }
            studentPresent={
              isPtmRoom
                ? Boolean(roomState.parentPresent)
                : isCounsellorRoom
                  ? Boolean(roomState.counsellorPresent)
                  : roomState.studentPresent
            }
            chatInput={chatInput}
            onChangeChatInput={setChatInput}
            onSendChat={handleSendChat}
          />
        </aside>
      </div>

      {showFloating && (
        <FloatingCameraCard
          title={
            isScreenSharingActive
              ? `Student Cam · ${roomState.studentName.split(" ")[0]}`
              : "Live Video"
          }
          subtitle={
            isScreenSharingActive
              ? isHost
                ? "Always visible during screen share · Drag anywhere"
                : "Screen share active · Drag anywhere"
              : undefined
          }
          showScrollToTop={!isVideoRowVisible}
          minimized={floatingMinimized}
          onToggleMinimize={() => setFloatingMinimized((prev) => !prev)}
          extraHeaderAction={
            isScreenSharingActive ? (
              <>
                <button
                  type="button"
                  title="Float Student Cam on top of other apps & shared screens"
                  aria-label="Float Student Cam over other screens"
                  onClick={handleTogglePopout}
                  className={cn(
                    "inline-flex h-6 w-6 items-center justify-center rounded-lg",
                    studentPopoutPip.isPoppedOut
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                  )}
                >
                  <PictureInPicture2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setFloatingShowBoth((prev) => !prev)}
                  className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-200 hover:bg-slate-700"
                >
                  {floatingShowBoth ? "Student" : "+ Tutor"}
                </button>
              </>
            ) : undefined
          }
        >
          <div
            className={cn(
              "grid gap-1.5",
              showDualFloating ? "grid-cols-2" : "grid-cols-1"
            )}
          >
            {showDualFloating && (
              <VideoTile
                compact
                stream={isHost ? media.videoStream : null}
                name={roomState.tutorName}
                roleLabel="Host Tutor"
                initials={tutorInitials}
                micOn={isHost ? media.micEnabled : roomState.tutorMicOn}
                camOn={isHost ? media.camEnabled : roomState.tutorCamOn}
                present={isHost || roomState.tutorPresent}
                isSelf={isHost}
              />
            )}

            <VideoTile
              compact
              className={!showDualFloating ? "aspect-video w-full" : undefined}
              stream={!isHost ? media.videoStream : null}
              name={roomState.studentName}
              roleLabel="Verified Student"
              initials={studentInitials}
              micOn={!isHost ? media.micEnabled : roomState.studentMicOn}
              camOn={!isHost ? media.camEnabled : roomState.studentCamOn}
              present={!isHost || roomState.studentPresent}
              handRaised={roomState.handRaised}
              mutedByHost={roomState.studentMicMutedByHost}
              isSelf={!isHost}
            />
          </div>
        </FloatingCameraCard>
      )}

      {isHost && (
        <SlideDrawer
          open={securityDrawerOpen}
          onClose={() => setSecurityDrawerOpen(false)}
          title="Host Controls"
          subtitle={`${room.roomCode} · ${room.subject} (${
            isOneToOne ? "1-on-1 Classroom" : "Batch Classroom"
          })`}
          maxWidthClass="max-w-md"
        >
          <ClassroomSecurityPanel {...securityPanelProps} />
        </SlideDrawer>
      )}
    </div>
  );
}
