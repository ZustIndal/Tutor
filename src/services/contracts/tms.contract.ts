import {
  AttendanceStatus,
  AvailabilityState,
  DemoRequest,
  HomeworkItem,
  LectureRequest,
  NotificationItem,
  PtmFeedbackDraft,
  PtmRecord,
  RegisteredAccount,
  ResourceItem,
  ResourceStatus,
  SlotStatus,
  StudentThread,
} from "@/types";
import { IAuthService } from "./auth.contract";

export interface ILecturesService {
  list(): Promise<LectureRequest[]>;
  updateSlotStatus(
    lectureId: string,
    slotId: string,
    status: SlotStatus
  ): Promise<LectureRequest>;
  proposeReschedule(
    lectureId: string,
    slotId: string,
    payload: { proposedDate: string; proposedTimeIST: string; note: string }
  ): Promise<LectureRequest>;
  markAttendance(
    lectureId: string,
    slotId: string,
    payload: { attendance: AttendanceStatus; summary: string }
  ): Promise<LectureRequest>;
}

export interface CreateResourcePayload
  extends Omit<ResourceItem, "id" | "requestedDate" | "status"> {
  status?: ResourceStatus;
}

export interface IResourcesService {
  list(): Promise<ResourceItem[]>;
  create(payload: CreateResourcePayload): Promise<ResourceItem>;
  remove(id: string): Promise<void>;
  advanceStatus(id: string): Promise<ResourceItem>;
}

export interface CreatePtmRequestPayload {
  studentName: string;
  studentId: string;
  parentName: string;
  grade: string;
  subject: string;
  meetingDate: string;
  meetingTimeIST: string;
  studentTimezone: PtmRecord["studentTimezone"];
  performanceNote: string;
}

export interface IPtmService {
  list(): Promise<PtmRecord[]>;
  requestPtm(payload: CreatePtmRequestPayload): Promise<PtmRecord>;
  submitFeedback(
    id: string,
    feedback: PtmFeedbackDraft,
    rating: number
  ): Promise<PtmRecord>;
}

export interface CreateDemoRequestPayload {
  studentName: string;
  parentName: string;
  grade: string;
  subject: string;
  topic: string;
  date: string;
  timeIST: string;
  studentTimezone: DemoRequest["studentTimezone"];
  learningGoals: string[];
  preferredPace: DemoRequest["preferredPace"];
  notes: string;
}

export interface IDemosService {
  list(): Promise<DemoRequest[]>;
  requestDemo(payload: CreateDemoRequestPayload): Promise<DemoRequest>;
  updateStatus(id: string, status: DemoRequest["status"]): Promise<DemoRequest>;
}

export type CreateHomeworkPayload = Omit<
  HomeworkItem,
  "id" | "assignedDate" | "status"
>;

export interface IHomeworkService {
  list(): Promise<HomeworkItem[]>;
  create(payload: CreateHomeworkPayload): Promise<HomeworkItem>;
  submitWork(id: string, submissionSummary: string): Promise<HomeworkItem>;
  grade(
    id: string,
    payload: { score: number; feedbackNote: string }
  ): Promise<HomeworkItem>;
}

export interface IAvailabilityService {
  get(): Promise<AvailabilityState>;
  save(state: AvailabilityState): Promise<AvailabilityState>;
}

export interface IMessagingService {
  listThreads(): Promise<StudentThread[]>;
  sendMessage(
    threadId: string,
    payload: { text: string; attachment?: string }
  ): Promise<StudentThread>;
  markThreadRead(threadId: string): Promise<void>;
}

export interface INotificationsService {
  list(): Promise<NotificationItem[]>;
  markRead(id: string): Promise<void>;
  markAllRead(): Promise<void>;
}

export interface IAdminService {
  listAccounts(): Promise<RegisteredAccount[]>;
  approveTutor(accountId: string): Promise<RegisteredAccount>;
  rejectTutor(accountId: string): Promise<RegisteredAccount>;
}

export interface IBackendServices {
  auth: IAuthService;
  lectures: ILecturesService;
  resources: IResourcesService;
  ptm: IPtmService;
  demos: IDemosService;
  homework: IHomeworkService;
  availability: IAvailabilityService;
  messaging: IMessagingService;
  notifications: INotificationsService;
  admin: IAdminService;
}
