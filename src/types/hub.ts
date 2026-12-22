export interface CurriculumRegion {
  id: string;
  region: string;
  badge: string;
  summary: string;
  gradesCovered: string;
  units: string[];
  learningOutcomes: string[];
}

export interface ReleaseNoteRegion {
  id: string;
  code: "AUS" | "UK" | "USA" | "Test Prep";
  title: string;
  version: string;
  date: string;
  highlights: string[];
}

export interface OfficialCurriculumLink {
  label: string;
  region: string;
  url: string;
}

export interface ReferenceBookGroup {
  subject: string;
  items: { title: string; level: string; tag: string }[];
}

export interface TestBlueprintDoc {
  id: string;
  title: string;
  exam: string;
  duration: string;
  sections: string;
  notes: string;
}
