"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { useOverlays } from "@/components/providers/PlatformProvider";

const loadCommandPalette = () =>
  import("./CommandPalette").then((m) => m.CommandPalette);
const loadStudentConnect = () =>
  import("./StudentConnectDrawer").then((m) => m.StudentConnectDrawer);
const loadAccountSettings = () =>
  import("./AccountSettingsModal").then((m) => m.AccountSettingsModal);

const CommandPalette = dynamic(loadCommandPalette, { ssr: false });
const StudentConnectDrawer = dynamic(loadStudentConnect, { ssr: false });
const AccountSettingsModal = dynamic(loadAccountSettings, { ssr: false });

/**
 * Mounts global overlays lazily while preloading their chunks during browser idle time,
 * keeping initial load fast AND ensuring <16ms INP when clicked.
 */
export function LazyOverlays() {
  const { isCommandPaletteOpen, isStudentConnectOpen, isAccountSettingsOpen } =
    useOverlays();

  useEffect(() => {
    const preload = () => {
      void loadCommandPalette();
      void loadStudentConnect();
      void loadAccountSettings();
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(preload, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = globalThis.setTimeout(preload, 600);
    return () => globalThis.clearTimeout(timer);
  }, []);

  return (
    <>
      {isCommandPaletteOpen && <CommandPalette />}
      {isStudentConnectOpen && <StudentConnectDrawer />}
      {isAccountSettingsOpen && <AccountSettingsModal />}
    </>
  );
}
