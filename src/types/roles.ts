import { TimezoneCode } from "@/lib/brand";

export type UserRole = "tutor" | "student" | "parent" | "admin";
export type AccountStatus = "active" | "pending_approval" | "rejected";

export interface RegisteredAccount {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: UserRole;
  status: AccountStatus;
  timezone: TimezoneCode;
  subjects?: string[];
  grade?: string;
  parentEmail?: string;
  linkedStudentName?: string;
  assignedTutorId?: string;
  assignedTutorName?: string;
  assignedSubject?: string;
  bio?: string;
  createdAt: string;
}

export interface RegisterAccountPayload {
  name: string;
  email: string;
  password: string;
  role: Exclude<UserRole, "admin">;
  timezone: TimezoneCode;
  subjects?: string[];
  grade?: string;
  parentEmail?: string;
  linkedStudentName?: string;
  bio?: string;
}
