"use client";

import React, { useState } from "react";
import { CalendarPlus, Check, ClipboardCheck, Clock, XCircle } from "lucide-react";
import { BRAND_CONFIG } from "@/lib/brand";
import { LectureRequest, LectureSlot } from "@/types";
import {
  usePlatformData,
  useToasts,
} from "@/components/providers/PlatformProvider";
import { SlideDrawer } from "@/components/ui/SlideDrawer";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TimezoneValue } from "@/components/ui/TimezoneValue";
import { downloadIcsEvent } from "@/lib/utils";

interface LectureSlotsDrawerProps {
  lecture: LectureRequest | null;
  onClose: () => void;
  onOpenAttendance: (lecture: LectureRequest, slot: LectureSlot) => void;
}

export function LectureSlotsDrawer({
  lecture,
  onClose,
  onOpenAttendance,
}: LectureSlotsDrawerProps) {
  const { updateSlotStatus, proposeSlotReschedule } = usePlatformData();
  const { addToast } = useToasts();

  const [rescheduleSlotId, setRescheduleSlotId] = useState<string | null>(null);
  const [proposedDate, setProposedDate] = useState("2026-12-27");
  const [proposedTime, setProposedTime] = useState("18:30");
  const [rescheduleNote, setRescheduleNote] = useState("");

  if (!lecture) return null;

  return (
    <SlideDrawer
      open={Boolean(lecture)}
      onClose={() => {
        setRescheduleSlotId(null);
        onClose();
      }}
      maxWidthClass="max-w-xl"
      title={lecture.courseName}
      subtitle={`Student: ${lecture.studentName} (${lecture.studentId}) · ${lecture.subject}`}
      closeLabel="Close slots drawer"
      headerMeta={
        <>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700 tabular-nums">
            {lecture.id}
          </span>
          <StatusBadge label={lecture.status} />
        </>
      }
    >
      {lecture.slots.map((slot) => {
        const isRescheduling = rescheduleSlotId === slot.id;
        return (
          <div
            key={slot.id}
            className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 tabular-nums">
                  Session #{slot.sessionNumber} · {slot.durationMins} mins
                </span>
                <h3 className="mt-0.5 text-sm font-bold text-slate-900">{slot.topic}</h3>
                <div className="mt-1.5">
                  <TimezoneValue
                    dateISO={slot.date}
                    timeIST={slot.timeIST}
                    studentTimezone={lecture.studentTimezone}
                    className="text-xs"
                  />
                </div>
              </div>
              <StatusBadge label={slot.status} />
            </div>

            {slot.rescheduleNote && (
              <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs text-blue-900">
                <span className="font-bold">Reschedule proposed:</span>{" "}
                {slot.proposedDate} at {slot.proposedTimeIST} IST — {slot.rescheduleNote}
              </div>
            )}

            {slot.attendance && (
              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900">
                <span className="font-bold">Attendance: {slot.attendance}</span>
                {slot.sessionSummary && (
                  <p className="mt-0.5 text-emerald-800">{slot.sessionSummary}</p>
                )}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => updateSlotStatus(lecture.id, slot.id, "Accepted")}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
              >
                <Check className="h-3.5 w-3.5" />
                Accept
              </button>
              <button
                type="button"
                onClick={() => updateSlotStatus(lecture.id, slot.id, "Rejected")}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-[#F05232] transition-colors hover:bg-rose-100"
              >
                <XCircle className="h-3.5 w-3.5" />
                Reject
              </button>

              <button
                type="button"
                onClick={() => {
                  downloadIcsEvent({
                    uid: slot.id,
                    title: `${lecture.subject}: ${slot.topic} (${lecture.studentName})`,
                    description: `MentorArc Live Session · Course: ${lecture.courseName} · Student: ${lecture.studentName}`,
                    dateISO: slot.date,
                    startTime24: slot.timeIST,
                    durationMins: slot.durationMins,
                    timezone: BRAND_CONFIG.defaultTeacher.primaryTimezone,
                  });
                  addToast({
                    title: "Calendar event downloaded (.ics)",
                    description: `${slot.topic} ready for Google/Outlook/Apple Calendar.`,
                    variant: "success",
                  });
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <CalendarPlus className="h-3.5 w-3.5 text-[#0EA5E9]" />
                Add to Calendar (.ics)
              </button>

              <button
                type="button"
                onClick={() => {
                  if (isRescheduling) {
                    setRescheduleSlotId(null);
                  } else {
                    setRescheduleSlotId(slot.id);
                    setProposedDate(slot.date);
                    setProposedTime(slot.timeIST);
                    setRescheduleNote("");
                  }
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-[#0EA5E9]"
              >
                <Clock className="h-3.5 w-3.5" />
                Propose New Time
              </button>

              {slot.status === "Accepted" && (
                <button
                  type="button"
                  onClick={() => onOpenAttendance(lecture, slot)}
                  className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Mark Attendance
                </button>
              )}
            </div>

            {isRescheduling && (
              <div className="mt-3 space-y-2.5 rounded-xl border border-blue-200 bg-slate-50 p-3">
                <p className="text-xs font-bold text-slate-800">
                  Propose Alternate Session Time (IST baseline)
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="date"
                    value={proposedDate}
                    onChange={(e) => setProposedDate(e.target.value)}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-800"
                  />
                  <input
                    type="time"
                    value={proposedTime}
                    onChange={(e) => setProposedTime(e.target.value)}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-800"
                  />
                </div>
                <input
                  type="text"
                  value={rescheduleNote}
                  onChange={(e) => setRescheduleNote(e.target.value)}
                  placeholder="Reason or note for student/parent..."
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-800"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setRescheduleSlotId(null)}
                    className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      proposeSlotReschedule(
                        lecture.id,
                        slot.id,
                        proposedDate,
                        proposedTime,
                        rescheduleNote || "Teacher requested alternate window."
                      );
                      setRescheduleSlotId(null);
                    }}
                    className="rounded-lg bg-[#0EA5E9] px-3 py-1 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    Send Proposal
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </SlideDrawer>
  );
}
