import { BRAND_CONFIG, TimezoneCode } from "@/lib/brand";

export interface TeacherProfile {
  name: string;
  shortHandle: string;
  initials: string;
  role: string;
  primaryTimezone: TimezoneCode;
  primaryTimezoneLabel: string;
  email: string;
  subjects: readonly string[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthSession {
  token: string;
  teacher: TeacherProfile;
}

export interface IAuthService {
  login(credentials: LoginCredentials): Promise<AuthSession>;
  loginDemo(): Promise<AuthSession>;
  logout(): Promise<void>;
  requestPasswordReset(email: string): Promise<{ dispatched: boolean }>;
  getDefaultTeacher(): TeacherProfile;
}

export const DEFAULT_TEACHER_PROFILE: TeacherProfile = {
  name: BRAND_CONFIG.defaultTeacher.name,
  shortHandle: BRAND_CONFIG.defaultTeacher.shortHandle,
  initials: BRAND_CONFIG.defaultTeacher.initials,
  role: BRAND_CONFIG.defaultTeacher.role,
  primaryTimezone: BRAND_CONFIG.defaultTeacher.primaryTimezone,
  primaryTimezoneLabel: BRAND_CONFIG.defaultTeacher.primaryTimezoneLabel,
  email: BRAND_CONFIG.defaultTeacher.email,
  subjects: BRAND_CONFIG.defaultTeacher.subjects,
};
