import { TimezoneCode } from "@/lib/brand";

export interface ChatMessage {
  id: string;
  sender: "teacher" | "student";
  text: string;
  timeIST: string;
  attachment?: string;
}

export interface StudentThread {
  id: string;
  studentName: string;
  studentId: string;
  initials: string;
  grade: string;
  course: string;
  nextClassDate: string;
  nextClassTimeIST: string;
  studentTimezone: TimezoneCode;
  unreadCount: number;
  messages: ChatMessage[];
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  category: "demo" | "ptm" | "homework" | "resource";
  timeLabel: string;
  read: boolean;
  href: string;
}
