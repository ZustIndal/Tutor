"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  BookOpen,
  CalendarClock,
  ChevronDown,
  Globe,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Settings,
} from "lucide-react";
import { TIMEZONE_OPTIONS, TimezoneCode } from "@/lib/brand";
import { ROLE_PORTAL_META } from "@/lib/navigation";
import { UserRole } from "@/types";
import { MentorArcLogo } from "@/components/brand/MentorArcLogo";
import {
  useOverlays,
  usePlatformData,
  usePreferences,
  useToasts,
} from "@/components/providers/PlatformProvider";
import { NotificationPopover } from "@/components/shell/NotificationPopover";
import { cn } from "@/lib/utils";

interface GlassHeaderProps {
  onOpenMobileMenu: () => void;
}

export const GlassHeader = React.memo(function GlassHeader({
  onOpenMobileMenu,
}: GlassHeaderProps) {
  const router = useRouter();
  const { teacher, timezone, setTimezone, logout } = usePreferences();
  const { unreadMessagesCount, markThreadRead, switchRoleDemo } = usePlatformData();
  const { openStudentConnectState, setCommandPaletteOpen, setAccountSettingsOpen } =
    useOverlays();
  const { addToast } = useToasts();

  const [tzOpen, setTzOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const tzRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (tzRef.current && !tzRef.current.contains(e.target as Node)) {
        setTzOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTzOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSignOut = () => {
    setProfileOpen(false);
    logout();
    addToast({
      title: "Signed out of MentorArc",
      variant: "info",
      category: "credentials",
    });
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-40 glass-surface border-b border-slate-200/80">
      <div className="flex h-14 sm:h-16 items-center justify-between gap-1.5 sm:gap-3 px-2.5 sm:px-4 lg:px-6">
        {/* Left: Mobile menu + Brand Logo */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-slate-700 hover:bg-slate-50 lg:hidden"
          >
            <Menu className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
          </button>

          <Link
            href="/lectures"
            className="shrink-0 focus:outline-none"
            title="Go to Lectures Acceptance (Default TMS View)"
          >
            <MentorArcLogo size="md" />
          </Link>
        </div>

        {/* Center: Flexible Spotlight Command Palette Search Bar (cannot overlap left/right) */}
        <div className="hidden md:flex flex-1 min-w-0 max-w-md justify-center px-1">
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            aria-label="Open Command Palette"
            className="flex w-full min-w-0 items-center justify-between gap-2 rounded-full border border-slate-200/90 bg-white/85 px-3 py-1.5 text-xs text-slate-500 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-800"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">Search students, views, actions...</span>
            </span>
            <kbd className="shrink-0 rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right: Productivity tools + Student Connect + Resource Hub + Profile */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {/* Mobile Command Palette Icon */}
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            aria-label="Search Command Palette"
            className="hidden min-[380px]:flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-slate-200/90 bg-white/80 text-slate-600 hover:bg-white md:hidden"
          >
            <Search className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>

          {/* Global Timezone Switcher */}
          <div ref={tzRef} className="relative">
            <button
              type="button"
              onClick={() => setTzOpen((prev) => !prev)}
              aria-expanded={tzOpen}
              aria-label="Switch workspace timezone"
              className="inline-flex h-8 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-full border border-slate-200/90 bg-white/85 px-2 sm:px-3 text-[11px] sm:text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-white"
            >
              <Globe className="h-3.5 w-3.5 text-[#0EA5E9]" />
              <span className="tabular-nums">{timezone}</span>
              <ChevronDown className="hidden sm:block h-3 w-3 text-slate-400" />
            </button>

            {tzOpen && (
              <div
                role="menu"
                aria-label="Select display timezone"
                className="glass-modal fixed right-3 top-15 z-50 w-48 rounded-2xl border border-slate-200/90 p-1.5 shadow-2xl sm:absolute sm:right-0 sm:top-auto sm:mt-2"
              >
                <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Display Timezone
                </p>
                {TIMEZONE_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setTimezone(opt.code as TimezoneCode);
                      setTzOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-colors",
                      timezone === opt.code
                        ? "bg-rose-50 font-semibold text-[#F05232]"
                        : "text-slate-700 hover:bg-slate-100/80"
                    )}
                  >
                    <span>{opt.label}</span>
                    {timezone === opt.code && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#4F46E5]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notification Center */}
          <NotificationPopover portalRole="tutor" />

          {/* Student Connect Pill */}
          <button
            type="button"
            onClick={() => {
              const id = openStudentConnectState();
              markThreadRead(id);
            }}
            aria-label="Open Student Connect messages"
            className="relative inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-full border border-[#0EA5E9]/30 bg-blue-50/75 px-2 lg:px-3 text-xs font-semibold text-[#0EA5E9] transition-all hover:bg-blue-100/75"
          >
            <MessageSquare className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden lg:inline">Student Connect</span>
            {unreadMessagesCount > 0 && (
              <span className="tabular-nums flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#4F46E5] px-1 text-[10px] font-bold text-white">
                {unreadMessagesCount}
              </span>
            )}
          </button>

          {/* Resource Hub Switcher Pill */}
          <Link
            href="/hub"
            aria-label="Open Resource Hub"
            title="Resource Hub"
            className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 px-2.5 lg:px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-[#4F46E5]/40 hover:text-[#F05232]"
          >
            <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#4F46E5]" />
            <span className="hidden lg:inline">Resource Hub</span>
          </Link>

          {/* Teacher Profile Dropdown */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-expanded={profileOpen}
              aria-label="Teacher account menu"
              className="flex items-center gap-1.5 sm:gap-2 rounded-full border border-slate-200/90 bg-white/85 p-0.5 sm:py-1 sm:pl-1 sm:pr-2.5 transition-colors hover:border-slate-300 hover:bg-white"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#4F46E5] to-[#F05232] text-xs font-bold text-white">
                {teacher.initials}
              </span>
              <span className="hidden xl:block text-left leading-tight">
                <span className="block text-xs font-bold text-slate-900">
                  {teacher.name}
                </span>
                <span className="block text-[10px] text-slate-500">
                  {teacher.role}
                </span>
              </span>
              <ChevronDown className="hidden sm:block h-3.5 w-3.5 text-slate-400" />
            </button>

            {profileOpen && (
              <div
                role="menu"
                aria-label="Teacher Profile Options"
                className="glass-modal absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200/90 p-2 shadow-2xl z-50"
              >
                <div className="border-b border-slate-100 px-3 py-2.5">
                  <p className="text-xs font-bold text-slate-900">{teacher.name}</p>
                  <p className="text-[11px] text-slate-500">{teacher.email}</p>
                </div>
                <div className="mt-1.5 space-y-1">
                  <Link
                    href="/hub"
                    onClick={() => setProfileOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <BookOpen className="h-4 w-4 text-[#4F46E5]" />
                    Resource Hub
                  </Link>
                  <Link
                    href="/availability"
                    onClick={() => setProfileOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <CalendarClock className="h-4 w-4 text-[#0EA5E9]" />
                    Availability &amp; Leave
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      setAccountSettingsOpen(true);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <Settings className="h-4 w-4 text-slate-500" />
                    Settings &amp; Demo Reset
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <p className="px-3 pt-1 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Switch Portal View
                  </p>
                  {(["student", "parent", "admin"] as UserRole[]).map((role) => (
                    <button
                      key={role}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        switchRoleDemo(role);
                        router.push(ROLE_PORTAL_META[role].homeHref);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <span className="flex items-center gap-2">
                        <ArrowLeftRight className="h-3.5 w-3.5 text-slate-400" />
                        {ROLE_PORTAL_META[role].label}
                      </span>
                      <span className="text-[10px] text-slate-400">→</span>
                    </button>
                  ))}
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#F05232] hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
});
