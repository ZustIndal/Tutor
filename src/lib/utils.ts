import { TIMEZONE_OPTIONS, TimezoneCode } from "./brand";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function getTimezoneOption(code: TimezoneCode) {
  return TIMEZONE_OPTIONS.find((tz) => tz.code === code) ?? TIMEZONE_OPTIONS[0];
}

export interface ConvertedDateTime {
  dateISO: string;
  formattedDate: string;
  time24: string;
  formattedTime: string;
  dayShift: -1 | 0 | 1;
  shiftBadge: string;
  tzCode: TimezoneCode;
}

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatShortDate(dateISO: string): string {
  const parts = dateISO.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateISO;
  const [y, m, d] = parts;
  return `${MONTH_SHORT[(m - 1 + 12) % 12]} ${String(d).padStart(2, "0")}, ${y}`;
}

export function format24To12(time24: string): string {
  const [hhStr, mmStr] = time24.split(":");
  const hh = Number(hhStr);
  const mm = Number(mmStr ?? 0);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return time24;
  const period = hh >= 12 ? "PM" : "AM";
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${String(h12).padStart(2, "0")}:${String(mm).padStart(2, "0")} ${period}`;
}

export function convertTime(
  time24: string,
  fromTz: TimezoneCode,
  toTz: TimezoneCode,
  dateISO?: string
): ConvertedDateTime {
  const fromOpt = getTimezoneOption(fromTz);
  const toOpt = getTimezoneOption(toTz);
  const [hhStr, mmStr] = time24.split(":");
  const hh = Number(hhStr);
  const mm = Number(mmStr ?? 0);

  const baseTotal = hh * 60 + mm;
  const diff = toOpt.offsetMinutes - fromOpt.offsetMinutes;
  const rawTotal = baseTotal + diff;

  let dayShift: -1 | 0 | 1 = 0;
  let normalizedTotal = rawTotal;
  if (rawTotal < 0) {
    dayShift = -1;
    normalizedTotal = rawTotal + 1440;
  } else if (rawTotal >= 1440) {
    dayShift = 1;
    normalizedTotal = rawTotal - 1440;
  }

  const outH = Math.floor(normalizedTotal / 60);
  const outM = normalizedTotal % 60;
  const outTime24 = `${String(outH).padStart(2, "0")}:${String(outM).padStart(2, "0")}`;

  let finalDateISO = dateISO ?? "2026-12-21";
  if (dateISO && dayShift !== 0) {
    const [y, m, d] = dateISO.split("-").map(Number);
    const utcDate = new Date(Date.UTC(y, m - 1, d + dayShift));
    finalDateISO = utcDate.toISOString().slice(0, 10);
  }

  return {
    dateISO: finalDateISO,
    formattedDate: formatShortDate(finalDateISO),
    time24: outTime24,
    formattedTime: format24To12(outTime24),
    dayShift,
    shiftBadge: dayShift === 1 ? "+1d" : dayShift === -1 ? "-1d" : "",
    tzCode: toTz,
  };
}

export function downloadTextFile(
  filename: string,
  content: string,
  mimeType = "text/plain;charset=utf-8"
): void {
  if (typeof window === "undefined") return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportToCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>
): void {
  const escapeCell = (value: string | number | null | undefined): string => {
    const str = value === null || value === undefined ? "" : String(value);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => row.map(escapeCell).join(",")),
  ];

  downloadTextFile(filename, lines.join("\r\n"), "text/csv;charset=utf-8");
}

function formatIcsUtcStamp(utcDate: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${utcDate.getUTCFullYear()}` +
    `${pad(utcDate.getUTCMonth() + 1)}` +
    `${pad(utcDate.getUTCDate())}T` +
    `${pad(utcDate.getUTCHours())}` +
    `${pad(utcDate.getUTCMinutes())}` +
    `${pad(utcDate.getUTCSeconds())}Z`
  );
}

export function downloadIcsEvent(params: {
  uid: string;
  title: string;
  description: string;
  dateISO: string;
  startTime24: string;
  durationMins: number;
  timezone: TimezoneCode;
  location?: string;
}): void {
  const tzOpt = getTimezoneOption(params.timezone);
  const [y, m, d] = params.dateISO.split("-").map(Number);
  const [hh, mm] = params.startTime24.split(":").map(Number);
  const startUtcMs = Date.UTC(y, m - 1, d, hh, mm) - tzOpt.offsetMinutes * 60_000;
  const endUtcMs = startUtcMs + params.durationMins * 60_000;

  const startStr = formatIcsUtcStamp(new Date(startUtcMs));
  const endStr = formatIcsUtcStamp(new Date(endUtcMs));
  const nowStr = formatIcsUtcStamp(new Date());

  const escapeIcs = (text: string) =>
    text.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

  const icsLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MentorArc//Teaching Platform//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${params.uid}@mentorarc.io`,
    `DTSTAMP:${nowStr}`,
    `DTSTART:${startStr}`,
    `DTEND:${endStr}`,
    `SUMMARY:${escapeIcs(params.title)}`,
    `DESCRIPTION:${escapeIcs(params.description)}`,
    `LOCATION:${escapeIcs(params.location ?? "MentorArc Live Classroom")}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  const safeSlug = params.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  downloadTextFile(`${safeSlug || "mentorarc-session"}.ics`, icsLines.join("\r\n"), "text/calendar;charset=utf-8");
}

export const safeStorage = {
  get<T>(key: string, fallback: T): T {
    if (typeof window === "undefined") return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },
  set<T>(key: string, value: T): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota or private-mode exceptions gracefully.
    }
  },
  remove(key: string): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore safely.
    }
  },
};

export function yieldToMain(): Promise<void> {
  if (typeof window !== "undefined") {
    const win = window as unknown as {
      scheduler?: { yield?: () => Promise<void> };
    };
    if (win.scheduler && typeof win.scheduler.yield === "function") {
      return win.scheduler.yield();
    }
  }
  return new Promise((resolve) => setTimeout(resolve, 0));
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to textarea copy below.
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}
