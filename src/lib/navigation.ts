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
