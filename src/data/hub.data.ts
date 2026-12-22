import {
  CurriculumRegion,
  OfficialCurriculumLink,
  ReferenceBookGroup,
  ReleaseNoteRegion,
  TestBlueprintDoc,
} from "@/types";

export const CURRICULUM_REGIONS: CurriculumRegion[] = [
  {
    id: "us",
    region: "US",
    badge: "Common Core & AP",
    summary:
      "Aligned to Common Core State Standards (CCSS), NGSS Science, and College Board AP Calculus/Physics frameworks.",
    gradesCovered: "Grades K–12 · AP & Honors",
    units: ["Algebra I & II / Pre-Calculus", "AP Calculus AB & BC", "AP Physics 1, 2 & C", "Digital SAT Prep"],
    learningOutcomes: ["Modeling with functions & derivatives", "Inquiry-driven experimental physics", "Timed College Board FRQ mastery"],
  },
  {
    id: "australia",
    region: "Australia",
    badge: "ACARA v9.0",
    summary: "Mapped to Australian Curriculum v9.0, NAPLAN Numeracy benchmarks, and VCE/HSC senior pathways.",
    gradesCovered: "Foundation – Year 12",
    units: ["NAPLAN Years 5, 7 & 9 Numeracy", "Mathematical Methods", "Specialist Mathematics", "VCE / HSC Physics"],
    learningOutcomes: ["Problem-solving & reasoning fluency", "CAS & non-CAS analytical techniques", "Data modelling & probability"],
  },
  {
    id: "singapore",
    region: "Singapore",
    badge: "MOE & PSLE",
    summary:
      "Built around Singapore MOE CPA (Concrete-Pictorial-Abstract) pedagogy, PSLE heuristics, and O/A-Level H2 tracks.",
    gradesCovered: "Primary 1 – JC2",
    units: ["PSLE Bar-Model Heuristics", "O-Level Additional Maths", "H2 Mathematics & Vectors", "MOE Lower Secondary Science"],
    learningOutcomes: ["Visual bar-model decomposition", "Non-routine Olympiad heuristics", "H2 calculus & statistical inference"],
  },
  {
    id: "canada",
    region: "Canada",
    badge: "Ontario & BC",
    summary: "Covers Ontario Curriculum (MHF4U, MCV4U, SPH4U) and British Columbia Pre-Calculus & Physics strands.",
    gradesCovered: "Grades 1–12",
    units: ["MHF4U Advanced Functions", "MCV4U Calculus & Vectors", "SPH3U / SPH4U Physics", "Euclid & Waterloo Contests"],
    learningOutcomes: ["Vector geometry in 3-space", "Rates of change & optimization", "Waterloo contest reasoning"],
  },
  {
    id: "english-common",
    region: "English - Common",
    badge: "Global ELA",
    summary: "Cross-regional academic English covering rhetoric, literary analysis, grammar mechanics, and essay architecture.",
    gradesCovered: "Grades 3–12",
    units: ["Analytical & Persuasive Writing", "Reading Comprehension & Inference", "AP Lang & Literature", "Academic Vocabulary & Rhetoric"],
    learningOutcomes: ["Evidence-anchored thesis writing", "Close reading across fiction & nonfiction", "Structured oral & written clarity"],
  },
  {
    id: "me-cbse-1-8",
    region: "ME - CBSE I–VIII",
    badge: "Middle East CBSE",
    summary: "NCERT & NEP-2020 competency framework tailored for Gulf & Middle East CBSE international schools.",
    gradesCovered: "Classes I – VIII",
    units: ["Number Sense & Mensuration", "Algebraic Expressions & Identities", "Foundational Physics & Optics", "Olympiad SOF Enrichment"],
    learningOutcomes: ["Mental arithmetic speed & accuracy", "Activity-led scientific reasoning", "Bridge readiness for Class IX–X"],
  },
  {
    id: "me-cbse-11-12",
    region: "ME - CBSE XI–XII",
    badge: "Senior Secondary",
    summary: "Rigorous CBSE Board + JEE/NEET foundation alignment for senior secondary cohorts in MENA & India.",
    gradesCovered: "Classes XI – XII",
    units: ["Relations, Matrices & Calculus", "Electrostatics & Electromagnetism", "Optics & Modern Physics", "Case-Study Competency Qs"],
    learningOutcomes: ["Full NCERT exemplar & PYQ mastery", "Board marking scheme precision", "Assertion-Reason accuracy"],
  },
  {
    id: "uk",
    region: "UK",
    badge: "KS3, GCSE & A-Level",
    summary: "Mapped to Edexcel, AQA, and OCR specifications from Key Stage 3 through A-Level Further Mathematics.",
    gradesCovered: "Years 5–13",
    units: ["11+ & Key Stage 3 Core", "GCSE Higher Tier Maths & Physics", "A-Level Pure & Mechanics", "Further Maths Core Pure"],
    learningOutcomes: ["Mark-scheme M1/A1 step rigor", "Proof by induction & contradiction", "Practical endorsement skills"],
  },
  {
    id: "new-zealand",
    region: "New Zealand",
    badge: "NCEA Levels 1–3",
    summary: "Aligned to New Zealand Curriculum (NZC) achievement standards and NCEA Scholarship extensions.",
    gradesCovered: "Years 4–13",
    units: ["NZC Number & Algebra", "NCEA Level 2 Calculus", "NCEA Level 3 Differentiation & Integration", "NCEA Physics Waves & Mechanics"],
    learningOutcomes: ["Achieved, Merit & Excellence criteria", "Contextual mathematical modelling", "Graphical & algebraic synthesis"],
  },
];

