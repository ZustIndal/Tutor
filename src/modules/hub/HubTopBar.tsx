"use client";

import React from "react";
import { LogOut, Mail, Phone } from "lucide-react";
import { BRAND_CONFIG } from "@/lib/brand";

interface HubTopBarProps {
  teacherName: string;
  onSignOut: () => void;
}

export function HubTopBar({ teacherName, onSignOut }: HubTopBarProps) {
  return (
    <div className="bg-slate-900 px-3 py-2 text-[11px] text-slate-200 sm:px-6 sm:text-xs lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <a
            href={`mailto:${BRAND_CONFIG.support.email}`}
            className="inline-flex items-center gap-1.5 hover:text-white"
          >
            <Mail className="h-3.5 w-3.5 text-[#EE4D62]" />
            {BRAND_CONFIG.support.email}
          </a>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Phone className="h-3.5 w-3.5 text-[#1A84E6]" />
            {BRAND_CONFIG.support.phone}
          </span>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="font-medium text-slate-300">
            Hi, <strong className="text-white">{teacherName}</strong>
          </span>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1 font-semibold text-rose-300 hover:text-rose-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
