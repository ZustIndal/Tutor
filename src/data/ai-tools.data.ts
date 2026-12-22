import { AiToolPreset } from "@/types";

export const AI_TOOL_PRESETS: AiToolPreset[] = [
  {
    id: "tool-blueprint",
    title: "Lesson Blueprint Architect",
    subtitle: "Generate 60-min pacing blocks, warmups, guided practice, and exit tickets.",
    mode: "Blueprint",
    badge: "Most Used",
    promptTemplate:
      "Create a 60-minute 1-on-1 lesson blueprint for AP Calculus BC: Polar Area & Tangent Slopes with 3 progressive problems.",
  },
  {
    id: "tool-quiz",
    title: "Adaptive Quiz Builder",
    subtitle: "Create tiered multiple-choice & FRQ checkpoints with worked answer keys.",
    mode: "Quiz",
    badge: "Auto-Key",
    promptTemplate:
      "Build a 5-question diagnostic quiz on Rotational Torque & Equilibrium (Honors Physics) with step-by-step solutions.",
  },
  {
    id: "tool-explainer",
    title: "Concept Analogy Studio",
    subtitle: "Turn abstract formulas into intuitive visual analogies and misconception checks.",
    mode: "Explainer",
    badge: "Visual",
    promptTemplate:
      "Explain Complex Eigenvalues & Argand Rotations using geometric intuition for a Year 12 Further Maths student.",
  },
  {
    id: "tool-ptm",
    title: "Parent Report Synthesizer",
    subtitle: "Draft structured strengths, growth areas, and next-week goals for PTMs.",
    mode: "PTM Report",
    badge: "Time Saver",
    promptTemplate:
      "Draft a supportive PTM progress summary for a Grade 11 AP Calculus student scoring 88% on concepts but needing FRQ pacing practice.",
  },
  {
    id: "tool-rubric",
    title: "Homework Rubric Creator",
    subtitle: "Design 100-point analytical grading rubrics tailored to curriculum standards.",
    mode: "Rubric",
    badge: "Standards",
    promptTemplate:
      "Generate a 100-point grading rubric for a Physics Atwood Machine lab report covering FBD diagrams, uncertainty, and error analysis.",
  },
  {
    id: "tool-worksheet",
    title: "Differentiated Worksheet",
    subtitle: "Output foundation, core, and Olympiad-stretch problem tiers in one pass.",
    mode: "Worksheet",
    badge: "3-Tier",
    promptTemplate:
      "Create a 3-tier practice worksheet on Quadratic Inequalities & Vieta's Formulas for Year 10 Olympiad prep.",
  },
];
