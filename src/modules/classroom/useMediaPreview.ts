"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type MediaMode = "hardware" | "simulated" | "off";
export type ScreenContentHint = "detail" | "motion";

export interface ScreenShareStats {
  width?: number;
  height?: number;
  frameRate?: number;
  surfaceLabel: string;
}

export interface AudioInputDevice {
  deviceId: string;
  label: string;
  kind: "wireless" | "wired" | "builtin";
}

export interface EnvironmentMediaState {
  isSecureContext: boolean;
  hasMediaDevicesApi: boolean;
  hasDisplayMediaApi: boolean;
  camEnabled: boolean;
  micEnabled: boolean;
  screenEnabled: boolean;
  screenPaused: boolean;
  screenContentHint: ScreenContentHint;
  screenStats: ScreenShareStats | null;
  camMode: MediaMode;
  micMode: MediaMode;
  micLevel: number;
  audioInputDevices: AudioInputDevice[];
  selectedMicId: string;
  activeMicLabel: string;
  isRequestingMedia: boolean;
  deviceError: string | null;
  videoStream: MediaStream | null;
  micStream: MediaStream | null;
  screenStream: MediaStream | null;
}

function classifyMicKind(label: string): AudioInputDevice["kind"] {
  const lower = label.toLowerCase();
  if (
    /bluetooth|wireless|airpod|buds|hands-free|handsfree|\bbt\b|tws|beats|jabra|bose|sony wh|sony wf|boat|oneplus|realme buds|earfun|anker|soundcore|jbl/.test(
      lower
    )
  ) {
    return "wireless";
  }
  if (/usb|wired|headset|headphone|earphone|jack|external|boom|condenser|rode|blue yeti|fifine|hyperx/.test(lower)) {
    return "wired";
  }
  return "builtin";
}

