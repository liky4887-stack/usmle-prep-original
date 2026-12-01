import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../domain/store";
import { defaultName, generateQuiz, poolFor } from "../domain/engine";
import { SUBJECTS, SYSTEMS, MAX_QUESTIONS_PER_QUIZ } from "../data/taxonomy";
import type { GenerateOptions, Mode, QType } from "../domain/types";

const QTYPES: [QType, string][] = [["marked", "Marked"], ["omitted", "Omitted"], ["unused", "Unused"], ["correct", "Correct"], ["incorrect", "Incorrect"], ["all", "All"]];
type Tab = "qbank" | "subjects" | "systems" | "topics";

function CheckGrid({ items, value, onChange }: { items: string[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div>
      <label className="check"><input type="checkbox" checked={value.length === items.length} onChange={(e) => onChange(e.target.checked ? items : [])} /> Select all</label>
      <div className="checkgrid">
        {items.map((s) => (
          <label key={s} className="check cardcheck"><input type="checkbox" checked={value.includes(s)}
            onChange={(e) => onChange(e.target.checked ? [...value, s] : value.filter((x) => x !== s))} /> {s}</label>
        ))}
      </div>
    </div>
  );
}

export function GenerateQuiz() {
  const { state, setState, bank } = useApp();
  const nav = useNavigate();
  const loc = useLocation();
  const prefill = (loc.state as { ids?: string[] } | null)?.ids;
  const [mode, setMode] = useState<Mode>("tutor");
  const [timed, setTimed] = useState(false);
  const [name, setName] = useState(() => defaultName(Date.now()));
  const [type, setType] = useState<"standard" | "custom">(prefill ? "custom" : "standard");
  const [idText, setIdText] = useState(prefill?.join(", ") ?? "");
  const [tab, setTab] = useState<Tab>("qbank");
  const [subjects, setSubjects] = useState<string[]>([]);
  const [systems, setSystems] = useState<string[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [qtypes, setQtypes] = useState<QType[]>(["unused"]);
  const [diffs, setDiffs] = useState<number[]>([]);
  const [count, setCount] = useState(5);
  const allTopics = useMemo(() => [...new Set(bank.questions.map((q) => q.topic))].sort(), [bank.questions]);
  const ids = type === "custom" ? idText.split(/[\s,;]+/).filter(Boolean) : undefined;
  const opts: GenerateOptions = { name, mode, timed, subjects, systems, topics, qtypes, difficulties: diffs, count, ids };
  const available = useMemo(() => poolFor(bank.questions, opts, state.quizzes).length,
    [subjects, systems, topics, qtypes, diffs, idText, type, state.quizzes, bank.questions]);
  const cap = Math.min(MAX_QUESTIONS_PER_QUIZ, available);

  function start() {
    const quiz = generateQuiz(bank.questions, opts, state.quizzes);
    if (!quiz) return;
    setState((s) => ({ ...s, quizzes: [quiz, ...s.quizzes] }));
    nav(`/quiz/${quiz.id}`);
  }
  const toggleQ = (t: QType, on: boolean) => setQtypes(on ? [...qtypes, t] : qtypes.filter((x) => x !== t));

  return (
    <div>
      <section className="card">
        <h2>Test mode</h2>
        <div className="modes">
          <button className={`modecard${mode === "tutor" ? " on" : ""}`} aria-pressed={mode === "tutor"} onClick={() => setMode("tutor")}>
            <b>Tutor mode</b><span>Learn as you go: verdict and explanation after each answer</span></button>
          <button className={`modecard${mode === "exam" ? " on" : ""}`} aria-pressed={mode === "exam"} onClick={() => setMode("exam")}>
            <b>Exam mode</b><span>Simulate a real block: results only at the end</span></button>
        </div>
        <label className="toggle"><input type="checkbox" role="switch" checked={timed} onChange={(e) => setTimed(e.target.checked)} />
          <span><b>Timed mode</b> Add time pressure ({90} seconds per question)</span></label>
      </section>
      <section className="card">
        <h2>Quiz type</h2>
        <label className="field">Quiz name<input value={name} onChange={(e) => setName(e.target.value)} /></label>
        <div className="pills">
          <button className={type === "standard" ? "pill on" : "pill"} onClick={() => setType("standard")}>Standard</button>
          <button className={type === "custom" ? "pill on" : "pill"} onClick={() => setType("custom")}>Custom</button>
          <button className="pill" disabled title="Planned. Needs a licensed content source first.">AI Prompt (later)</button>
        </div>
        {type === "custom" ? (
          <label className="field">Question IDs (paste a list)
            <textarea value={idText} onChange={(e) => setIdText(e.target.value)} placeholder="fixture-001, fixture-004" /></label>
        ) : (
          <>
            <div className="tabs">
              {([["qbank", "QBank"], ["subjects", "Subjects"], ["systems", "Systems"], ["topics", "Topics"]] as [Tab, string][]).map(([t, l]) => (
                <button key={t} className={tab === t ? "tab on" : "tab"} onClick={() => setTab(t)}>{l}</button>))}
            </div>
            {tab === "qbank" && <p>{bank.fixtureMode ? "Fixture bank (test data)" : "Main bank"}: {bank.questions.length} questions</p>}
            {tab === "subjects" && <CheckGrid items={SUBJECTS} value={subjects} onChange={setSubjects} />}
            {tab === "systems" && <CheckGrid items={SYSTEMS} value={systems} onChange={setSystems} />}
            {tab === "topics" && <CheckGrid items={allTopics} value={topics} onChange={setTopics} />}
            <fieldset><legend>Question types</legend>
              {QTYPES.map(([t, l]) => (
                <label key={t} className="check"><input type="checkbox" checked={qtypes.includes(t)} onChange={(e) => toggleQ(t, e.target.checked)} /> {l}</label>))}
            </fieldset>
            <fieldset><legend>Difficulty (none selected = all)</legend>
              {[1, 2, 3, 4, 5].map((d) => (
                <label key={d} className="check"><input type="checkbox" checked={diffs.includes(d)}
                  onChange={(e) => setDiffs(e.target.checked ? [...diffs, d] : diffs.filter((x) => x !== d))} /> {d}</label>))}
            </fieldset>
          </>
        )}
      </section>
      <section className="card row between">
        <div>
          <label>Number of questions (max {cap}){" "}
            <input type="number" aria-label="Number of questions" min={1} max={Math.max(1, cap)} value={count} onChange={(e) => setCount(Number(e.target.value) || 1)} /></label>
          <p><b>{available}</b> questions match these filters. A quiz holds at most {MAX_QUESTIONS_PER_QUIZ}.</p>
        </div>
        <button className="btn primary" disabled={available === 0} onClick={start}>Generate test</button>
      </section>
    </div>
  );
}
