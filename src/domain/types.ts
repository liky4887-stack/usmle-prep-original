export type Mode = "tutor" | "exam";
export type QType = "marked" | "omitted" | "unused" | "correct" | "incorrect" | "all";
export type Status = "saved" | "suspended" | "completed";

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
  topic: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  stem: string;
  options: Option[]; // variable length, 2 or more
  correctId: string;
  explanation: string;
  distractorNotes?: Record<string, string>;
  objective: string; // "educational objective"
  provenance: Provenance;
}

export interface Quiz {
  id: string;
  name: string;
  mode: Mode;
  timed: boolean;
  type: "standard" | "custom";
  kind: "quiz" | "assessment";
  assessmentKey?: string; // "<form>:<block>"
  createdAt: number;
  qids: string[];
  answers: Record<string, string>;
  locked: Record<string, boolean>; // answer submitted (tutor mode verdict shown)
  changes: Record<string, string[]>; // answer history per question
  marked: Record<string, boolean>;
  times: Record<string, number>; // seconds spent per question
  elapsed: number; // seconds
  secondsLeft: number | null; // only when timed
  status: Status;
  idx: number;
}

export interface Note { id: string; title: string; body: string; updatedAt: number }
export interface Card { id: string; deck: string; front: string; back: string; known: boolean }
export interface Task { id: string; title: string; due: string; done: boolean } // due = YYYY-MM-DD

export interface AppState {
  quizzes: Quiz[];
  notes: Note[];
  cards: Card[];
  decks: string[];
  tasks: Task[];
}

export interface GenerateOptions {
  name?: string;
  mode: Mode;
  timed: boolean;
  subjects: string[]; // empty = all
  systems: string[];
  topics: string[];
  qtypes: QType[]; // union of selected types
  difficulties: number[]; // empty = all
  count: number;
  ids?: string[]; // custom quiz by question-ID list
}