export function useMediaPreview(
  initialMicOn = true,
  initialCamOn = true,
  enableMetering = true,
  autoStart = false
) {
  const [isSecureContext, setIsSecureContext] = useState(true);
  const [hasMediaDevicesApi, setHasMediaDevicesApi] = useState(false);
  const [hasDisplayMediaApi, setHasDisplayMediaApi] = useState(false);

  const [camEnabled, setCamEnabled] = useState(initialCamOn);
  const [micEnabled, setMicEnabled] = useState(initialMicOn);
  const [screenEnabled, setScreenEnabled] = useState(false);
  const [screenPaused, setScreenPaused] = useState(false);
  const [screenContentHint, setScreenContentHint] =
    useState<ScreenContentHint>("detail");
  const [screenStats, setScreenStats] = useState<ScreenShareStats | null>(null);
  const [camMode, setCamMode] = useState<MediaMode>(initialCamOn ? "simulated" : "off");
  const [micMode, setMicMode] = useState<MediaMode>(initialMicOn ? "simulated" : "off");
  const [micLevel, setMicLevel] = useState(0);
  const [audioInputDevices, setAudioInputDevices] = useState<AudioInputDevice[]>([]);
  const [selectedMicId, setSelectedMicId] = useState("");
  const [activeMicLabel, setActiveMicLabel] = useState("");
  const [isRequestingMedia, setIsRequestingMedia] = useState(false);
  const [deviceError, setDeviceError] = useState<string | null>(null);

  const [videoStream, setVideoStream] = useState<MediaStream | null>(null);
  const [micStream, setMicStream] = useState<MediaStream | null>(null);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);

  const camTrackRef = useRef<MediaStreamTrack | null>(null);
  const micTrackRef = useRef<MediaStreamTrack | null>(null);
  const selectedMicIdRef = useRef("");
  const screenStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const meterTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const enableMeteringRef = useRef(enableMetering);
  const userDisabledCamRef = useRef(!initialCamOn);
  const userDisabledMicRef = useRef(!initialMicOn);
  const prevAutoStartRef = useRef(false);

  useEffect(() => {
    enableMeteringRef.current = enableMetering;
  }, [enableMetering]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsSecureContext(Boolean(window.isSecureContext));
    setHasMediaDevicesApi(Boolean(navigator.mediaDevices?.getUserMedia));
    setHasDisplayMediaApi(Boolean(navigator.mediaDevices?.getDisplayMedia));
  }, []);

  const stopAudioMeter = useCallback(() => {
    if (meterTimerRef.current !== null) {
      window.clearInterval(meterTimerRef.current);
      meterTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicLevel(0);
  }, []);

  // Cleanup all hardware streams cleanly on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      camTrackRef.current?.stop();
      camTrackRef.current = null;
      micTrackRef.current?.stop();
      micTrackRef.current = null;
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
      stopAudioMeter();
    };
  }, [stopAudioMeter]);

  // Animated level meter for simulated active mic (only runs when metering is enabled in lobby/waiting)
  useEffect(() => {
    if (!micEnabled || !enableMetering) {
      stopAudioMeter();
      return;
    }
    if (micMode === "simulated") {
      stopAudioMeter();
      meterTimerRef.current = window.setInterval(() => {
        setMicLevel((prev) => {
          const next = 18 + Math.round(Math.random() * 44);
          return Math.round((prev + next) / 2);
        });
      }, 280);
    }
  }, [micEnabled, micMode, enableMetering, stopAudioMeter]);

  const attachHardwareMeter = useCallback(
    (stream: MediaStream) => {
      stopAudioMeter();
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioContextCtor) return;
      try {
        const ctx = new AudioContextCtor();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        audioCtxRef.current = ctx;
        meterTimerRef.current = window.setInterval(() => {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i += 1) sum += data[i];
          const avg = data.length > 0 ? sum / data.length : 0;
          setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
        }, 160);
      } catch {
        // Safe fallback without crash if audio context blocked before gesture
      }
    },
    [stopAudioMeter]
  );

  const toggleCamera = useCallback(
    async (forceState?: boolean) => {
      const target = forceState ?? !camEnabled;
      if (!target) {
        userDisabledCamRef.current = true;
        camTrackRef.current?.stop();
        camTrackRef.current = null;
        setVideoStream(null);
        setCamEnabled(false);
        setCamMode("off");
        return false;
      }

      userDisabledCamRef.current = false;
      setDeviceError(null);
      if (window.isSecureContext && navigator.mediaDevices?.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 640 }, height: { ideal: 360 }, facingMode: "user" },
          });
          const track = stream.getVideoTracks()[0];
          if (!mountedRef.current || userDisabledCamRef.current || !track) {
            stream.getTracks().forEach((t) => t.stop());
            return !userDisabledCamRef.current && mountedRef.current;
          }
          camTrackRef.current?.stop();
          camTrackRef.current = track;
          setVideoStream(new MediaStream([track]));
          setCamEnabled(true);
          setCamMode("hardware");
          return true;
        } catch {
          setDeviceError(
            "Camera hardware unavailable or denied. Using secure encrypted avatar feed."
          );
        }
      } else {
        setDeviceError(
          "Camera requires HTTPS or localhost. Using secure simulated video feed."
        );
      }

      if (!mountedRef.current || userDisabledCamRef.current) return false;
      setVideoStream(null);
      setCamEnabled(true);
      setCamMode("simulated");
      return true;
    },
    [camEnabled]
  );

  const refreshAudioDevices = useCallback(async () => {
    if (
      typeof window === "undefined" ||
      !navigator.mediaDevices?.enumerateDevices
    ) {
      return [] as AudioInputDevice[];
    }
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const rawAudioInputs = devices.filter((d) => d.kind === "audioinput");
      // Filter out Windows/Chrome virtual aliases ("default" / "communications")
      // when the real underlying physical device is already present in the list.
      const realDevices = rawAudioInputs.filter(
        (d) =>
          d.deviceId !== "default" &&
          d.deviceId !== "communications" &&
          !/^(default|communications)\s*[-–—]\s*/i.test(d.label || "")
      );
      const sourceDevices = realDevices.length > 0 ? realDevices : rawAudioInputs;
      const seenLabels = new Set<string>();
      const inputs: AudioInputDevice[] = [];

      sourceDevices.forEach((d, idx) => {
        const cleanLabel =
          (d.label || "")
            .replace(/^(default|communications)\s*[-–—]\s*/i, "")
            .trim() || `Microphone ${idx + 1}`;
        const key = `${d.groupId || ""}:${cleanLabel.toLowerCase()}`;
        if (seenLabels.has(key)) return;
        seenLabels.add(key);
        inputs.push({
          deviceId: d.deviceId,
          label: cleanLabel,
          kind: classifyMicKind(cleanLabel),
        });
      });
      if (mountedRef.current) {
        setAudioInputDevices(inputs);
      }
      return inputs;
    } catch {
      return [] as AudioInputDevice[];
    }
  }, []);

  const buildAudioConstraints = useCallback(
    (deviceId?: string): MediaTrackConstraints => {
      const base: MediaTrackConstraints = {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      };
      if (deviceId && deviceId !== "default") {
        base.deviceId = { exact: deviceId };
      }
      return base;
    },
    []
  );

  const bindMicTrack = useCallback(
    (track: MediaStreamTrack) => {
      micTrackRef.current?.stop();
      micTrackRef.current = track;
      const settings = track.getSettings();
      if (settings.deviceId) {
        selectedMicIdRef.current = settings.deviceId;
        setSelectedMicId(settings.deviceId);
      }
      setActiveMicLabel(track.label?.trim() || "Active Microphone");
      const liveMicStream = new MediaStream([track]);
      setMicStream(liveMicStream);
      setMicEnabled(true);
      setMicMode("hardware");
      if (enableMeteringRef.current) {
        attachHardwareMeter(liveMicStream);
      }
      void refreshAudioDevices();
    },
    [attachHardwareMeter, refreshAudioDevices]
  );

  const selectMicDevice = useCallback(
    async (deviceId: string) => {
      selectedMicIdRef.current = deviceId;
      setSelectedMicId(deviceId);
      userDisabledMicRef.current = false;
      setDeviceError(null);

      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        setDeviceError(
          "Switching microphones requires HTTPS or localhost."
        );
        return false;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: buildAudioConstraints(deviceId),
        });
        const track = stream.getAudioTracks()[0];
        if (!mountedRef.current || userDisabledMicRef.current || !track) {
          stream.getTracks().forEach((t) => t.stop());
          return false;
        }
        bindMicTrack(track);
        return true;
      } catch {
        // Fallback to default device if selected headset was disconnected
        try {
          const fallbackStream = await navigator.mediaDevices.getUserMedia({
            audio: buildAudioConstraints(),
          });
          const track = fallbackStream.getAudioTracks()[0];
          if (!mountedRef.current || userDisabledMicRef.current || !track) {
            fallbackStream.getTracks().forEach((t) => t.stop());
            return false;
          }
          bindMicTrack(track);
          setDeviceError(
            "Selected headset was unavailable — switched automatically to default microphone."
          );
          return true;
        } catch {
          setDeviceError(
            "Could not access headset microphone. Check browser mic permissions."
          );
          return false;
        }
      }
    },
    [buildAudioConstraints, bindMicTrack]
  );

  // Hot-detect wired / Bluetooth wireless headset plug-in & unplug events
  useEffect(() => {
    if (typeof window === "undefined" || !navigator.mediaDevices) return;
    void refreshAudioDevices();

    const handleDeviceChange = () => {
      void (async () => {
        const inputs = await refreshAudioDevices();
        const currentTrack = micTrackRef.current;
        const stillExists =
          !selectedMicIdRef.current ||
          inputs.some((d) => d.deviceId === selectedMicIdRef.current);

        // If user's active headset was unplugged mid-class, smoothly re-acquire default mic
        if (
          !userDisabledMicRef.current &&
          (currentTrack?.readyState === "ended" || (!stillExists && currentTrack))
        ) {
          selectedMicIdRef.current = "";
          setSelectedMicId("");
          await selectMicDevice("");
        }
      })();
    };

    navigator.mediaDevices.addEventListener?.("devicechange", handleDeviceChange);
    return () => {
      navigator.mediaDevices.removeEventListener?.(
        "devicechange",
        handleDeviceChange
      );
    };
  }, [refreshAudioDevices, selectMicDevice]);

  const toggleMic = useCallback(
    async (forceState?: boolean) => {
      const target = forceState ?? !micEnabled;
      if (!target) {
        userDisabledMicRef.current = true;
        micTrackRef.current?.stop();
        micTrackRef.current = null;
        stopAudioMeter();
        setMicStream(null);
        setActiveMicLabel("");
        setMicEnabled(false);
        setMicMode("off");
        return false;
      }

      userDisabledMicRef.current = false;
      setDeviceError(null);
      if (window.isSecureContext && navigator.mediaDevices?.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: buildAudioConstraints(selectedMicIdRef.current),
          });
          const track = stream.getAudioTracks()[0];
          if (!mountedRef.current || userDisabledMicRef.current || !track) {
            stream.getTracks().forEach((t) => t.stop());
            return !userDisabledMicRef.current && mountedRef.current;
          }
          bindMicTrack(track);
          return true;
        } catch {
          // Try default mic if previously selected headset is gone
          if (selectedMicIdRef.current) {
            selectedMicIdRef.current = "";
            setSelectedMicId("");
            try {
              const fallback = await navigator.mediaDevices.getUserMedia({
                audio: buildAudioConstraints(),
              });
              const track = fallback.getAudioTracks()[0];
              if (mountedRef.current && !userDisabledMicRef.current && track) {
                bindMicTrack(track);
                return true;
              }
              fallback.getTracks().forEach((t) => t.stop());
            } catch {
              // Fall through to simulated fallback
            }
          }
          setDeviceError(
            "Microphone unavailable or denied. Using encrypted simulated audio indicator."
          );
        }
      } else {
        setDeviceError(
          "Microphone capture requires HTTPS or localhost. Simulated audio active."
        );
      }

      if (!mountedRef.current || userDisabledMicRef.current) return false;
      setMicEnabled(true);
      setMicMode("simulated");
      return true;
    },
    [micEnabled, stopAudioMeter, attachHardwareMeter]
  );

  // Automatically activate real camera & mic when entering classroom (if user hasn't turned them off)
  useEffect(() => {
    const justEnabled = autoStart && !prevAutoStartRef.current;
    prevAutoStartRef.current = autoStart;
    if (!autoStart) return;

    if (justEnabled) {
      if (initialCamOn) userDisabledCamRef.current = false;
      if (initialMicOn) userDisabledMicRef.current = false;
    }

    let cancelled = false;
    // Defer 0ms so React StrictMode dev double-mount cancels the first pass before prompting hardware
    const timerId = window.setTimeout(() => {
      if (cancelled || !mountedRef.current) return;

      const wantCam = !userDisabledCamRef.current && !camTrackRef.current;
      const wantMic = !userDisabledMicRef.current && !micTrackRef.current;
      if (!wantCam && !wantMic) return;

      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        if (wantCam) {
          setCamEnabled(true);
          setCamMode("simulated");
        }
        if (wantMic) {
          setMicEnabled(true);
          setMicMode("simulated");
        }
        setDeviceError(
          "Camera & mic require HTTPS or localhost. Using secure simulated AV feed."
        );
        return;
      }

      const applyVideoTrack = (track: MediaStreamTrack | null) => {
        if (!track || cancelled || !mountedRef.current || userDisabledCamRef.current) {
          track?.stop();
          return false;
        }
        camTrackRef.current?.stop();
        camTrackRef.current = track;
        setVideoStream(new MediaStream([track]));
        setCamEnabled(true);
        setCamMode("hardware");
        return true;
      };

      const applyAudioTrack = (track: MediaStreamTrack | null) => {
        if (!track || cancelled || !mountedRef.current || userDisabledMicRef.current) {
          track?.stop();
          return false;
        }
        bindMicTrack(track);
        return true;
      };

      const acquireDevices = async () => {
        setIsRequestingMedia(true);
        let gotCam = !wantCam;
        let gotMic = !wantMic;
        const videoConstraints: MediaTrackConstraints = {
          width: { ideal: 640 },
          height: { ideal: 360 },
          facingMode: "user",
        };
        const audioConstraints: MediaTrackConstraints = {
          echoCancellation: true,
          noiseSuppression: true,
        };

        try {
          // Request both together first for a single browser permission prompt
          const combined = await navigator.mediaDevices.getUserMedia({
            video: wantCam ? videoConstraints : false,
            audio: wantMic ? audioConstraints : false,
          });
          if (cancelled || !mountedRef.current) {
            combined.getTracks().forEach((t) => t.stop());
            return;
          }
          if (wantCam) {
            gotCam = applyVideoTrack(combined.getVideoTracks()[0] ?? null);
          }
          if (wantMic) {
            gotMic = applyAudioTrack(combined.getAudioTracks()[0] ?? null);
          }
        } catch {
          // Fallback individually so a missing/busy webcam doesn't block a working mic (or vice versa)
          if (wantCam && !cancelled && mountedRef.current && !userDisabledCamRef.current) {
            try {
              const vStream = await navigator.mediaDevices.getUserMedia({
                video: videoConstraints,
              });
              gotCam = applyVideoTrack(vStream.getVideoTracks()[0] ?? null);
            } catch {
              gotCam = false;
            }
          }
          if (wantMic && !cancelled && mountedRef.current && !userDisabledMicRef.current) {
            try {
              const aStream = await navigator.mediaDevices.getUserMedia({
                audio: audioConstraints,
              });
              gotMic = applyAudioTrack(aStream.getAudioTracks()[0] ?? null);
            } catch {
              gotMic = false;
            }
          }
        } finally {
          if (!cancelled && mountedRef.current) {
            setIsRequestingMedia(false);
          }
        }

        if (cancelled || !mountedRef.current) return;

        const failedCam = wantCam && !gotCam && !userDisabledCamRef.current;
        const failedMic = wantMic && !gotMic && !userDisabledMicRef.current;

        if (failedCam) {
          setVideoStream(null);
          setCamEnabled(true);
          setCamMode("simulated");
        }
        if (failedMic) {
          setMicEnabled(true);
          setMicMode("simulated");
        }

        if (failedCam && failedMic) {
          setDeviceError(
            "Camera & mic unavailable or blocked. Using encrypted simulated AV feed — you can retry via the buttons anytime."
          );
        } else if (failedCam) {
          setDeviceError(
            "Camera unavailable or blocked — microphone is live. Using simulated avatar video."
          );
        } else if (failedMic) {
          setDeviceError(
            "Microphone unavailable or blocked — camera is live. Using simulated audio indicator."
          );
        } else {
          setDeviceError(null);
        }
      };

      void acquireDevices();
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [autoStart, initialCamOn, initialMicOn, attachHardwareMeter]);

  const readTrackStats = useCallback((track: MediaStreamTrack): ScreenShareStats => {
    const settings = track.getSettings() as MediaTrackSettings & {
      displaySurface?: string;
    };
    const surfaceMap: Record<string, string> = {
      monitor: "Entire Screen",
      window: "App Window",
      browser: "Browser Tab",
    };
    return {
      width: settings.width,
      height: settings.height,
      frameRate: settings.frameRate
        ? Math.round(settings.frameRate)
        : undefined,
      surfaceLabel:
        (settings.displaySurface && surfaceMap[settings.displaySurface]) ||
        "Shared Display",
    };
  }, []);

  const setScreenQualityMode = useCallback(
    (mode: ScreenContentHint) => {
      setScreenContentHint(mode);
      const track = screenStreamRef.current?.getVideoTracks()[0];
      if (!track) return;
      if ("contentHint" in track) {
        try {
          track.contentHint = mode;
        } catch {
          // Ignore unsupported hint safely
        }
      }
      if (typeof track.applyConstraints === "function") {
        void track
          .applyConstraints(
            mode === "detail"
              ? { frameRate: { ideal: 15, max: 24 } }
              : { frameRate: { ideal: 30, max: 30 } }
          )
          .then(() => setScreenStats(readTrackStats(track)))
          .catch(() => {});
      }
    },
    [readTrackStats]
  );

  const toggleScreenPause = useCallback(() => {
    const track = screenStreamRef.current?.getVideoTracks()[0];
    if (!track) {
      setScreenPaused((prev) => !prev);
      return;
    }
    const nextPaused = !screenPaused;
    track.enabled = !nextPaused;
    setScreenPaused(nextPaused);
  }, [screenPaused]);

  const toggleScreenShare = useCallback(
    async (forceState?: boolean) => {
      const target = forceState ?? !screenEnabled;
      if (!target) {
        screenStreamRef.current?.getTracks().forEach((t) => t.stop());
        screenStreamRef.current = null;
        setScreenStream(null);
        setScreenEnabled(false);
        setScreenPaused(false);
        setScreenStats(null);
        return false;
      }

      setDeviceError(null);
      if (window.isSecureContext && navigator.mediaDevices?.getDisplayMedia) {
        try {
          // Prevent recursive hall-of-mirrors self-capture & optimize sharpness for teaching
          const displayConstraints = {
            video: {
              width: { ideal: 1920 },
              height: { ideal: 1080 },
              frameRate: { ideal: screenContentHint === "detail" ? 20 : 30, max: 30 },
            },
            audio: false,
            selfBrowserSurface: "exclude",
            preferCurrentTab: false,
          } as DisplayMediaStreamOptions;

          const stream = await navigator.mediaDevices.getDisplayMedia(
            displayConstraints
          );
          const track = stream.getVideoTracks()[0];
          if (track) {
            if ("contentHint" in track) {
              try {
                track.contentHint = screenContentHint;
              } catch {
                // Ignore safely
              }
            }
            track.onended = () => {
              screenStreamRef.current = null;
              setScreenStream(null);
              setScreenEnabled(false);
              setScreenPaused(false);
              setScreenStats(null);
            };
            setScreenStats(readTrackStats(track));
          }
          screenStreamRef.current?.getTracks().forEach((t) => t.stop());
          screenStreamRef.current = stream;
          setScreenStream(stream);
          setScreenPaused(false);
          setScreenEnabled(true);
          return true;
        } catch {
          setDeviceError(
            "Screen capture cancelled or unavailable. Presentation stage fallback active."
          );
        }
      }

      setScreenStream(null);
      setScreenPaused(false);
      setScreenStats({ surfaceLabel: "Presenter Stage" });
      setScreenEnabled(true);
      return true;
    },
    [screenEnabled, screenContentHint, readTrackStats]
  );

  const stopAllMedia = useCallback(() => {
    camTrackRef.current?.stop();
    camTrackRef.current = null;
    micTrackRef.current?.stop();
    micTrackRef.current = null;
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current = null;
    stopAudioMeter();
    setVideoStream(null);
    setMicStream(null);
    setActiveMicLabel("");
    setScreenStream(null);
    setCamEnabled(false);
    setMicEnabled(false);
    setScreenEnabled(false);
    setScreenPaused(false);
    setScreenStats(null);
    setCamMode("off");
    setMicMode("off");
  }, [stopAudioMeter]);

  return {
    state: {
      isSecureContext,
      hasMediaDevicesApi,
      hasDisplayMediaApi,
      camEnabled,
      micEnabled,
      screenEnabled,
      screenPaused,
      screenContentHint,
      screenStats,
      camMode,
      micMode,
      micLevel,
      audioInputDevices,
      selectedMicId,
      activeMicLabel,
      isRequestingMedia,
      deviceError,
      videoStream,
      micStream,
      screenStream,
    } satisfies EnvironmentMediaState,
    toggleCamera,
    toggleMic,
    selectMicDevice,
    toggleScreenShare,
    toggleScreenPause,
    setScreenQualityMode,
    stopAllMedia,
  };
}
