import type { AppState, GenerateOptions, Question, Quiz, QType } from "./types";
import { MAX_QUESTIONS_PER_QUIZ } from "../data/taxonomy";

export const SECONDS_PER_QUESTION = 90;
export const isDone = (z: Quiz) => z.status === "completed";

export function shuffle<T>(arr: T[], rng: () => number = Math.random): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Per-question history: which questions are marked/omitted/used/last-correct across all quizzes. */
export function historyOf(quizzes: Quiz[], bank: Question[]) {
  const byId = new Map(bank.map((q) => [q.id, q]));
  const used = new Set<string>(), marked = new Set<string>(), omitted = new Set<string>();
  const last = new Map<string, boolean>();
  const ordered = quizzes.slice().sort((a, b) => a.createdAt - b.createdAt);
  for (const z of ordered) {
    for (const id of z.qids) {
      const a = z.answers[id];
      if (a !== undefined) used.add(id);
      if (z.marked[id]) marked.add(id);
      if (isDone(z)) {
        if (a === undefined) omitted.add(id);
        else last.set(id, byId.get(id)?.correctId === a);
      }
    }
  }
  return { used, marked, omitted, last };
}

export function matchesType(h: ReturnType<typeof historyOf>, id: string, t: QType): boolean {
  switch (t) {
    case "all": return true;
    case "marked": return h.marked.has(id);
    case "omitted": return h.omitted.has(id);
    case "unused": return !h.used.has(id);
    case "correct": return h.last.get(id) === true;
    case "incorrect": return h.last.get(id) === false;
  }
}

export function poolFor(bank: Question[], opts: GenerateOptions, quizzes: Quiz[]): Question[] {
  if (opts.ids) {
    const want = new Set(opts.ids);
    return bank.filter((q) => want.has(q.id));
  }
  const h = historyOf(quizzes, bank);
  return bank.filter((q) => {
    if (opts.subjects.length && !opts.subjects.includes(q.subject)) return false;
    if (opts.systems.length && !opts.systems.includes(q.system)) return false;
    if (opts.topics.length && !opts.topics.includes(q.topic)) return false;
    if (opts.difficulties.length && !opts.difficulties.includes(q.difficulty)) return false;
    if (opts.qtypes.length === 0) return true;
    return opts.qtypes.some((t) => matchesType(h, q.id, t));
  });
}

export function defaultName(now: number) {
  return `Custom Quiz ${new Date(now).toLocaleString()}`;
}

export function newQuiz(qids: string[], o: Pick<GenerateOptions, "mode" | "timed" | "name">, now: number, rng: () => number,
  extra: Partial<Quiz> = {}): Quiz {
  return {
    id: `quiz-${now}-${Math.floor(rng() * 1e6)}`,
    name: o.name?.trim() || defaultName(now),
    mode: o.mode, timed: o.timed, type: "standard", kind: "quiz",
    createdAt: now, qids, answers: {}, locked: {}, changes: {}, marked: {}, times: {},
    elapsed: 0, secondsLeft: o.timed ? qids.length * SECONDS_PER_QUESTION : null,
    status: "saved", idx: 0, ...extra,
  };
}

export function generateQuiz(
  bank: Question[], opts: GenerateOptions, quizzes: Quiz[],
  rng: () => number = Math.random, now: number = Date.now(),
): Quiz | null {
  const pool = poolFor(bank, opts, quizzes);
  if (pool.length === 0) return null;
  const n = Math.max(1, Math.min(opts.count, pool.length, MAX_QUESTIONS_PER_QUIZ));
  const picked = opts.ids ? pool.slice(0, n) : shuffle(pool, rng).slice(0, n);
  return newQuiz(picked.map((q) => q.id), opts, now, rng, { type: opts.ids ? "custom" : "standard" });
}

export interface Score { correct: number; incorrect: number; omitted: number; total: number; percent: number }

export function scoreQuiz(quiz: Quiz, bank: Question[]): Score {
  const byId = new Map(bank.map((q) => [q.id, q]));
  let correct = 0, incorrect = 0, omitted = 0;
  for (const id of quiz.qids) {
    const a = quiz.answers[id];
    if (a === undefined) omitted++;
    else if (byId.get(id)?.correctId === a) correct++;
    else incorrect++;
  }
  const total = quiz.qids.length;
  return { correct, incorrect, omitted, total, percent: total ? Math.round((correct / total) * 100) : 0 };
}

export interface Bucket { label: string; correct: number; incorrect: number; omitted: number; attempted: number; total: number; percent: number }

export function breakdown(quizzes: Quiz[], bank: Question[], key: "subject" | "system" | "topic"): Bucket[] {
  const byId = new Map(bank.map((q) => [q.id, q]));
  const acc = new Map<string, Bucket>();
  for (const z of quizzes) {
    if (!isDone(z)) continue;
    for (const id of z.qids) {
      const q = byId.get(id);
      if (!q) continue;
      const b = acc.get(q[key]) ?? { label: q[key], correct: 0, incorrect: 0, omitted: 0, attempted: 0, total: 0, percent: 0 };
      const a = z.answers[id];
      b.total++;
      if (a === undefined) b.omitted++;
      else { b.attempted++; if (a === q.correctId) b.correct++; else b.incorrect++; }
      acc.set(q[key], b);
    }
  }
  return [...acc.values()].map((b) => ({ ...b, percent: b.attempted ? Math.round((b.correct / b.attempted) * 100) : 0 }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

/** Overall counts every answered attempt; usage counts each unique question once. */
export function overall(state: AppState, bank: Question[], quizzes: Quiz[] = state.quizzes) {
  const byId = new Map(bank.map((q) => [q.id, q]));
  let correct = 0, incorrect = 0, omitted = 0;
  const used = new Set<string>();
  for (const z of quizzes) {
    if (!isDone(z)) continue;
    for (const id of z.qids) {
      const a = z.answers[id];
      if (a === undefined) { omitted++; continue; }
      used.add(id);
      if (byId.get(id)?.correctId === a) correct++; else incorrect++;
    }
  }
  const attempted = correct + incorrect;
  return {
    attempted, correct, incorrect, omitted,
    percent: attempted ? Math.round((correct / attempted) * 100) : 0,
    used: used.size,
    usedPercent: bank.length ? Math.round((used.size / bank.length) * 1000) / 10 : 0,
  };
}

/** Answer-change matrix: first answer vs final answer, for answered questions with history. */
export function changeMatrix(quizzes: Quiz[], bank: Question[]) {
  const byId = new Map(bank.map((q) => [q.id, q]));
  const m = { cc: 0, ci: 0, ic: 0, ii: 0 };
  for (const z of quizzes) {
    if (!isDone(z)) continue;
    for (const id of z.qids) {
      const h = z.changes[id];
      const q = byId.get(id);
      if (!h || h.length === 0 || !q) continue;
      const first = h[0] === q.correctId, final = h[h.length - 1] === q.correctId;
      if (first && final) m.cc++; else if (first) m.ci++; else if (final) m.ic++; else m.ii++;
    }
  }
  return m;
}
