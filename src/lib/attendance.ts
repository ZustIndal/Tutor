"use client";

import { LectureRequest, RegisteredAccount } from "@/types";
import { DailySessionResource } from "@/modules/classroom/session-archive";

export type AttendancePortalRole = "parent" | "student" | "tutor" | "admin";
export type AttendanceValue = "Present" | "Absent" | "Late";

export interface UnifiedAttendanceRecord {
  id: string;
  studentName: string;
  studentId?: string;
  date: string;
  timeIST: string;
  subject: string;
  title: string;
  tutorName: string;
  status: AttendanceValue;
  source: "Live Classroom" | "Lecture Log";
  note: string;
}

export interface AttendanceSummaryStats {
  total: number;
  present: number;
  late: number;
  absent: number;
  ratePercent: number | null;
}

/**
 * Merges Manual Lecture attendance + Live Classroom auto-logged attendance,
 * deduplicates identical (student, date, time) slots, and scopes strictly by portal role.
 */
export function buildUnifiedAttendanceRecords(options: {
  role: AttendancePortalRole;
  lectures: LectureRequest[];
  liveArchives: DailySessionResource[];
  accounts?: RegisteredAccount[];
  studentName?: string; // Required for parent (childName) & student (own name)
  tutorName?: string; // Optional for tutor scoping
  tutorId?: string;
}): UnifiedAttendanceRecord[] {
  const {
    role,
    lectures,
    liveArchives,
    accounts = [],
    studentName,
    tutorName,
    tutorId,
  } = options;

  const manual: UnifiedAttendanceRecord[] = lectures.flatMap((lec) =>
    lec.slots
      .filter((s) => Boolean(s.attendance))
      .map((slot) => ({
        id: `LEC-${slot.id}`,
        studentName: lec.studentName,
        studentId: lec.studentId,
        date: slot.date,
        timeIST: slot.timeIST,
        subject: lec.subject,
        title: lec.courseName,
        tutorName: lec.respondedBy,
        status: (slot.attendance ?? "Present") as AttendanceValue,
        source: "Lecture Log" as const,
        note: slot.sessionSummary ?? slot.topic ?? "",
      }))
  );

  const live: UnifiedAttendanceRecord[] = liveArchives
    .filter((rec) => !rec.roomCode.toUpperCase().startsWith("PTM-"))
    .filter((rec) => !rec.roomCode.toUpperCase().startsWith("CNS-"))
    .map((rec) => ({
      id: `LIVE-${rec.id}`,
      studentName: rec.studentName,
      studentId: rec.studentId,
      date: rec.sessionDate,
      timeIST: rec.sessionTimeIST,
      subject: rec.subject,
      title: rec.topic,
      tutorName: rec.tutorName,
      status: (rec.studentAttendance ?? "Present") as AttendanceValue,
      source: "Live Classroom" as const,
      note: `${rec.pageCount} whiteboard page${
        rec.pageCount === 1 ? "" : "s"
      } · ${rec.strokeCount} strokes`,
    }));

  // Deduplicate identical (student, date, time) — prefer manual log when present (has tutor notes)
  const deduped = new Map<string, UnifiedAttendanceRecord>();
  for (const rec of [...live, ...manual]) {
    const key = `${rec.studentName.trim().toLowerCase()}|${rec.date}|${rec.timeIST}`;
    const existing = deduped.get(key);
    if (!existing) {
      deduped.set(key, rec);
    } else if (existing.source === "Live Classroom" && rec.source === "Lecture Log") {
      deduped.set(key, {
        ...rec,
        note: rec.note ? `${rec.note} (${existing.note})` : existing.note,
      });
    }
  }

  let list = Array.from(deduped.values());

  // Role-based strict scoping
  if ((role === "parent" || role === "student") && studentName) {
    const target = studentName.trim().toLowerCase();
    list = list.filter((r) => r.studentName.trim().toLowerCase() === target);
  } else if (role === "tutor") {
    const assignedNames = new Set(
      accounts
        .filter(
          (a) =>
            a.role === "student" &&
            ((tutorId && a.assignedTutorId === tutorId) ||
              (tutorName &&
                a.assignedTutorName?.trim().toLowerCase() ===
                  tutorName.trim().toLowerCase()))
        )
        .map((a) => a.name.trim().toLowerCase())
    );
    const targetTutor = tutorName?.trim().toLowerCase();
    list = list.filter(
      (r) =>
        assignedNames.has(r.studentName.trim().toLowerCase()) ||
        (targetTutor ? r.tutorName.trim().toLowerCase() === targetTutor : true)
    );
  }

  return list.sort((a, b) =>
    `${b.date} ${b.timeIST}`.localeCompare(`${a.date} ${a.timeIST}`)
  );
}

export function computeAttendanceSummary(
  records: UnifiedAttendanceRecord[]
): AttendanceSummaryStats {
  const present = records.filter((r) => r.status === "Present").length;
  const late = records.filter((r) => r.status === "Late").length;
  const absent = records.filter((r) => r.status === "Absent").length;
  const total = records.length;
  const ratePercent =
    total > 0 ? Math.round(((present + late) / total) * 100) : null;
  return { total, present, late, absent, ratePercent };
}
