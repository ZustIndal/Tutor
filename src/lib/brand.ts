export type TimezoneCode = "IST" | "EST" | "PST" | "GMT" | "AEST";

export interface TimezoneOption {
  code: TimezoneCode;
  label: string;
  shortLabel: string;
  offsetMinutes: number;
}

export const TIMEZONE_OPTIONS: TimezoneOption[] = [
  { code: "IST", label: "IST (UTC+5:30)", shortLabel: "IST", offsetMinutes: 330 },
  { code: "EST", label: "EST (UTC-5:00)", shortLabel: "EST", offsetMinutes: -300 },
  { code: "PST", label: "PST (UTC-8:00)", shortLabel: "PST", offsetMinutes: -480 },
  { code: "GMT", label: "GMT (UTC+0:00)", shortLabel: "GMT", offsetMinutes: 0 },
  { code: "AEST", label: "AEST (UTC+10:00)", shortLabel: "AEST", offsetMinutes: 600 },
];

export const BRAND_CONFIG = {
  brandName: "MentorArc",
  domain: "mentorarc.io",
  tagline: "Teach globally. Manage effortlessly.",
  support: {
    email: "support@mentorarc.io",
    phone: "+1 (800) 555-0194",
    whatsapp: "+1 (470) 555-0182",
    parentHelpdesk: "+1 (800) 555-0199",
  },
  copyright: "© 2026 MentorArc Inc. All rights reserved.",
  lastUpdated: "Dec 21, 2026",
  defaultTeacher: {
    name: "Dr. Ananya Rao",
    shortHandle: "@ananya.rao",
    initials: "AR",
    role: "Senior Educator",
    primaryTimezone: "IST" as TimezoneCode,
    primaryTimezoneLabel: "IST (UTC+5:30)",
    email: "ananya.rao@mentorarc.io",
    demoPassword: "MentorArc@2026",
    subjects: ["Mathematics", "AP Calculus", "Physics"],
  },
  colors: {
    primary: "#4F46E5",
    primaryHover: "#4338CA",
    accent: "#FF6B4A",
    crimson: "#F05232",
    teal: "#0EA5E9",
    footerDark: "#141226",
    authCanvas: "#F1F0FA",
    workspaceCanvas: "#F7F7FC",
    cardSurface: "#FFFFFF",
    charcoal: "#141226",
  },
} as const;
