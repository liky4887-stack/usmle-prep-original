import type { GenerateOptions, Question, Quiz, AppState } from "./types";

export const SECONDS_PER_QUESTION = 90;

export function shuffle<T>(arr: T[], rng: () => number = Math.random): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function history(quizzes: Quiz[]) {
  const used = new Set<string>();
  const incorrect = new Set<string>();
  const marked = new Set<string>();
  return { used, incorrect, marked, quizzes };
}

export function poolFor(bank: Question[], opts: GenerateOptions, quizzes: Quiz[]): Question[] {
  const h = history(quizzes);
  const byId = new Map(bank.map((q) => [q.id, q]));
  for (const z of quizzes) {
    for (const id of z.qids) {
      if (z.answers[id] !== undefined) h.used.add(id);
      if (z.marked[id]) h.marked.add(id);
      if (z.submitted && z.answers[id] !== undefined && byId.get(id)?.correctId !== z.answers[id]) h.incorrect.add(id);
    }
  }
  // a question answered correctly later is no longer "incorrect"
  const last = new Map<string, boolean>();
  for (const z of quizzes) {
    if (!z.submitted) continue;
    for (const id of z.qids) if (z.answers[id] !== undefined) last.set(id, byId.get(id)?.correctId === z.answers[id]);
  }
  return bank.filter((q) => {
    if (opts.subjects.length && !opts.subjects.includes(q.subject)) return false;
    if (opts.systems.length && !opts.systems.includes(q.system)) return false;
    switch (opts.pool) {
      case "unused": return !h.used.has(q.id);
      case "incorrect": return last.get(q.id) === false;
      case "marked": return h.marked.has(q.id);
      default: return true;
    }
  });
}

export function generateQuiz(
  bank: Question[], opts: GenerateOptions, quizzes: Quiz[],
  rng: () => number = Math.random, now: number = Date.now(),
  kind: Quiz["kind"] = "quiz",
): Quiz | null {
  const pool = poolFor(bank, opts, quizzes);
  if (pool.length === 0) return null;
  const n = Math.max(1, Math.min(opts.count, pool.length));
  const qids = shuffle(pool, rng).slice(0, n).map((q) => q.id);
  return {
    id: `quiz-${now}-${Math.floor(rng() * 1e6)}`,
    title: kind === "assessment" ? "Self assessment" : `${opts.mode === "timed" ? "Timed" : "Tutor"} quiz`,
    mode: opts.mode,
    createdAt: now,
    qids,
    answers: {},
    marked: {},
    secondsLeft: opts.mode === "timed" ? n * SECONDS_PER_QUESTION : null,
    submitted: false,
    kind,
  };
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

export interface Bucket { label: string; correct: number; attempted: number; percent: number }

export function performanceBy(state: AppState, bank: Question[], key: "subject" | "system"): Bucket[] {
  const byId = new Map(bank.map((q) => [q.id, q]));
  const acc = new Map<string, { correct: number; attempted: number }>();
  for (const z of state.quizzes) {
    if (!z.submitted) continue;
    for (const id of z.qids) {
      const q = byId.get(id);
      const a = z.answers[id];
      if (!q || a === undefined) continue;
      const b = acc.get(q[key]) ?? { correct: 0, attempted: 0 };
      b.attempted++;
      if (a === q.correctId) b.correct++;
      acc.set(q[key], b);
    }
  }
  return [...acc.entries()]
    .map(([label, v]) => ({ label, ...v, percent: Math.round((v.correct / v.attempted) * 100) }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

export function overall(state: AppState, bank: Question[]) {
  let attempted = 0, correct = 0;
  const byId = new Map(bank.map((q) => [q.id, q]));
  for (const z of state.quizzes) {
    if (!z.submitted) continue;
    for (const id of z.qids) {
      const a = z.answers[id];
      if (a === undefined) continue;
      attempted++;
      if (byId.get(id)?.correctId === a) correct++;
    }
  }
  return { attempted, correct, percent: attempted ? Math.round((correct / attempted) * 100) : 0 };
}
