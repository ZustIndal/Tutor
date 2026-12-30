import { BRAND_CONFIG } from "@/lib/brand";
import {
  INITIAL_ACCOUNTS,
  INITIAL_AVAILABILITY,
  INITIAL_DEMOS,
  INITIAL_HOMEWORK,
  INITIAL_LECTURES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PTMS,
  INITIAL_RESOURCES,
  INITIAL_THREADS,
} from "@/data";
import {
  AvailabilityState,
  DemoRequest,
  HomeworkItem,
  LectureRequest,
  NotificationItem,
  PtmRecord,
  RegisteredAccount,
  ResourceItem,
  ResourceStatus,
  StudentThread,
} from "@/types";
import { DEFAULT_TEACHER_PROFILE } from "@/services/contracts/auth.contract";
import { IBackendServices } from "@/services/contracts/tms.contract";

const store: {
  accounts: RegisteredAccount[];
  lectures: LectureRequest[];
  resources: ResourceItem[];
  ptms: PtmRecord[];
  demos: DemoRequest[];
  homework: HomeworkItem[];
  availability: AvailabilityState;
  threads: StudentThread[];
  notifications: NotificationItem[];
} = {
  accounts: INITIAL_ACCOUNTS,
  lectures: INITIAL_LECTURES,
  resources: INITIAL_RESOURCES,
  ptms: INITIAL_PTMS,
  demos: INITIAL_DEMOS,
  homework: INITIAL_HOMEWORK,
  availability: INITIAL_AVAILABILITY,
  threads: INITIAL_THREADS,
  notifications: INITIAL_NOTIFICATIONS,
};

