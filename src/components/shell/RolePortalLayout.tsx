"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Globe,
  LogOut,
  Menu,
  RotateCcw,
  UserPlus,
} from "lucide-react";
import { BRAND_CONFIG, TIMEZONE_OPTIONS, TimezoneCode } from "@/lib/brand";
import { ROLE_PORTAL_META } from "@/lib/navigation";
import { UserRole } from "@/types";
import { MentorArcLogo } from "@/components/brand/MentorArcLogo";
import { NotificationPopover } from "@/components/shell/NotificationPopover";
import { GlobalNotificationBanner } from "@/components/shell/GlobalNotificationBanner";
import { GlobalNotificationPopup } from "@/components/shell/GlobalNotificationPopup";
import {
  usePlatformData,
  usePreferences,
  useToasts,
} from "@/components/providers/PlatformProvider";
import { cn } from "@/lib/utils";

interface RolePortalLayoutProps {
  portalRole: Exclude<UserRole, "tutor">;
  onOpenMobileMenu?: () => void;
  children: React.ReactNode;
}

const ALL_ROLES: UserRole[] = ["tutor", "student", "parent", "admin"];

export function RolePortalLayout({
  portalRole,
  onOpenMobileMenu,
  children,
}: RolePortalLayoutProps) {
  const router = useRouter();
  const { hydrated, isAuthenticated, timezone, setTimezone, logout } =
    usePreferences();
  const { accounts, currentAccount, switchRoleDemo, resetDemoData } =
    usePlatformData();
  const { addToast } = useToasts();

  const [tzOpen, setTzOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const tzRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [hydrated, isAuthenticated, router]);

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

  if (!hydrated || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F7FC]">
        <div className="glass-surface flex items-center gap-3 rounded-2xl border border-slate-200 px-5 py-3 shadow-sm">
          <span className="h-3 w-3 animate-pulse rounded-full bg-[#4F46E5]" />
          <span className="text-sm font-semibold text-slate-700">
            Loading {BRAND_CONFIG.brandName}...
          </span>
        </div>
      </div>
    );
  }

  const displayAccount =
    currentAccount?.role === portalRole
      ? currentAccount
      : accounts.find((a) => a.role === portalRole && a.status === "active") ??
        accounts.find((a) => a.role === portalRole) ??
        currentAccount;

  const portalMeta = ROLE_PORTAL_META[portalRole];

  const handlePortalSwitch = (role: UserRole) => {
    setProfileOpen(false);
    switchRoleDemo(role);
    router.push(ROLE_PORTAL_META[role].homeHref);
  };

  const handleSignOut = () => {
    setProfileOpen(false);
    logout();
    addToast({
      title: `Signed out of ${BRAND_CONFIG.brandName}`,
      variant: "info",
      category: "credentials",
    });
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-[#F7F7FC]">
      <header className="sticky top-0 z-40 glass-surface border-b border-slate-200/80">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-3 sm:h-16 sm:px-5 lg:px-8">
          {/* Left: Mobile Menu + Brand + Active Portal Pill */}
          <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3">
            {onOpenMobileMenu && (
              <button
                type="button"
                onClick={onOpenMobileMenu}
                aria-label="Open navigation menu"
                className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-slate-700 hover:bg-slate-50 lg:hidden"
              >
                <Menu className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
              </button>
            )}
            <Link
              href={portalMeta.homeHref}
              className="shrink-0 focus:outline-none"
              title={`Go to ${portalMeta.label}`}
            >
              <MentorArcLogo size="md" />
            </Link>
            <span
              className={cn(
                "hidden sm:inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                portalMeta.badgeClass
              )}
            >
              {portalMeta.label}
            </span>
          </div>

          {/* Center: Role Switcher Tabs (md+) */}
          <nav
            aria-label="Portal Switcher"
            className="hidden md:flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/80 p-1"
          >
            {ALL_ROLES.map((role) => {
              const meta = ROLE_PORTAL_META[role];
              const active = role === portalRole;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handlePortalSwitch(role)}
                  className={cn(
                    "rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap",
                    active
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  )}
                >
                  {meta.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Register (Admin only), Timezone, Notifications, Profile */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {portalRole === "admin" && (
              <Link
                href="/register"
                className="hidden lg:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <UserPlus className="h-3.5 w-3.5 text-[#4F46E5]" />
                Register
              </Link>
            )}

            {/* Timezone Switcher */}
            <div ref={tzRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setTzOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                aria-expanded={tzOpen}
                aria-label="Select display timezone"
                className="flex h-8 sm:h-9 items-center gap-1 rounded-xl border border-slate-200/90 bg-white/85 px-2 sm:px-2.5 text-xs font-semibold text-slate-700 hover:bg-white"
              >
                <Globe className="h-3.5 w-3.5 text-[#0EA5E9]" />
                <span className="tabular-nums">{timezone}</span>
                <ChevronDown className="h-3 w-3 text-slate-400" />
              </button>

              {tzOpen && (
                <div
                  role="menu"
                  aria-label="Timezone Options"
                  className="glass-modal absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200/90 p-1.5 shadow-2xl z-50"
                >
                  <p className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Display Timezone
                  </p>
                  {TIMEZONE_OPTIONS.map((tz) => (
                    <button
                      key={tz.code}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setTimezone(tz.code as TimezoneCode);
                        setTzOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition-colors",
                        timezone === tz.code
                          ? "bg-blue-50 font-bold text-[#0EA5E9]"
                          : "font-medium text-slate-700 hover:bg-slate-100"
                      )}
                    >
                      <span>{tz.label}</span>
                      <span className="tabular-nums text-[10px] text-slate-400">
                        {tz.shortLabel}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <NotificationPopover portalRole={portalRole} />

            {/* Profile Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setTzOpen(false);
                }}
                aria-expanded={profileOpen}
                aria-label="Account profile menu"
                className="flex items-center gap-1.5 sm:gap-2 rounded-full border border-slate-200/90 bg-white/85 p-0.5 sm:py-1 sm:pl-1 sm:pr-2.5 hover:bg-white"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#4F46E5] to-[#F05232] text-xs font-bold text-white">
                  {displayAccount?.initials ?? "MA"}
                </span>
                <span className="hidden xl:block text-left leading-tight">
                  <span className="block text-xs font-bold text-slate-900">
                    {displayAccount?.name ?? portalMeta.label}
                  </span>
                  <span className="block text-[10px] capitalize text-slate-500">
                    {portalMeta.label}
                  </span>
                </span>
                <ChevronDown className="hidden sm:block h-3.5 w-3.5 text-slate-400" />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  aria-label="Portal Account Options"
                  className="glass-modal absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200/90 p-2 shadow-2xl z-50"
                >
                  <div className="border-b border-slate-100 px-3 py-2.5">
                    <p className="text-xs font-bold text-slate-900">
                      {displayAccount?.name ?? portalMeta.label}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {displayAccount?.email ?? "demo@mentorarc.io"}
                    </p>
                  </div>

                  <div className="mt-1.5 space-y-1">
                    <p className="px-3 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Switch Role Portal
                    </p>
                    {ALL_ROLES.map((role) => (
                      <button
                        key={role}
                        type="button"
                        role="menuitem"
                        onClick={() => handlePortalSwitch(role)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs font-medium",
                          role === portalRole
                            ? "bg-slate-900 text-white"
                            : "text-slate-700 hover:bg-slate-100"
                        )}
                      >
                        <span>{ROLE_PORTAL_META[role].label}</span>
                        <span className="text-[10px] opacity-70">
                          {role === portalRole ? "Active" : "→"}
                        </span>
                      </button>
                    ))}

                    <div className="my-1 border-t border-slate-100" />

                    {portalRole === "admin" && (
                      <Link
                        href="/register"
                        onClick={() => setProfileOpen(false)}
                        role="menuitem"
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <UserPlus className="h-4 w-4 text-[#4F46E5]" />
                        Register New Account
                      </Link>
                    )}

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        resetDemoData();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <RotateCcw className="h-4 w-4 text-slate-500" />
                      Reset Demo Data
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#F05232] hover:bg-rose-50"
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

        {/* Mobile Role Strip */}
        <div className="flex md:hidden items-center gap-1.5 overflow-x-auto border-t border-slate-100 bg-white/70 px-3 py-2 no-scrollbar">
          {ALL_ROLES.map((role) => {
            const meta = ROLE_PORTAL_META[role];
            const active = role === portalRole;
            return (
              <button
                key={role}
                type="button"
                onClick={() => handlePortalSwitch(role)}
                className={cn(
                  "shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors",
                  active
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-600"
                )}
              >
                {meta.label}
              </button>
            );
          })}
        </div>
      </header>

      <GlobalNotificationBanner role={portalRole} />
      <GlobalNotificationPopup role={portalRole} />

      <main className="mx-auto max-w-[1440px] px-3 py-5 sm:px-5 sm:py-7 lg:px-8">
        {children}
      </main>
    </div>
  );
}
