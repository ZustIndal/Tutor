"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AiToolPreset } from "@/types";
import { INITIAL_THREADS } from "@/data";

interface OverlayContextValue {
  isStudentConnectOpen: boolean;
  activeThreadId: string;
  openStudentConnectState: (threadId?: string) => string;
  closeStudentConnect: () => void;
  setActiveThreadId: (id: string) => void;
  isCommandPaletteOpen: boolean;
  setCommandPaletteOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isAccountSettingsOpen: boolean;
  setAccountSettingsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  activeAiPreset: AiToolPreset | null;
  setActiveAiPreset: (preset: AiToolPreset | null) => void;
}

const OverlayContext = createContext<OverlayContextValue | null>(null);

export function OverlayProvider({ children }: { children: React.ReactNode }) {
  const [isStudentConnectOpen, setIsStudentConnectOpen] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState<string>(INITIAL_THREADS[0].id);
  const [isCommandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [isAccountSettingsOpen, setAccountSettingsOpen] = useState(false);
  const [activeAiPreset, setActiveAiPreset] = useState<AiToolPreset | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const openStudentConnectState = useCallback((threadId?: string) => {
    const targetId = threadId ?? INITIAL_THREADS[0].id;
    if (threadId) setActiveThreadId(threadId);
    setIsStudentConnectOpen(true);
    return targetId;
  }, []);

  const closeStudentConnect = useCallback(() => {
    setIsStudentConnectOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      isStudentConnectOpen,
      activeThreadId,
      openStudentConnectState,
      closeStudentConnect,
      setActiveThreadId,
      isCommandPaletteOpen,
      setCommandPaletteOpen,
      isAccountSettingsOpen,
      setAccountSettingsOpen,
      activeAiPreset,
      setActiveAiPreset,
    }),
    [
      isStudentConnectOpen,
      activeThreadId,
      openStudentConnectState,
      closeStudentConnect,
      isCommandPaletteOpen,
      isAccountSettingsOpen,
      activeAiPreset,
    ]
  );

  return (
    <OverlayContext.Provider value={value}>{children}</OverlayContext.Provider>
  );
}

export function useOverlays() {
  const ctx = useContext(OverlayContext);
  if (!ctx) throw new Error("useOverlays must be used inside OverlayProvider");
  return ctx;
}
