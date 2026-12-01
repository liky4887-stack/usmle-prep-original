import { describe, expect, it } from "vitest";
import { FIXTURES } from "../data/fixtures";
import { generateQuiz, overall, performanceBy, poolFor, scoreQuiz } from "./engine";
import { validateQuestion } from "./validate";
import type { AppState, GenerateOptions } from "./types";

const base: GenerateOptions = { subjects: [], systems: [], pool: "all", count: 5, mode: "tutor" };
const seq = () => { let i = 0; return () => ((i++ * 0.37) % 1); };

describe("validation", () => {
  it("accepts fixtures", () => { for (const q of FIXTURES) expect(validateQuestion(q)).toEqual([]); });
  it("rejects unreviewed non-fixture content", () => {
    const q = { ...FIXTURES[0], provenance: { author: "a", license: "x", reviewed: false } };
    expect(validateQuestion(q)).toContain("non-fixture content must be medically reviewed");
  });
  it("rejects missing provenance and bad correctId", () => {
    const q = { ...FIXTURES[0], correctId: "Z", provenance: { author: "", license: "", reviewed: true } };
    const e = validateQuestion(q);
    expect(e).toContain("correctId not among options");
    expect(e).toContain("missing provenance (author and license)");
  });
});

describe("generateQuiz", () => {
  it("respects count and returns unique questions", () => {
    const z = generateQuiz(FIXTURES, base, [], seq(), 1)!;
    expect(z.qids).toHaveLength(5);
    expect(new Set(z.qids).size).toBe(5);
  });
  it("caps count at the pool size and returns null for empty pool", () => {
    expect(generateQuiz(FIXTURES, { ...base, count: 999 }, [], seq(), 1)!.qids).toHaveLength(FIXTURES.length);
    expect(generateQuiz(FIXTURES, { ...base, subjects: ["Nope"] }, [], seq(), 1)).toBeNull();
    expect(generateQuiz([], base, [])).toBeNull();
  });
  it("filters by subject", () => {
    const pool = poolFor(FIXTURES, { ...base, subjects: ["Anatomy"] }, []);
    expect(pool.length).toBeGreaterThan(0);
    expect(pool.every((q) => q.subject === "Anatomy")).toBe(true);
  });
  it("timed mode sets a timer, tutor does not", () => {
    expect(generateQuiz(FIXTURES, { ...base, mode: "timed", count: 4 }, [], seq(), 1)!.secondsLeft).toBe(360);
    expect(generateQuiz(FIXTURES, base, [], seq(), 1)!.secondsLeft).toBeNull();
  });
  it("unused / incorrect / marked pools follow history", () => {
    const z = generateQuiz(FIXTURES, { ...base, count: 3 }, [], seq(), 1)!;
    const [a, b, c] = z.qids;
    const wrong = (id: string) => (FIXTURES.find((q) => q.id === id)!.correctId === "A" ? "B" : "A");
    z.answers = { [a]: FIXTURES.find((q) => q.id === a)!.correctId, [b]: wrong(b) };
    z.marked = { [c]: true };
    z.submitted = true;
    expect(poolFor(FIXTURES, { ...base, pool: "unused" }, [z]).map((q) => q.id)).not.toContain(a);
    expect(poolFor(FIXTURES, { ...base, pool: "incorrect" }, [z]).map((q) => q.id)).toEqual([b]);
    expect(poolFor(FIXTURES, { ...base, pool: "marked" }, [z]).map((q) => q.id)).toEqual([c]);
  });
});

describe("scoring and performance", () => {
  it("scores correct, incorrect and omitted", () => {
    const z = generateQuiz(FIXTURES, { ...base, count: 3 }, [], seq(), 1)!;
    const [a, b] = z.qids;
    z.answers = { [a]: FIXTURES.find((q) => q.id === a)!.correctId, [b]: "Z" };
    expect(scoreQuiz(z, FIXTURES)).toEqual({ correct: 1, incorrect: 1, omitted: 1, total: 3, percent: 33 });
  });
  it("aggregates only submitted quizzes", () => {
    const z = generateQuiz(FIXTURES, { ...base, count: 2 }, [], seq(), 1)!;
    z.answers = Object.fromEntries(z.qids.map((id) => [id, FIXTURES.find((q) => q.id === id)!.correctId]));
    const st: AppState = { quizzes: [z], notes: [], cards: [] };
    expect(overall(st, FIXTURES).attempted).toBe(0);
    z.submitted = true;
    expect(overall(st, FIXTURES)).toEqual({ attempted: 2, correct: 2, percent: 100 });
    expect(performanceBy(st, FIXTURES, "subject").every((b) => b.percent === 100)).toBe(true);
  });
});
