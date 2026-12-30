import {
  AvailabilityState,
  DemoRequest,
  HomeworkItem,
  LectureRequest,
  NotificationItem,
  PtmRecord,
  RegisteredAccount,
  ResourceItem,
  StudentThread,
} from "@/types";
import { DEFAULT_TEACHER_PROFILE } from "@/services/contracts/auth.contract";
import { IBackendServices } from "@/services/contracts/tms.contract";
import { apiClient } from "@/services/http/api-client";

export const httpServices: IBackendServices = {
  auth: {
    login: (credentials) => apiClient.post("/auth/login", credentials),
    loginDemo: (role = "tutor") => apiClient.post("/auth/demo", { role }),
    register: (payload) => apiClient.post("/auth/register", payload),
    logout: () => apiClient.post("/auth/logout"),
    requestPasswordReset: (email) =>
      apiClient.post("/auth/forgot-password", { email }),
    getDefaultTeacher: () => DEFAULT_TEACHER_PROFILE,
  },

  lectures: {
    list: () => apiClient.get<LectureRequest[]>("/lectures"),
    updateSlotStatus: (lectureId, slotId, status) =>
      apiClient.patch<LectureRequest>(
        `/lectures/${lectureId}/slots/${slotId}/status`,
        { status }
      ),
    proposeReschedule: (lectureId, slotId, payload) =>
      apiClient.post<LectureRequest>(
        `/lectures/${lectureId}/slots/${slotId}/reschedule`,
        payload
      ),
    markAttendance: (lectureId, slotId, payload) =>
      apiClient.post<LectureRequest>(
        `/lectures/${lectureId}/slots/${slotId}/attendance`,
        payload
      ),
  },

  resources: {
    list: () => apiClient.get<ResourceItem[]>("/resources"),
    create: (payload) => apiClient.post<ResourceItem>("/resources", payload),
    remove: (id) => apiClient.delete(`/resources/${id}`),
    advanceStatus: (id) =>
      apiClient.patch<ResourceItem>(`/resources/${id}/advance`),
  },

  ptm: {
    list: () => apiClient.get<PtmRecord[]>("/ptm"),
    requestPtm: (payload) => apiClient.post<PtmRecord>("/ptm", payload),
    submitFeedback: (id, feedback, rating) =>
      apiClient.post<PtmRecord>(`/ptm/${id}/feedback`, { feedback, rating }),
  },

  demos: {
    list: () => apiClient.get<DemoRequest[]>("/demos"),
    requestDemo: (payload) => apiClient.post<DemoRequest>("/demos", payload),
    updateStatus: (id, status) =>
      apiClient.patch<DemoRequest>(`/demos/${id}/status`, { status }),
  },

  homework: {
    list: () => apiClient.get<HomeworkItem[]>("/homework"),
    create: (payload) => apiClient.post<HomeworkItem>("/homework", payload),
    submitWork: (id, submissionSummary) =>
      apiClient.post<HomeworkItem>(`/homework/${id}/submit`, {
        submissionSummary,
      }),
    grade: (id, payload) =>
      apiClient.patch<HomeworkItem>(`/homework/${id}/grade`, payload),
  },

  availability: {
    get: () => apiClient.get<AvailabilityState>("/availability"),
    save: (state) => apiClient.put<AvailabilityState>("/availability", state),
  },

  messaging: {
    listThreads: () => apiClient.get<StudentThread[]>("/messaging/threads"),
    sendMessage: (threadId, payload) =>
      apiClient.post<StudentThread>(
        `/messaging/threads/${threadId}/messages`,
        payload
      ),
    markThreadRead: (threadId) =>
      apiClient.post(`/messaging/threads/${threadId}/read`),
  },

  notifications: {
    list: () => apiClient.get<NotificationItem[]>("/notifications"),
    markRead: (id) => apiClient.patch(`/notifications/${id}/read`),
    markAllRead: () => apiClient.post("/notifications/read-all"),
  },

  admin: {
    listAccounts: () => apiClient.get<RegisteredAccount[]>("/admin/accounts"),
    approveTutor: (accountId) =>
      apiClient.patch<RegisteredAccount>(`/admin/tutors/${accountId}/approve`),
    rejectTutor: (accountId) =>
      apiClient.patch<RegisteredAccount>(`/admin/tutors/${accountId}/reject`),
  },
};
