import { PtmRecord } from "@/types";
import { getClassroomSessionUrl } from "@/modules/classroom/classroom-signaling";

export type PtmStageKey = "requested" | "confirmed" | "completed";

export interface PtmStageInfo {
  key: PtmStageKey;
  step: 1 | 2 | 3;
  label: "Requested" | "Confirmed" | "Completed";
  shortHint: string;
  badgeClass: string;
}

/**
 * Generates the dedicated Virtual PTM classroom URL using the existing
 * date + time slot based room engine (/classroom).
 */
export function getPtmMeetingUrl(ptm: PtmRecord): string {
  return getClassroomSessionUrl(
    `${ptm.id}-LIVE`,
    ptm.meetingDate,
    ptm.meetingTimeIST
  );
}

/**
 * Single source of truth for the simplified 3-step PTM workflow:
 * 1. Requested -> 2. Confirmed -> 3. Completed
 */
export function getPtmStage(ptm: PtmRecord): PtmStageInfo {
  if (ptm.feedbackStatus === "Submitted" || ptm.meetingStatus === "Completed") {
    return {
      key: "completed",
      step: 3,
      label: "Completed",
      shortHint: "Feedback report ready",
      badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    };
  }

  if (ptm.requestStatus === "Approved") {
    return {
      key: "confirmed",
      step: 2,
      label: "Confirmed",
      shortHint: "Confirmed by counsellor · Room ready",
      badgeClass: "border-sky-200 bg-sky-50 text-[#0284C7]",
    };
  }

  return {
    key: "requested",
    step: 1,
    label: "Requested",
    shortHint: "Waiting for counsellor confirmation",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  };
}
