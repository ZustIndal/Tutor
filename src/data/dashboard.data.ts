import { TimezoneCode } from "@/lib/brand";

export const DASHBOARD_SEED = {
  nextClass: {
    studentName: "Aarav Sharma",
    studentId: "STU-8841",
    courseName: "AP Calculus BC Mastery",
    topic: "Polar Curves, Intersection Bounds & Arc Length",
    roomCode: "ARC-8841-LIVE",
    startsInMinutes: 18,
    timeIST: "19:30",
    studentTimezone: "EST" as TimezoneCode,
    prepChecklist: [
      { id: "pc-1", label: "Review Aarav's submitted Polar Curves Q8 sketch", done: true },
      { id: "pc-2", label: "Load Desmos interactive polar graphing overlay", done: false },
      { id: "pc-3", label: "Test low-latency stylus & studio microphone", done: true },
    ],
  },
  earnings: {
    monthlyTotal: 3840,
    currency: "USD",
    billableHoursCompleted: 64,
    billableHoursTarget: 80,
    nextPayoutDate: "2026-12-31",
    sixMonthHistory: [
      { month: "Jul", amount: 2950 },
      { month: "Aug", amount: 3180 },
      { month: "Sep", amount: 3420 },
      { month: "Oct", amount: 3310 },
      { month: "Nov", amount: 3690 },
      { month: "Dec", amount: 3840 },
    ],
  },
  weeklyClassLoad: [
    { day: "Mon", classes: 5 },
    { day: "Tue", classes: 4 },
    { day: "Wed", classes: 6 },
    { day: "Thu", classes: 5 },
    { day: "Fri", classes: 4 },
    { day: "Sat", classes: 3 },
    { day: "Sun", classes: 2 },
  ],
};
