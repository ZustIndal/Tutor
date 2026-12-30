import { UserRole } from "@/types";

export interface NavSubItem {
  label: string;
  href: string;
  badge?: string;
}

export const TMS_ACTIVITY_NAV: NavSubItem[] = [
  { label: "Resource Management", href: "/resources" },
  { label: "PTM", href: "/ptm" },
  { label: "Homework & Grading", href: "/homework", badge: "New" },
];

export const TMS_ACCEPTANCE_NAV: NavSubItem[] = [
  { label: "Demo Requests", href: "/demos" },
  { label: "Lectures Acceptance", href: "/lectures" },
  { label: "Availability & Leave", href: "/availability", badge: "New" },
];

export const HUB_RESOURCE_SECTIONS = [
  { id: "curriculum", label: "Global Curriculum Grids" },
  { id: "official-links", label: "Official Curriculum Websites" },
  { id: "reference-books", label: "Reference Books / Resources" },
  { id: "relevant-test", label: "Relevant Test Blueprints" },
] as const;

export const ROLE_PORTAL_META: Record<
  UserRole,
  { label: string; homeHref: string; badgeClass: string; description: string }
> = {
  tutor: {
    label: "Tutor TMS",
    homeHref: "/lectures",
    badgeClass: "bg-indigo-50 text-[#4338CA] border-indigo-200",
    description: "Manage lectures, grading, availability & live classes",
  },
  student: {
    label: "Student Portal",
    homeHref: "/student",
    badgeClass: "bg-sky-50 text-[#0284C7] border-sky-200",
    description: "Attend classes, submit homework & view materials",
  },
  parent: {
    label: "Parent Portal",
    homeHref: "/parent",
    badgeClass: "bg-emerald-50 text-[#059669] border-emerald-200",
    description: "Track child progress, request PTMs & book demos",
  },
  admin: {
    label: "Admin & Ops",
    homeHref: "/admin",
    badgeClass: "bg-amber-50 text-[#B45309] border-amber-200",
    description: "Approve tutors, review resources & govern directory",
  },
};
