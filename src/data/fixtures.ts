import type { Question } from "../domain/types";
import { SUBJECTS, SYSTEMS } from "./taxonomy";

/**
 * TEST FIXTURES. These are not medical questions. Each one tells the tester which
 * option to pick, so the quiz flow (answer, score, review) can be exercised.
 * Option counts vary (4 to 6) to exercise variable-length option lists.
 */
export const FIXTURES: Question[] = Array.from({ length: 24 }, (_, i) => {
  const n = 4 + (i % 3);
  const letters = "ABCDEF".slice(0, n).split("");
  const correct = letters[i % n];
  return {
    id: `fixture-${String(i + 1).padStart(3, "0")}`,
    subject: SUBJECTS[i % SUBJECTS.length],
    system: SYSTEMS[(i * 2) % SYSTEMS.length],
    topic: `Fixture topic ${(i % 4) + 1}`,
    difficulty: ((i % 5) + 1) as 1 | 2 | 3 | 4 | 5,
    stem: `FIXTURE ${i + 1}: This is test data, not a medical question. Select option ${correct}.`,
    options: letters.map((id) => ({ id, text: `Fixture option ${id}` })),
    correctId: correct,
    explanation: `FIXTURE explanation: option ${correct} is correct because the fixture says so.`,
    distractorNotes: Object.fromEntries(letters.filter((l) => l !== correct).map((l) => [l, `Option ${l} is a fixture distractor.`])),
    objective: "Fixture objective: confirm the quiz flow works end to end.",
    provenance: { author: "fixture-generator", license: "original-owner", reviewed: false, fixture: true },
  };
});
