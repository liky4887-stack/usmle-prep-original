import raw from "./bank.json";
import { FIXTURES } from "./fixtures";
import type { Question } from "../domain/types";
import { validateQuestion } from "../domain/validate";

/** Real bank (empty until licensed/original reviewed content is added). */
export const REAL_BANK: Question[] = (raw.questions as Question[]).filter((q) => validateQuestion(q).length === 0);

/** When the real bank is empty the app runs on labelled fixtures so every screen is usable. */
export function activeBank(): { questions: Question[]; fixtureMode: boolean } {
  if (REAL_BANK.length > 0) return { questions: REAL_BANK, fixtureMode: false };
  return { questions: FIXTURES, fixtureMode: true };
}
