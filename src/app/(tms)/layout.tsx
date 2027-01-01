"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldAlert, Video } from "lucide-react";
import { ROLE_PORTAL_META } from "@/lib/navigation";
import { usePreferences } from "@/components/providers/PlatformProvider";
import { GlassHeader } from "@/components/shell/GlassHeader";
import { CollapsibleSidebar } from "@/components/shell/CollapsibleSidebar";
import { GlobalNotificationBanner } from "@/components/shell/GlobalNotificationBanner";
import { GlobalNotificationPopup } from "@/components/shell/GlobalNotificationPopup";

export default function TmsWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { hydrated, isAuthenticated, activeRole } = usePreferences();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [hydrated, isAuthenticated, router]);

  if (!hydrated || !isAuthenticated) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#F7F7FC]">
        <div className="glass-surface flex items-center gap-3 rounded-2xl border border-slate-200 px-5 py-3 shadow-sm">
          <span className="h-3 w-3 animate-pulse rounded-full bg-[#4F46E5]" />
          <span className="text-sm font-semibold text-slate-700">
            Verifying secure educator session...
          </span>
        </div>
      </div>
    );
  }

  if (activeRole !== "tutor") {
    const portal = ROLE_PORTAL_META[activeRole];
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#F7F7FC] p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-lg">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-extrabold text-slate-900">
            Tutor Workspace Protected
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            You are signed in as{" "}
            <strong className="text-slate-900">{portal.label}</strong>. Educator
            scheduling, grading, and PTM administration pages are restricted to
            verified Tutors.
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link
              href={portal.homeHref}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
            >
              Return to {portal.label}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            {activeRole === "student" && (
              <Link
                href="/classroom"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#F05232]"
              >
                <Video className="h-3.5 w-3.5" />
                Open Student Classroom
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#F7F7FC] text-[#141226]">
      <GlassHeader onOpenMobileMenu={() => setMobileMenuOpen(true)} />
      <GlobalNotificationBanner role="tutor" />
      <GlobalNotificationPopup role="tutor" />
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 px-3 py-5 sm:px-5 sm:py-7 lg:flex-row lg:items-start lg:px-8">
        <Suspense
          fallback={
            <aside className="hidden shrink-0 rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:sticky lg:top-20 lg:block lg:h-[calc(100dvh-6.5rem)] lg:w-[248px]" />
          }
        >
          <CollapsibleSidebar
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />
        </Suspense>
        <main className="min-w-0 flex-1 overflow-x-clip">{children}</main>
      </div>
    </div>
  );
}
