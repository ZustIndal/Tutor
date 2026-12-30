"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  KeyRound,
  Lock,
  Mic,
  PenTool,
  Radio,
  ShieldCheck,
  Users,
  Video,
} from "lucide-react";
import { ClassroomRoom } from "@/types";
import {
  usePlatformData,
  useToasts,
} from "@/components/providers/PlatformProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import { TimezoneValue } from "@/components/ui/TimezoneValue";
import { getClassroomSessionUrl } from "@/modules/classroom/classroom-signaling";
import { copyTextToClipboard, cn } from "@/lib/utils";

export function TutorConnectModule() {
  const { classrooms, currentAccount } = usePlatformData();
  const { addToast } = useToasts();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleRooms = React.useMemo(() => {
    if (currentAccount?.role !== "tutor") return classrooms;
    return classrooms.filter(
      (room) =>
        room.participants > 2 ||
        !room.tutorName ||
        room.tutorName.toLowerCase() === currentAccount.name.toLowerCase()
    );
  }, [classrooms, currentAccount]);

  const handleCopyInvite = async (room: ClassroomRoom) => {
    const passcode = room.passcode ?? "8841";
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const inviteUrl = `${origin}${getClassroomSessionUrl(
      room.roomCode,
      room.date,
      room.startTimeIST
    )}`;
    const ok = await copyTextToClipboard(`${inviteUrl} (PIN: ${passcode})`);
    if (ok) {
      setCopiedId(room.id);
      addToast({
        title: `Invite copied for ${room.studentName}`,
        description: `Link & 4-digit PIN (${passcode}) copied to clipboard.`,
        variant: "success",
        category: "credentials",
      });
      window.setTimeout(() => setCopiedId(null), 2200);
    } else {
      addToast({
        title: "Copy failed",
        description: `Share room ${room.roomCode} with PIN ${passcode} manually.`,
        variant: "warning",
        category: "credentials",
      });
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Encrypted Live Virtual Classroom Suite"
        eyebrowColorClass="text-[#0EA5E9]"
        title="Tutor Connect"
        subtitle="Launch role-verified live sessions with waiting-room admission, PIN verification, real-time synced whiteboard, and hardware AV checks."
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            <ShieldCheck className="h-4 w-4" />
            DTLS-SRTP &amp; Waiting Room Protected
          </span>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visibleRooms.map((room) => {
          const passcode = room.passcode ?? "8841";
          const isCopied = copiedId === room.id;

          return (
            <article
              key={room.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 tabular-nums">
                      {room.roomCode}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-bold text-[#0EA5E9]">
                      <KeyRound className="h-3 w-3" />
                      PIN {passcode}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold",
                      room.status === "Live Now"
                        ? "border border-rose-200 bg-rose-50 text-[#F05232]"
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
                    <Lock className="h-3.5 w-3.5 text-emerald-600" />
                    {room.waitingRoomEnabled !== false
                      ? "Waiting Room On"
                      : "Direct Entry"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <PenTool className="h-3.5 w-3.5 text-emerald-600" />
                    Whiteboard {room.whiteboardReady ? "Ready" : "Syncing"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Mic className="h-3.5 w-3.5 text-[#0EA5E9]" />
                    AV {room.avChecked ? "Verified" : "Check Pending"}
                  </span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    {room.participants} seats
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                <button
                  type="button"
                  onClick={() => void handleCopyInvite(room)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  {isCopied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-slate-500" />
                  )}
                  {isCopied ? "Invite Copied" : "Copy Student Invite"}
                </button>

                <Link
                  href={getClassroomSessionUrl(
                    room.roomCode,
                    room.date,
                    room.startTimeIST
                  )}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#4338CA]"
                >
                  <Video className="h-4 w-4" />
                  Launch Host Classroom
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
