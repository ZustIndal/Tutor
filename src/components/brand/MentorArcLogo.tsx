import React from "react";
import { BRAND_CONFIG } from "@/lib/brand";
import { cn } from "@/lib/utils";

interface MentorArcLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  showTagline?: boolean;
}

export function MentorArcLogo({
  size = "md",
  className,
  showTagline = false,
}: MentorArcLogoProps) {
  const iconSizes = {
    sm: "h-6 w-6 sm:h-7 sm:w-7",
    md: "h-6 w-6 min-[380px]:h-7 min-[380px]:w-7 sm:h-8 sm:w-8",
    lg: "h-9 w-9 sm:h-10 sm:w-10",
  }[size];

  const textSizes = {
    sm: "text-sm min-[380px]:text-base sm:text-lg",
    md: "text-sm min-[380px]:text-base sm:text-xl",
    lg: "text-xl sm:text-2xl",
  }[size];

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(iconSizes, "shrink-0")}
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="11"
          fill="#FFF1F2"
          stroke="#FECDD3"
          strokeWidth="1.5"
        />
        {/* Open book / upward teaching arc crest */}
        <path
          d="M9.5 26.5C13.2 23.2 16.8 22.8 20 25C23.2 22.8 26.8 23.2 30.5 26.5"
          stroke="#E61E2A"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11 19.5C14.5 14.2 25.5 14.2 29 19.5"
          stroke="#EE4D62"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="20" cy="11.5" r="2.4" fill="#E61E2A" />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            textSizes,
            "font-bold tracking-tight text-[#0F172A]"
          )}
        >
          {BRAND_CONFIG.brandName.slice(0, 6)}
          <span className="text-[#E61E2A]">{BRAND_CONFIG.brandName.slice(6)}</span>
        </span>
        {showTagline && (
          <span className="mt-1 text-[11px] font-medium tracking-wide text-slate-500">
            {BRAND_CONFIG.tagline}
          </span>
        )}
      </div>
    </div>
  );
}
