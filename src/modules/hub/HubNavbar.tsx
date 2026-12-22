"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, Menu, X } from "lucide-react";
import { HUB_RESOURCE_SECTIONS } from "@/lib/navigation";
import { MentorArcLogo } from "@/components/brand/MentorArcLogo";
import { cn } from "@/lib/utils";

export type HubSectionView = "home" | "announcements" | "policies" | "faq" | "blog";
export type AccordionId =
  | "curriculum"
  | "official-links"
  | "reference-books"
  | "relevant-test";

interface HubNavbarProps {
  activeNav: HubSectionView;
  onSelectNav: (view: HubSectionView) => void;
  onJumpToAccordion: (id: AccordionId) => void;
}

export function HubNavbar({
  activeNav,
  onSelectNav,
  onJumpToAccordion,
}: HubNavbarProps) {
  const [resourcesMenuOpen, setResourcesMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onEscape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setResourcesMenuOpen(false);
      setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 glass-surface border-b border-slate-200/80">
        <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open Hub navigation menu"
              className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
            </button>
            <MentorArcLogo size="md" />
            <span className="hidden sm:inline-block rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-[#E61E2A]">
              Resource Hub
            </span>
          </div>

          <nav aria-label="Hub Navigation" className="hidden lg:flex items-center gap-1">
            {(
              [
                { key: "home", label: "Home" },
                { key: "announcements", label: "Announcements" },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectNav(item.key)}
                className={cn(
                  "rounded-xl px-3 py-2 text-sm font-semibold transition-colors",
                  activeNav === item.key
                    ? "bg-rose-50 text-[#E61E2A]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                {item.label}
              </button>
            ))}

            <div className="relative">
              <button
                type="button"
                aria-expanded={resourcesMenuOpen}
                onClick={() => setResourcesMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <span>Resources</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              {resourcesMenuOpen && (
                <div className="glass-modal absolute left-0 z-50 mt-2 w-60 rounded-2xl border border-slate-200 p-1.5 shadow-xl">
                  {HUB_RESOURCE_SECTIONS.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        onJumpToAccordion(sub.id);
                        setResourcesMenuOpen(false);
                      }}
                      className="block w-full rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-[#E61E2A]"
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {(
              [
                { key: "policies", label: "Policies" },
                { key: "faq", label: "FAQ" },
                { key: "blog", label: "Blog" },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectNav(item.key)}
                className={cn(
                  "rounded-xl px-3 py-2 text-sm font-semibold transition-colors",
                  activeNav === item.key
                    ? "bg-rose-50 text-[#E61E2A]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <Link
            href="/lectures"
            className="inline-flex shrink-0 items-center gap-1 sm:gap-1.5 rounded-full bg-[#EE4D62] px-3 py-1.5 text-[11px] sm:px-4 sm:py-2 sm:text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#DF3B51]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to TMS</span>
          </Link>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-slate-900/40"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Resource Hub Navigation"
            className="flex h-[100dvh] w-[min(18rem,85vw)] flex-col bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <span className="text-sm font-extrabold text-slate-900">
                Resource Hub Menu
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close Hub menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 flex-1 space-y-1 overflow-y-auto thin-scrollbar">
              {(
                [
                  { key: "home", label: "Hub Home" },
                  { key: "announcements", label: "Announcements" },
                  { key: "policies", label: "Policies" },
                  { key: "faq", label: "FAQ" },
                  { key: "blog", label: "Blog" },
                ] as const
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    onSelectNav(item.key);
                    setMobileMenuOpen(false);
                  }}
                  className={cn(
                    "block w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold",
                    activeNav === item.key
                      ? "bg-rose-50 text-[#E61E2A]"
                      : "text-slate-700 hover:bg-slate-100"
                  )}
                >
                  {item.label}
                </button>
              ))}
              <div className="my-2 border-t border-slate-100 pt-2">
                <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Resources Sections
                </p>
                {HUB_RESOURCE_SECTIONS.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      onJumpToAccordion(sub.id);
                      setMobileMenuOpen(false);
                    }}
                    className="block w-full rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-[#E61E2A]"
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}
