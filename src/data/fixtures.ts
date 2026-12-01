import type { Question } from "../domain/types";
import { SUBJECTS, SYSTEMS } from "./taxonomy";

/**
 * TEST FIXTURES. These are not medical questions. Each one instructs the tester which
 * option to pick, so the quiz flow (answer, score, review) can be exercised.
 */
export const FIXTURES: Question[] = Array.from({ length: 12 }, (_, i) => {
  const correct = ["A", "B", "C", "D"][i % 4];
  return {
    id: `fixture-${String(i + 1).padStart(3, "0")}`,
    subject: SUBJECTS[i % SUBJECTS.length],
    system: SYSTEMS[(i * 2) % SYSTEMS.length],
    difficulty: ((i % 3) + 1) as 1 | 2 | 3,
    stem: `FIXTURE ${i + 1}: This is test data, not a medical question. Select option ${correct}.`,
    options: ["A", "B", "C", "D"].map((id) => ({ id, text: `Fixture option ${id}` })),
    correctId: correct,
    explanation: `FIXTURE explanation: option ${correct} is correct because the fixture says so.`,
    provenance: { author: "fixture-generator", license: "original-owner", reviewed: false, fixture: true },
  };
});
