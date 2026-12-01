import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../domain/store";
import { generateQuiz, poolFor } from "../domain/engine";
import { SUBJECTS, SYSTEMS } from "../data/taxonomy";
import type { GenerateOptions, Mode, PoolFilter } from "../domain/types";

function Checks({ label, items, value, onChange }: { label: string; items: string[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <fieldset><legend>{label}</legend>
      {items.map((s) => (
        <label key={s} className="check"><input type="checkbox" checked={value.includes(s)}
          onChange={(e) => onChange(e.target.checked ? [...value, s] : value.filter((x) => x !== s))} /> {s}</label>
      ))}
    </fieldset>
  );
}

export function GenerateQuiz() {
  const { state, setState, bank } = useApp();
  const nav = useNavigate();
  const [subjects, setSubjects] = useState<string[]>([]);
  const [systems, setSystems] = useState<string[]>([]);
  const [pool, setPool] = useState<PoolFilter>("all");
  const [mode, setMode] = useState<Mode>("tutor");
  const [count, setCount] = useState(5);
  const opts: GenerateOptions = { subjects, systems, pool, mode, count };
  const available = useMemo(() => poolFor(bank.questions, opts, state.quizzes).length, [subjects, systems, pool, state.quizzes, bank.questions]);

  function start() {
    const quiz = generateQuiz(bank.questions, opts, state.quizzes);
    if (!quiz) return;
    setState((s) => ({ ...s, quizzes: [quiz, ...s.quizzes] }));
    nav(`/quiz/${quiz.id}`);
  }
  return (
    <div>
      <h1>Generate Quiz</h1>
      <section className="card">
        <fieldset><legend>Mode</legend>
          <label className="check"><input type="radio" name="mode" checked={mode === "tutor"} onChange={() => setMode("tutor")} /> Tutor (explanation after each answer)</label>
          <label className="check"><input type="radio" name="mode" checked={mode === "timed"} onChange={() => setMode("timed")} /> Timed (explanations after submit)</label>
        </fieldset>
        <fieldset><legend>Question pool</legend>
          {(["all", "unused", "incorrect", "marked"] as PoolFilter[]).map((p) => (
            <label key={p} className="check"><input type="radio" name="pool" checked={pool === p} onChange={() => setPool(p)} /> {p[0].toUpperCase() + p.slice(1)}</label>
          ))}
        </fieldset>
        <Checks label="Subjects (none selected = all)" items={SUBJECTS} value={subjects} onChange={setSubjects} />
        <Checks label="Systems (none selected = all)" items={SYSTEMS} value={systems} onChange={setSystems} />
        <label>Number of questions (max {available}){" "}
          <input type="number" min={1} max={Math.max(1, available)} value={count} onChange={(e) => setCount(Number(e.target.value) || 1)} /></label>
        <p>{available} questions available with these filters.</p>
        <button className="btn" disabled={available === 0} onClick={start}>Start quiz</button>
      </section>
    </div>
  );
}