export function resetMockStore() {
  store.accounts = INITIAL_ACCOUNTS;
  store.lectures = INITIAL_LECTURES;
  store.resources = INITIAL_RESOURCES;
  store.ptms = INITIAL_PTMS;
  store.demos = INITIAL_DEMOS;
  store.homework = INITIAL_HOMEWORK;
  store.availability = INITIAL_AVAILABILITY;
  store.threads = INITIAL_THREADS;
  store.notifications = INITIAL_NOTIFICATIONS;
}

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const mockServices: IBackendServices = {
  auth: {
    async login(credentials) {
      const matched = store.accounts.find(
        (acc) => acc.email.toLowerCase() === credentials.email.trim().toLowerCase()
      );
      return {
        token: "mock-session-token",
        teacher: DEFAULT_TEACHER_PROFILE,
        account: matched ?? store.accounts[0],
      };
    },
    async loginDemo(role = "tutor") {
      const matched =
        store.accounts.find((acc) => acc.role === role && acc.status === "active") ??
        store.accounts[0];
      return {
        token: `mock-demo-${role}-token`,
        teacher: DEFAULT_TEACHER_PROFILE,
        account: matched,
      };
    },
    async register(payload) {
      const requiresApproval = payload.role === "tutor";
      const created: RegisteredAccount = {
        id: `USR-${Math.floor(500 + Math.random() * 499)}`,
        name: payload.name.trim(),
        initials: makeInitials(payload.name),
        email: payload.email.trim(),
        role: payload.role,
        status: requiresApproval ? "pending_approval" : "active",
        timezone: payload.timezone,
        subjects: payload.subjects,
        grade: payload.grade,
        parentEmail: payload.parentEmail,
        linkedStudentName: payload.linkedStudentName,
        bio: payload.bio,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      store.accounts = [created, ...store.accounts];
      return {
        account: created,
        token: requiresApproval ? undefined : `mock-session-${created.id}`,
        requiresApproval,
      };
    },
    async logout() {},
    async requestPasswordReset() {
      return { dispatched: true };
    },
    getDefaultTeacher: () => DEFAULT_TEACHER_PROFILE,
  },

  lectures: {
    async list() {
      return store.lectures;
    },
    async updateSlotStatus(lectureId, slotId, status) {
      let updated: LectureRequest | undefined;
      store.lectures = store.lectures.map((lec) => {
        if (lec.id !== lectureId) return lec;
        const updatedSlots = lec.slots.map((s) =>
          s.id === slotId ? { ...s, status } : s
        );
        const allAccepted = updatedSlots.every((s) => s.status === "Accepted");
        const allRejected = updatedSlots.every((s) => s.status === "Rejected");
        const nextStatus: LectureRequest["status"] = allAccepted
          ? "Accepted"
          : allRejected
          ? "Rejected"
          : updatedSlots.some((s) => s.status === "Accepted")
          ? "Accepted"
          : "Open";
        updated = {
          ...lec,
          slots: updatedSlots,
          respondedBy: BRAND_CONFIG.defaultTeacher.name,
          status: nextStatus,
        };
        return updated;
      });
      if (!updated) throw new Error(`Lecture ${lectureId} not found`);
      return updated;
    },
    async proposeReschedule(lectureId, slotId, payload) {
      let updated: LectureRequest | undefined;
      store.lectures = store.lectures.map((lec) => {
        if (lec.id !== lectureId) return lec;
        updated = {
          ...lec,
          respondedBy: BRAND_CONFIG.defaultTeacher.name,
          slots: lec.slots.map((s) =>
            s.id === slotId
              ? {
                  ...s,
                  status: "Rescheduled",
                  proposedDate: payload.proposedDate,
                  proposedTimeIST: payload.proposedTimeIST,
                  rescheduleNote: payload.note,
                }
              : s
          ),
        };
        return updated;
      });
      if (!updated) throw new Error(`Lecture ${lectureId} not found`);
      return updated;
    },
    async markAttendance(lectureId, slotId, payload) {
      let updated: LectureRequest | undefined;
      store.lectures = store.lectures.map((lec) => {
        if (lec.id !== lectureId) return lec;
        updated = {
          ...lec,
          slots: lec.slots.map((s) =>
            s.id === slotId
              ? {
                  ...s,
                  attendance: payload.attendance,
                  sessionSummary: payload.summary,
                }
              : s
          ),
        };
        return updated;
      });
      if (!updated) throw new Error(`Lecture ${lectureId} not found`);
      return updated;
    },
  },

  resources: {
    async list() {
      return store.resources;
    },
    async create(payload) {
      const created: ResourceItem = {
        ...payload,
        id: `RES-${Math.floor(200 + Math.random() * 799)}`,
        requestedDate: new Date().toISOString().slice(0, 10),
        status: payload.status ?? "Requested",
      };
      store.resources = [created, ...store.resources];
      return created;
    },
    async remove(id) {
      store.resources = store.resources.filter((r) => r.id !== id);
    },
    async advanceStatus(id) {
      const order: ResourceStatus[] = ["Requested", "In Review", "Ready"];
      let updated: ResourceItem | undefined;
      store.resources = store.resources.map((r) => {
        if (r.id !== id) return r;
        const idx = order.indexOf(r.status);
        updated = { ...r, status: order[(idx + 1) % order.length] };
        return updated;
      });
      if (!updated) throw new Error(`Resource ${id} not found`);
      return updated;
    },
  },

  ptm: {
    async list() {
      return store.ptms;
    },
    async requestPtm(payload) {
      const created: PtmRecord = {
        id: `PTM-${Math.floor(600 + Math.random() * 399)}`,
        studentName: payload.studentName,
        studentId: payload.studentId,
        parentName: payload.parentName,
        grade: payload.grade,
        subject: payload.subject,
        counsellor: "Neha Kulkarni",
        requestedBy: "Parent",
        requestDate: new Date().toISOString().slice(0, 10),
        meetingDate: payload.meetingDate,
        meetingTimeIST: payload.meetingTimeIST,
        studentTimezone: payload.studentTimezone,
        requestStatus: "Pending",
        meetingStatus: "Scheduled",
        feedbackStatus: "Pending",
        rating: null,
        performanceNote: payload.performanceNote,
      };
      store.ptms = [created, ...store.ptms];
      return created;
    },
    async submitFeedback(id, feedback, rating) {
      let updated: PtmRecord | undefined;
      store.ptms = store.ptms.map((row) => {
        if (row.id !== id) return row;
        updated = {
          ...row,
          feedback,
          feedbackStatus: "Submitted",
          meetingStatus: "Completed",
          rating,
        };
        return updated;
      });
      if (!updated) throw new Error(`PTM ${id} not found`);
      return updated;
    },
  },

  demos: {
    async list() {
      return store.demos;
    },
    async requestDemo(payload) {
      const created: DemoRequest = {
        ...payload,
        id: `DM-${Math.floor(400 + Math.random() * 599)}`,
        status: "Open",
      };
      store.demos = [created, ...store.demos];
      return created;
    },
    async updateStatus(id, status) {
      let updated: DemoRequest | undefined;
      store.demos = store.demos.map((d) => {
        if (d.id !== id) return d;
        updated = { ...d, status };
        return updated;
      });
      if (!updated) throw new Error(`Demo ${id} not found`);
      return updated;
    },
  },

  homework: {
    async list() {
      return store.homework;
    },
    async create(payload) {
      const created: HomeworkItem = {
        ...payload,
        id: `HW-${Math.floor(800 + Math.random() * 199)}`,
        assignedDate: new Date().toISOString().slice(0, 10),
        status: "Assigned",
      };
      store.homework = [created, ...store.homework];
      return created;
    },
    async submitWork(id, submissionSummary) {
      let updated: HomeworkItem | undefined;
      store.homework = store.homework.map((hw) => {
        if (hw.id !== id) return hw;
        updated = {
          ...hw,
          status: "Submitted",
          submissionSummary,
        };
        return updated;
      });
      if (!updated) throw new Error(`Homework ${id} not found`);
      return updated;
    },
    async grade(id, payload) {
      let updated: HomeworkItem | undefined;
      store.homework = store.homework.map((hw) => {
        if (hw.id !== id) return hw;
        updated = {
          ...hw,
          status: "Graded",
          score: payload.score,
          feedbackNote: payload.feedbackNote,
        };
        return updated;
      });
      if (!updated) throw new Error(`Homework ${id} not found`);
      return updated;
    },
  },

  availability: {
    async get() {
      return store.availability;
    },
    async save(state) {
      store.availability = state;
      return state;
    },
  },

  messaging: {
    async listThreads() {
      return store.threads;
    },
    async sendMessage(threadId, payload) {
      const now = new Date();
      const timeIST = `${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes()
      ).padStart(2, "0")}`;
      let updated: StudentThread | undefined;
      store.threads = store.threads.map((t) => {
        if (t.id !== threadId) return t;
        updated = {
          ...t,
          unreadCount: 0,
          messages: [
            ...t.messages,
            {
              id: `M-${Date.now()}`,
              sender: "teacher",
              text: payload.text,
              timeIST,
              attachment: payload.attachment,
            },
          ],
        };
        return updated;
      });
      if (!updated) throw new Error(`Thread ${threadId} not found`);
      return updated;
    },
    async markThreadRead(threadId) {
      store.threads = store.threads.map((t) =>
        t.id === threadId ? { ...t, unreadCount: 0 } : t
      );
    },
  },

  notifications: {
    async list() {
      return store.notifications;
    },
    async markRead(id) {
      store.notifications = store.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      );
    },
    async markAllRead() {
      store.notifications = store.notifications.map((n) => ({
        ...n,
        read: true,
      }));
    },
  },

  admin: {
    async listAccounts() {
      return store.accounts;
    },
    async approveTutor(accountId) {
      let updated: RegisteredAccount | undefined;
      store.accounts = store.accounts.map((acc) => {
        if (acc.id !== accountId) return acc;
        updated = { ...acc, status: "active" };
        return updated;
      });
      if (!updated) throw new Error(`Account ${accountId} not found`);
      return updated;
    },
    async rejectTutor(accountId) {
      let updated: RegisteredAccount | undefined;
      store.accounts = store.accounts.map((acc) => {
        if (acc.id !== accountId) return acc;
        updated = { ...acc, status: "rejected" };
        return updated;
      });
      if (!updated) throw new Error(`Account ${accountId} not found`);
      return updated;
    },
  },
};
