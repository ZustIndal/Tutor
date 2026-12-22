import { AvailabilityState } from "@/types";

export const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const AVAILABILITY_HOURS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
] as const;

function buildInitialAvailabilityGrid(): Record<string, boolean> {
  const grid: Record<string, boolean> = {};
  const openHoursWeekday = ["09:00", "10:00", "16:00", "17:00", "18:00", "19:00", "20:00"];
  const openHoursWeekend = ["10:00", "11:00", "12:00", "17:00", "18:00"];

  for (const day of DAYS_OF_WEEK) {
    for (const hour of AVAILABILITY_HOURS) {
      const isWeekend = day === "Sat" || day === "Sun";
      grid[`${day}-${hour}`] = isWeekend
        ? openHoursWeekend.includes(hour)
        : openHoursWeekday.includes(hour);
    }
  }
  return grid;
}

export const INITIAL_AVAILABILITY: AvailabilityState = {
  grid: buildInitialAvailabilityGrid(),
  bufferMinutes: 10,
  maxDailyClasses: 6,
  blockedDates: [
    {
      id: "BLK-1",
      startDate: "2026-12-31",
      endDate: "2027-01-01",
      reason: "New Year Holiday Break",
    },
  ],
};
