import { TimezoneCode } from "@/lib/brand";

export type LectureStatus = "Open" | "Accepted" | "Rejected";
export type SlotStatus = "Open" | "Accepted" | "Rejected" | "Rescheduled";
export type AttendanceStatus = "Present" | "Late" | "Absent";

export interface LectureSlot {
  id: string;
  sessionNumber: number;
  date: string; // YYYY-MM-DD in IST baseline
  timeIST: string; // HH:MM in IST baseline
  durationMins: number;
  topic: string;
  status: SlotStatus;
  proposedDate?: string;
  proposedTimeIST?: string;
  rescheduleNote?: string;
  attendance?: AttendanceStatus;
  sessionSummary?: string;
}

export interface LectureRequest {
  id: string;
  studentName: string;
  studentId: string;
  studentGrade: string;
  studentTimezone: TimezoneCode;
  courseName: string;
  subject: string;
  respondedBy: string;
  startDate: string;
  endDate: string;
  preferredTimings: {
    days: string[];
    timeIST: string;
    occurrence: string;
  };
  failedClassesCount: number;
  totalClasses: number;
  requestType: "1-on-1 Live" | "Crash Course" | "Exam Prep" | "Batch";
  status: LectureStatus;
  month: string;
  slots: LectureSlot[];
}

export type ResourceStatus = "Requested" | "In Review" | "Ready";

export interface ResourceItem {
  id: string;
  courseName: string;
  title: string;
  type:
    | "Worksheet"
    | "Slide Deck"
    | "Video Guide"
    | "Lab Sheet"
    | "Practice Test"
    | "AI Lesson Blueprint";
  source: "MentorArc Library" | "Custom Upload" | "Virtual AI Tutor" | "Curriculum Board";
  subject: string;
  chapter: string;
  grade: string;
  requestedDate: string;
  status: ResourceStatus;
  attachmentName?: string;
  contentPreview: string;
}

export interface PtmFeedbackDraft {
  strengths: string;
  focusAreas: string;
  actionItems: string;
}

export interface PtmRecord {
  id: string;
  studentName: string;
  studentId: string;
  parentName: string;
  grade: string;
  subject: string;
  counsellor: string;
  requestedBy: "Counsellor" | "Parent";
  requestDate: string;
  meetingDate: string;
  meetingTimeIST: string;
  studentTimezone: TimezoneCode;
  requestStatus: "Approved" | "Pending" | "Rescheduled";
  meetingStatus: "Scheduled" | "Completed" | "Missed";
  feedbackStatus: "Submitted" | "Pending";
  rating: number | null;
  performanceNote: string;
  feedback?: PtmFeedbackDraft;
}

export interface DemoRequest {
  id: string;
  studentName: string;
  parentName: string;
  grade: string;
  subject: string;
  topic: string;
  date: string;
  timeIST: string;
  studentTimezone: TimezoneCode;
  learningGoals: string[];
  preferredPace: "Accelerated" | "Steady" | "Foundational";
  status: "Open" | "Accepted" | "Declined";
  notes: string;
}

export type HomeworkStatus = "Assigned" | "Submitted" | "Graded" | "Overdue";

export interface HomeworkItem {
  id: string;
  studentName: string;
  studentId: string;
  courseName: string;
  subject: string;
  title: string;
  dueDate: string;
  assignedDate: string;
  attachmentLabel: string;
  instructions: string;
  status: HomeworkStatus;
  score?: number;
  feedbackNote?: string;
  submissionSummary?: string;
}

export interface BlockedDateRange {
  id: string;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface AvailabilityState {
  grid: Record<string, boolean>; // key: `${Day}-${Hour}`
  bufferMinutes: 0 | 10 | 15;
  maxDailyClasses: number;
  blockedDates: BlockedDateRange[];
}

export interface ClassroomRoom {
  id: string;
  roomCode: string;
  studentId?: string;
  studentName: string;
  tutorName?: string;
  subject: string;
  topic: string;
  date: string;
  startTimeIST: string;
  studentTimezone: TimezoneCode;
  status: "Live Now" | "Starting Soon" | "Scheduled";
  whiteboardReady: boolean;
  avChecked: boolean;
  participants: number;
  passcode?: string;
  waitingRoomEnabled?: boolean;
  encryptionLabel?: string;
}

export interface AiToolPreset {
  id: string;
  title: string;
  subtitle: string;
  mode: "Blueprint" | "Quiz" | "Explainer" | "PTM Report" | "Rubric" | "Worksheet";
  badge: string;
  promptTemplate: string;
}