export const OFFICIAL_CURRICULUM_LINKS: OfficialCurriculumLink[] = [
  { label: "College Board AP Central", region: "USA", url: "apcentral.collegeboard.org" },
  { label: "ACARA Australian Curriculum", region: "Australia", url: "v9.australiancurriculum.edu.au" },
  { label: "Singapore MOE Syllabuses", region: "Singapore", url: "moe.gov.sg/curriculum" },
  { label: "Ontario Ministry Curriculum", region: "Canada", url: "dcp.edu.gov.on.ca" },
  { label: "UK DfE National Curriculum", region: "UK", url: "gov.uk/national-curriculum" },
  { label: "CBSE Academic Portal", region: "ME / India", url: "cbseacademic.nic.in" },
  { label: "NZQA NCEA Standards", region: "New Zealand", url: "nzqa.govt.nz/ncea" },
  { label: "Edexcel / Pearson Quals", region: "UK", url: "qualifications.pearson.com" },
  { label: "IBO Diploma Subject Briefs", region: "Global", url: "ibo.org/programmes" },
  { label: "Next Gen Science (NGSS)", region: "USA", url: "nextgenscience.org" },
];

export const REFERENCE_BOOKS: ReferenceBookGroup[] = [
  {
    subject: "Mathematics & Calculus",
    items: [
      { title: "Calculus: Early Transcendentals (Stewart)", level: "AP Calc / Year 12–13", tag: "Core Reference" },
      { title: "Art of Problem Solving Vol. 1 & 2", level: "Olympiad / Enrichment", tag: "Competition" },
      { title: "Edexcel Further Maths Core Pure 1–2", level: "UK A-Level", tag: "Board Spec" },
    ],
  },
  {
    subject: "Physics & Mechanics",
    items: [
      { title: "University Physics (Young & Freedman)", level: "AP Physics C / IB HL", tag: "Core Reference" },
      { title: "Concepts of Physics Vol. 1 & 2 (H.C. Verma)", level: "CBSE XI–XII", tag: "Problem Bank" },
      { title: "Conceptual Physics (Hewitt)", level: "Grades 9–10", tag: "Visual Intuition" },
    ],
  },
  {
    subject: "Test Prep & Academic Writing",
    items: [
      { title: "Official Digital SAT Study Guide", level: "SAT 780+ Track", tag: "Diagnostic" },
      { title: "They Say / I Say: Academic Writing", level: "English Common", tag: "Rhetoric" },
      { title: "NAPLAN Year 7–9 Mastery Workbook", level: "Australia", tag: "Benchmark" },
    ],
  },
];

export const TEST_BLUEPRINT_DOCS: TestBlueprintDoc[] = [
  {
    id: "tb-sat",
    title: "Digital SAT Adaptive Blueprint",
    exam: "SAT 2026",
    duration: "2h 14m (2 Modules)",
    sections: "Reading & Writing (54 Qs) · Math (44 Qs)",
    notes: "Emphasizes Desmos calculator efficiency, nonlinear systems, and 2-stage adaptive routing.",
  },
  {
    id: "tb-ap",
    title: "AP Calculus BC & Physics C Scoring Guide",
    exam: "College Board AP",
    duration: "3h 15m",
    sections: "Section I MCQ (50%) · Section II FRQ (50%)",
    notes: "Includes point-by-point justification checklists for Taylor remainder bounds and polar derivatives.",
  },
  {
    id: "tb-cbse",
    title: "CBSE Class XII Competency Paper Pattern",
    exam: "CBSE Board 2026–27",
    duration: "3h 00m",
    sections: "MCQs, Assertion-Reason, Case-Based & Long Answer",
    notes: "50% competency-focused application questions across Electrostatics, EMI, and Calculus.",
  },
  {
    id: "tb-gcse",
    title: "UK GCSE / A-Level Mark Scheme Guide",
    exam: "Edexcel / AQA",
    duration: "1h 30m – 2h 00m",
    sections: "M1 Method · A1 Accuracy · B1 Independent Marks",
    notes: "Trains students never to skip intermediate algebraic lines that carry independent method marks.",
  },
];

