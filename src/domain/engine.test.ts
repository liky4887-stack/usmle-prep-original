import { describe, expect, it } from "vitest";
import { FIXTURES } from "../data/fixtures";
import { breakdown, changeMatrix, generateQuiz, overall, poolFor, scoreQuiz } from "./engine";
import { validateQuestion } from "./validate";
import { EMPTY } from "./store";
import type { GenerateOptions, Quiz } from "./types";

const base: GenerateOptions = { mode: "tutor", timed: false, subjects: [], systems: [], topics: [], qtypes: ["all"], difficulties: [], count: 5 };
const seq = () => { let i = 0; return () => ((i++ * 0.37) % 1); };
const correctOf = (id: string) => FIXTURES.find((q) => q.id === id)!.correctId;
const wrongOf = (id: string) => FIXTURES.find((q) => q.id === id)!.options.find((o) => o.id !== correctOf(id))!.id;
const mk = (o: Partial<GenerateOptions> = {}): Quiz => generateQuiz(FIXTURES, { ...base, ...o }, [], seq(), 1)!;

describe("validation", () => {
  it("accepts fixtures", () => { for (const q of FIXTURES) expect(validateQuestion(q)).toEqual([]); });
  it("rejects unreviewed non-fixture content", () => {
    const q = { ...FIXTURES[0], provenance: { author: "a", license: "x", reviewed: false } };
    expect(validateQuestion(q)).toContain("non-fixture content must be medically reviewed");
  });
  it("rejects missing provenance and bad correctId", () => {
    const e = validateQuestion({ ...FIXTURES[0], correctId: "Z", provenance: { author: "", license: "", reviewed: true } });
    expect(e).toContain("correctId not among options");
    expect(e).toContain("missing provenance (author and license)");
  });
  it("fixtures have variable option counts", () => {
    expect(new Set(FIXTURES.map((q) => q.options.length)).size).toBeGreaterThan(1);
  });
});

describe("generateQuiz", () => {
  it("respects count, unique questions, defaults to saved", () => {
    const z = mk();
    expect(z.qids).toHaveLength(5);
    expect(new Set(z.qids).size).toBe(5);
    expect(z.status).toBe("saved");
    expect(z.name).toMatch(/^Custom Quiz/);
  });
  it("caps count at the pool size; empty pool gives null", () => {
    expect(mk({ count: 999 }).qids).toHaveLength(FIXTURES.length);
    expect(generateQuiz(FIXTURES, { ...base, subjects: ["Nope"] }, [])).toBeNull();
    expect(generateQuiz([], base, [])).toBeNull();
  });
  it("filters by subject, topic and difficulty", () => {
    expect(poolFor(FIXTURES, { ...base, subjects: ["Anatomy"] }, []).every((q) => q.subject === "Anatomy")).toBe(true);
    expect(poolFor(FIXTURES, { ...base, topics: ["Fixture topic 1"] }, []).every((q) => q.topic === "Fixture topic 1")).toBe(true);
    const d = poolFor(FIXTURES, { ...base, difficulties: [5] }, []);
    expect(d.length).toBeGreaterThan(0);
    expect(d.every((q) => q.difficulty === 5)).toBe(true);
  });
  it("timed flag sets a timer, untimed does not; exam mode is kept", () => {
    expect(mk({ timed: true, count: 4 }).secondsLeft).toBe(360);
    expect(mk().secondsLeft).toBeNull();
    expect(mk({ mode: "exam" }).mode).toBe("exam");
  });
  it("custom quiz by question IDs", () => {
    const z = mk({ ids: ["fixture-002", "fixture-005", "missing-id"] });
    expect(z.type).toBe("custom");
    expect(z.qids.sort()).toEqual(["fixture-002", "fixture-005"]);
  });
  it("question-type pools follow history", () => {
    const z = mk({ count: 4 });
    const [a, b, c, d] = z.qids;
    z.answers = { [a]: correctOf(a), [b]: wrongOf(b), [d]: correctOf(d) };
    z.marked = { [c]: true };
    z.status = "completed";
    const ids = (t: GenerateOptions["qtypes"]) => poolFor(FIXTURES, { ...base, qtypes: t }, [z]).map((q) => q.id);
    expect(ids(["unused"])).not.toContain(a);
    expect(ids(["incorrect"])).toEqual([b]);
    expect(ids(["correct"]).sort()).toEqual([a, d].sort());
    expect(ids(["marked"])).toEqual([c]);
    expect(ids(["omitted"])).toEqual([c]);
    expect(ids(["incorrect", "marked"]).sort()).toEqual([b, c].sort());
  });
});

describe("scoring and performance", () => {
  it("scores correct, incorrect and omitted", () => {
    const z = mk({ count: 3 });
    const [a, b] = z.qids;
    z.answers = { [a]: correctOf(a), [b]: "Z" };
    expect(scoreQuiz(z, FIXTURES)).toEqual({ correct: 1, incorrect: 1, omitted: 1, total: 3, percent: 33 });
  });
  it("aggregates only completed quizzes; usage counts unique IDs once", () => {
    const z = mk({ count: 2 });
    z.answers = Object.fromEntries(z.qids.map((id) => [id, correctOf(id)]));
    const st = { ...EMPTY, quizzes: [z] };
    expect(overall(st, FIXTURES).attempted).toBe(0);
    z.status = "completed";
    expect(overall(st, FIXTURES)).toMatchObject({ attempted: 2, correct: 2, percent: 100, used: 2 });
    const again = { ...z, id: "again" };
    expect(overall({ ...EMPTY, quizzes: [z, again] }, FIXTURES)).toMatchObject({ attempted: 4, used: 2 });
    expect(breakdown([z], FIXTURES, "subject").every((b) => b.percent === 100)).toBe(true);
  });
  it("answer-change matrix", () => {
    const z = mk({ count: 4 });
    const [a, b, c, d] = z.qids;
    z.changes = { [a]: [correctOf(a)], [b]: [correctOf(b), wrongOf(b)], [c]: [wrongOf(c), correctOf(c)], [d]: [wrongOf(d)] };
    z.status = "completed";
    expect(changeMatrix([z], FIXTURES)).toEqual({ cc: 1, ci: 1, ic: 1, ii: 1 });
  });
});
