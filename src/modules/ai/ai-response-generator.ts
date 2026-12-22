import { AiToolPreset } from "@/types";

export function generateStructuredAiResponse(
  prompt: string,
  mode: AiToolPreset["mode"]
): { title: string; content: string } {
  const cleanPrompt = prompt.trim();
  const topicSnippet =
    cleanPrompt.length > 54 ? `${cleanPrompt.slice(0, 54)}...` : cleanPrompt;

  if (mode === "Quiz") {
    return {
      title: `Diagnostic Quiz: ${topicSnippet}`,
      content: `### Diagnostic Checkpoint Quiz (5 Items)\nPrompt: ${cleanPrompt}\n\n1. **Concept Check (MCQ):** Identify the primary invariant condition before applying the rule.\n   - *Answer Key:* Verify continuity/boundary assumptions first.\n2. **Worked Numerical:** Solve the baseline system and verify units.\n   - *Step Hint:* Isolate the rate term and check sign symmetry.\n3. **Graph Interpretation:** Sketch critical points and mark inflection transitions.\n4. **Common Pitfall:** Spot the sign inversion error in the sample student attempt.\n5. **Stretch FRQ:** Generalize your result for parameter k > 1.`,
    };
  }

  if (mode === "PTM Report") {
    return {
      title: `PTM Progress Narrative: ${topicSnippet}`,
      content: `### Parent-Teacher Meeting Summary Draft\n- **Strengths:** Strong conceptual intuition and consistent live engagement during guided problem solving.\n- **Focus Areas:** Maintain full intermediate step documentation under timed test sections.\n- **Next 14-Day Plan:**\n  1. Complete 2 timed 25-minute drills.\n  2. Review highlighted error log 10 mins prior to next live class.\n  3. Mid-unit mastery check scheduled next Friday.`,
    };
  }

  if (mode === "Rubric") {
    return {
      title: `100-Point Grading Rubric: ${topicSnippet}`,
      content: `### Analytical Scoring Rubric (100 pts)\n- **Problem Setup & Diagrams (25 pts):** Accurate labeled diagrams and boundary conditions.\n- **Mathematical / Scientific Method (40 pts):** Logical step progression and formula selection.\n- **Accuracy & Units (20 pts):** Correct final precision, significant figures, and units.\n- **Justification & Reflection (15 pts):** Clear explanation of physical or graphical meaning.`,
    };
  }

  if (mode === "Worksheet") {
    return {
      title: `3-Tier Practice Worksheet: ${topicSnippet}`,
      content: `### Differentiated Practice Sheet\n- **Tier 1 (Foundation · 4 Qs):** Direct skill fluency and pattern recognition.\n- **Tier 2 (Core Exam Level · 4 Qs):** Multi-step contextual problems matching board/AP rigor.\n- **Tier 3 (Olympiad Stretch · 2 Qs):** Non-routine synthesis challenges requiring creative substitution.`,
    };
  }

  if (mode === "Explainer") {
    return {
      title: `Visual Concept Explainer: ${topicSnippet}`,
      content: `### Intuitive Analogy & Misconception Guide\n- **Core Mental Model:** Think of the transformation as a two-stage geometric stretch and rotation rather than isolated matrix arithmetic.\n- **3-Minute Whiteboard Hook:** Plot the unit basis vectors first, then trace where (1,0) and (0,1) land.\n- **Misconception Check:** Ask the student why scaling along an eigenvector preserves direction.`,
    };
  }

  return {
    title: `60-Min Lesson Blueprint: ${topicSnippet}`,
    content: `### 60-Minute Live Teaching Blueprint\n- **00–08m · Warmup Hook:** 2 quick diagnostic prompts reviewing prerequisite intuition.\n- **08–25m · Core Modeling:** Interactive whiteboard derivation with student think-aloud checkpoints.\n- **25–45m · Guided Practice:** 3 scaffolded problems (Easy → Exam FRQ → Challenge).\n- **45–55m · Student Teach-Back:** Learner explains the trickiest step in their own words.\n- **55–60m · Exit Ticket & Homework:** Assign targeted follow-up packet and confirm next goal.`,
  };
}
