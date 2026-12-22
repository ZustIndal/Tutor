"use client";

import React, { useState } from "react";
import { CheckCircle2, Mic, PenTool, Radio, Users, Video } from "lucide-react";
import { ClassroomRoom } from "@/types";
import { INITIAL_CLASSROOMS } from "@/data";
import { usePlatform } from "@/components/providers/PlatformProvider";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { PageHeader } from "@/components/ui/PageHeader";
import { TimezoneValue } from "@/components/ui/TimezoneValue";
import { cn } from "@/lib/utils";

export function TutorConnectModule() {
  const { addToast } = usePlatform();
  const [activeRoom, setActiveRoom] = useState<ClassroomRoom | null>(null);

  const handleJoinRoom = (room: ClassroomRoom) => {
    setActiveRoom(room);
    addToast({
      title: `Joined Classroom ${room.roomCode}`,
      description: `Connected to live whiteboard & audio with ${room.studentName}.`,
      variant: "success",
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Live Virtual Classroom Suite"
        eyebrowColorClass="text-[#1A84E6]"
        title="Tutor Connect"
        subtitle="Low-latency video classrooms with synchronized multi-color whiteboard and stylus support."
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {INITIAL_CLASSROOMS.map((room) => (
          <article
            key={room.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 tabular-nums">
                  {room.roomCode}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold",
                    room.status === "Live Now"
                      ? "border border-rose-200 bg-rose-50 text-[#E61E2A]"
                      : room.status === "Starting Soon"
                      ? "border border-amber-200 bg-amber-50 text-amber-800"
                      : "bg-slate-100 text-slate-600"
                  )}
                >
                  {room.status === "Live Now" && (
                    <Radio className="h-3 w-3 animate-pulse" />
                  )}
                  {room.status}
                </span>
              </div>

              <h2 className="mt-3 text-base font-extrabold text-slate-900">
                {room.studentName} · {room.subject}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">{room.topic}</p>

              <div className="mt-3 rounded-xl bg-slate-50 p-3">
                <TimezoneValue
                  dateISO={room.date}
                  timeIST={room.startTimeIST}
                  studentTimezone={room.studentTimezone}
                  className="text-xs"
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <PenTool className="h-3.5 w-3.5 text-emerald-600" />
                  Whiteboard {room.whiteboardReady ? "Ready" : "Syncing"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mic className="h-3.5 w-3.5 text-[#1A84E6]" />
                  AV {room.avChecked ? "Verified" : "Check Pending"}
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Users className="h-3.5 w-3.5 text-slate-400" />
                  {room.participants} seats
                </span>
              </div>
            </div>

            <div className="mt-5 flex justify-end border-t border-slate-100 pt-3.5">
              <button
                type="button"
                onClick={() => handleJoinRoom(room)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#EE4D62] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#DF3B51]"
              >
                <Video className="h-4 w-4" />
                Join Classroom
              </button>
            </div>
          </article>
        ))}
      </div>

      <ModalDialog
        open={Boolean(activeRoom)}
        onClose={() => setActiveRoom(null)}
        title={
          activeRoom ? `${activeRoom.subject} with ${activeRoom.studentName}` : ""
        }
        subtitle={activeRoom?.topic}
        closeLabel="Leave classroom preview"
        badge={
          activeRoom && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Connected · {activeRoom.roomCode}
            </span>
          )
        }
      >
        <div className="rounded-2xl border border-slate-200 bg-slate-900 p-6 text-center text-white">
          <Video className="mx-auto h-10 w-10 text-[#EE4D62]" />
          <p className="mt-3 text-sm font-bold">
            Classroom Bridge &amp; Shared Whiteboard Active
          </p>
          <p className="mt-1 text-xs text-slate-300">
            Low-latency WebRTC stream initialized · Stylus layer synced
          </p>
        </div>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => setActiveRoom(null)}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            Return to Rooms
          </button>
        </div>
      </ModalDialog>
    </div>
  );
}
