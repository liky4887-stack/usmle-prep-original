import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { AppState, Quiz } from "./types";
import { activeBank } from "../data/bank";

const KEY = "stepforward.v2";
export const EMPTY: AppState = { quizzes: [], notes: [], cards: [], decks: ["General"], tasks: [] };

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    return { ...EMPTY, ...(JSON.parse(raw) as Partial<AppState>) };
  } catch {
    return EMPTY;
  }
}

interface Ctx {
  state: AppState;
  setState: (f: (s: AppState) => AppState) => void;
  updateQuiz: (id: string, f: (z: Quiz) => Quiz) => void;
  bank: ReturnType<typeof activeBank>;
}
const C = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, set] = useState<AppState>(loadState);
  const bank = useMemo(() => activeBank(), []);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)); }, [state]);
  const value = useMemo<Ctx>(() => ({
    state, bank,
    setState: (f) => set((s) => f(s)),
    updateQuiz: (id, f) => set((s) => ({ ...s, quizzes: s.quizzes.map((z) => (z.id === id ? f(z) : z)) })),
  }), [state, bank]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useApp() {
  const v = useContext(C);
  if (!v) throw new Error("AppProvider missing");
  return v;
}
