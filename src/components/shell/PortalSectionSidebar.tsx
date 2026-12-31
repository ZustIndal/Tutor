"use client";

import React, { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SidebarSectionItem<T extends string = string> {
  id: T;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeTone?: "amber" | "rose" | "neutral";
}

export interface SidebarSectionGroup<T extends string = string> {
  title: string;
  items: SidebarSectionItem<T>[];
}

interface PortalSectionSidebarProps<T extends string> {
  menuTitle: string;
  ariaLabel: string;
  topItem?: SidebarSectionItem<T>;
  groups: SidebarSectionGroup<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function PortalSectionSidebar<T extends string>({
  menuTitle,
  ariaLabel,
  topItem,
  groups,
  activeId,
  onSelect,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: PortalSectionSidebarProps<T>) {
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, onCloseMobile]);

  const itemClass = (active: boolean) =>
    cn(
      "group flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition-all",
      active
        ? "border border-indigo-100 bg-indigo-50 font-semibold text-[#4338CA] shadow-2xs"
        : "border border-transparent text-slate-600 hover:bg-indigo-50/50 hover:text-[#141226]"
    );

  const renderBadge = (item: SidebarSectionItem<T>, active: boolean) => {
    if (typeof item.badge !== "number" || item.badge <= 0) return null;
    return (
      <span
        className={cn(
          "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums",
          item.badgeTone === "amber"
            ? "bg-amber-400 text-slate-950"
            : item.badgeTone === "rose"
              ? "bg-[#F05232] text-white"
              : active
                ? "bg-indigo-100 text-[#4338CA]"
                : "bg-slate-100 text-slate-600"
        )}
      >
        {item.badge}
      </span>
    );
  };

  const renderNav = (isCollapsed: boolean, isMobile = false) => (
    <div className="flex h-full flex-col justify-between py-4">
      <nav
        aria-label={ariaLabel}
        className="space-y-4 overflow-y-auto px-3 thin-scrollbar"
      >
        {topItem && (() => {
          const TopIcon = topItem.icon;
          const active = activeId === topItem.id;
          return (
            <button
              type="button"
              onClick={() => {
                onSelect(topItem.id);
                if (isMobile) onCloseMobile();
              }}
              title={isCollapsed ? topItem.label : undefined}
              className={itemClass(active)}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <TopIcon className="h-[18px] w-[18px] shrink-0" />
                {!isCollapsed && (
                  <span className="truncate">{topItem.label}</span>
                )}
              </span>
              {!isCollapsed && renderBadge(topItem, active)}
            </button>
          );
        })()}

        {groups.map((group) => (
          <div key={group.title} className="space-y-1">
            {!isCollapsed && (
              <p className="px-3 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                {group.title}
              </p>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = activeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect(item.id);
                    if (isMobile) onCloseMobile();
                  }}
                  title={isCollapsed ? item.label : undefined}
                  className={itemClass(active)}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    {!isCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </span>
                  {!isCollapsed && renderBadge(item, active)}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {!isMobile && (
        <div className="border-t border-slate-100 px-3 pt-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" />
                <span>Collapse Menu</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          "hidden shrink-0 lg:sticky lg:top-20 lg:block lg:h-[calc(100dvh-6.5rem)]",
          "overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-[width] duration-200",
          collapsed ? "lg:w-[70px]" : "lg:w-[248px]"
        )}
      >
        {renderNav(collapsed, false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={onCloseMobile}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-[1px]"
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
              <span className="text-sm font-extrabold text-[#141226]">
                {menuTitle}
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="min-h-0 flex-1">{renderNav(false, true)}</div>
          </aside>
        </div>
      )}
    </>
  );
}
