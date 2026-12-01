export type Mode = "tutor" | "timed";
export type PoolFilter = "all" | "unused" | "incorrect" | "marked";

export interface Option { id: string; text: string }

/** Provenance is mandatory: no question enters the bank without a declared origin and license. */
export interface Provenance {
  author: string;
  license: string; // e.g. "original-owner", "CC-BY-4.0"
  reviewed: boolean; // true only after a qualified medical reviewer signed off
  fixture?: boolean; // true for test fixtures that are NOT medical content
}

export interface Question {
  id: string;
  subject: string;
  system: string;
  difficulty: 1 | 2 | 3;
  stem: string;
  options: Option[];
  correctId: string;
  explanation: string;
  provenance: Provenance;
}

export interface Quiz {
  id: string;
  title: string;
  mode: Mode;
  createdAt: number;
  qids: string[];
  answers: Record<string, string>;
  marked: Record<string, boolean>;
  secondsLeft: number | null; // null for tutor mode
  submitted: boolean;
  submittedAt?: number;
  kind: "quiz" | "assessment";
}

export interface Note { id: string; title: string; body: string; updatedAt: number }
export interface Card { id: string; front: string; back: string; known: boolean }

export interface AppState {
  quizzes: Quiz[];
  notes: Note[];
  cards: Card[];
}

export interface GenerateOptions {
  subjects: string[]; // empty = all
  systems: string[]; // empty = all
  pool: PoolFilter;
  count: number;
  mode: Mode;
}