export const RELEASE_NOTES_REGIONS: ReleaseNoteRegion[] = [
  {
    id: "rn-aus",
    code: "AUS",
    title: "Australia ACARA v9.0 & NAPLAN Update",
    version: "v2026.12",
    date: "Dec 18, 2026",
    highlights: [
      "Added 14 interactive GeoGebra-ready Year 9–10 Specialist Maths problem decks.",
      "Updated NAPLAN Year 7 non-calculator fluency benchmarks for Term 1 2027.",
      "Refreshed VCE Mathematical Methods Unit 3 differentiation checkpoints.",
    ],
  },
  {
    id: "rn-uk",
    code: "UK",
    title: "UK GCSE Higher & A-Level Further Maths",
    version: "v2026.11",
    date: "Dec 12, 2026",
    highlights: [
      "Released 2026 past-paper examiner report annotations for Edexcel Core Pure.",
      "Added Argand loci visualizers and complex roots geometry packs.",
      "New 11+ verbal reasoning vocabulary warmups for Year 5–6 learners.",
    ],
  },
  {
    id: "rn-usa",
    code: "USA",
    title: "US Common Core, AP & Honors Physics",
    version: "v2026.12",
    date: "Dec 20, 2026",
    highlights: [
      "Updated AP Calculus BC Unit 9–10 Lagrange Error & Polar Integration rubrics.",
      "Added NGSS rotational mechanics inquiry lab sheets with rubric anchors.",
      "Streamlined Algebra II polynomial division starter slides.",
    ],
  },
  {
    id: "rn-tp",
    code: "Test Prep",
    title: "Digital SAT & ACT Adaptive Prep Suite",
    version: "v2026.12",
    date: "Dec 19, 2026",
    highlights: [
      "Published 6 new Digital SAT Module 2 hard-route math drills with Desmos tips.",
      "Added automated parent score-band projection templates for PTMs.",
      "Expanded ACT Science data-interpretation timing strategy cards.",
    ],
  },
];

export const HUB_ANNOUNCEMENTS = [
  {
    id: "ann-1",
    tag: "Urgent · Q1 2027",
    title: "Updated Winter Holiday Buffer & Reschedule Policy",
    date: "Dec 19, 2026",
    summary:
      "Teachers may block Dec 24–Jan 2 windows in Availability & Leave with zero acceptance penalty.",
  },
  {
    id: "ann-2",
    tag: "Curriculum",
    title: "Interactive Lesson Plans Now Sync Directly to TMS Resources",
    date: "Dec 16, 2026",
    summary:
      "Save generated AI Lesson Blueprints or Hub syllabus packs straight into your Resource Management pipeline.",
  },
  {
    id: "ann-3",
    tag: "Platform",
    title: "Global Timezone Auto-Conversion & .ics Calendar Export Live",
    date: "Dec 14, 2026",
    summary:
      "Switch seamlessly between IST, EST, PST, GMT, and AEST from the TMS header while retaining student local tooltips.",
  },
];

export const HUB_TOPICS = [
  "Onboarding & Live Classroom Etiquette",
  "5-Minute Pre-Class Audio/Stylus Checklist",
  "Pacing Guide for 1-on-1 vs. Batch Sessions",
  "Effective Parent Feedback Frameworks (PTM)",
  "Handling No-Shows & Reschedule Proposals",
  "Using Virtual AI Tutor for Tiered Practice",
];

export const HUB_POLICIES = [
  {
    title: "Session Punctuality & Grace Window",
    detail:
      "Educators join classrooms 3 minutes before start time. A 10-minute student grace window applies before marking Absent.",
  },
  {
    title: "24-Hour Reschedule Notice",
    detail:
      "Use 'Propose New Time' inside view Slots at least 12–24 hours ahead so parents receive instant calendar updates.",
  },
  {
    title: "Academic Integrity & Original Feedback",
    detail:
      "AI-drafted feedback and blueprints must be reviewed and personalized by the educator prior to student or parent delivery.",
  },
];

export const HUB_FAQS = [
  {
    q: "How do I download a confirmed class to Google or Apple Calendar?",
    a: "Open any request in Lectures Acceptance -> view Slots, then click 'Add to Calendar (.ics)' on any session row.",
  },
  {
    q: "Can I view student slots in my local timezone without losing track of theirs?",
    a: "Yes! Select IST, EST, PST, GMT, or AEST in the top TMS header. Hovering over any converted timestamp shows the student's native timezone.",
  },
  {
    q: "How do Virtual AI Tutor outlines reach my Resource Management table?",
    a: "Click 'Save as Resource' under any Virtual AI Tutor response bubble to add it immediately to Resource Management as Ready.",
  },
];

export const HUB_BLOG_POSTS = [
  {
    title: "Designing 18-Minute Micro-Drills That Boost AP FRQ Confidence",
    readTime: "4 min read",
    author: "MentorArc Pedagogy Lab",
    excerpt:
      "Breaking complex multi-part calculus prompts into 3 visual checkpoints increases student retention by 34%.",
  },
  {
    title: "Teaching Across 4 Timezones Without Burnout: Buffer & Block Strategies",
    readTime: "5 min read",
    author: "Dr. Ananya Rao",
    excerpt:
      "How 10-minute transition buffers and Monday-to-Weekday slot templates preserve peak energy across evening sessions.",
  },
];
