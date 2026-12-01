import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../domain/store";
import { newQuiz, scoreQuiz } from "../domain/engine";
import { ASSESSMENT_BLOCK_SIZE, ASSESSMENT_MINUTES_PER_BLOCK } from "../data/taxonomy";

const FORMS = [{ id: "form-1", label: "Practice form 1", reverse: false }, { id: "form-2", label: "Practice form 2", reverse: true }];

export function Assessments() {
  const { state, setState, bank } = useApp();
  const nav = useNavigate();
  const [form, setForm] = useState(FORMS[0].id);
  const [showInfo, setShowInfo] = useState(true);
  const f = FORMS.find((x) => x.id === form)!;
  const ids = bank.questions.map((q) => q.id).sort();
  const ordered = f.reverse ? ids.slice().reverse() : ids;
  const blocks = Array.from({ length: Math.floor(ordered.length / ASSESSMENT_BLOCK_SIZE) }, (_, i) => ordered.slice(i * ASSESSMENT_BLOCK_SIZE, (i + 1) * ASSESSMENT_BLOCK_SIZE));
  const find = (b: number) => state.quizzes.find((z) => z.assessmentKey === `${form}:${b}`);

  function start(b: number) {
    const ex = find(b);
    if (ex && ex.status !== "completed") return nav(`/quiz/${ex.id}`);
    if (ex) return nav(`/results/${ex.id}`);
    const z = newQuiz(blocks[b], { mode: "exam", timed: true, name: `${f.label}, block ${b + 1}` }, Date.now(), Math.random,
      { kind: "assessment", assessmentKey: `${form}:${b}`, secondsLeft: ASSESSMENT_MINUTES_PER_BLOCK * 60 });
    setState((s) => ({ ...s, quizzes: [z, ...s.quizzes] }));
    nav(`/quiz/${z.id}`);
  }
  return (
    <div>
      <section className="card info">
        <div className="row between"><h2>Block format</h2><button className="btn" onClick={() => setShowInfo(!showInfo)}>{showInfo ? "Collapse" : "Expand"}</button></div>
        {showInfo && <p>Each assessment is split into fixed blocks: {ASSESSMENT_BLOCK_SIZE} questions in {ASSESSMENT_MINUTES_PER_BLOCK} minutes, exam mode, timed. Block sizes are configurable in <code>src/data/taxonomy.ts</code>.</p>}
      </section>
      <section className="card filters">
        <label>Assessment <select value={form} onChange={(e) => setForm(e.target.value)}>{FORMS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select></label>
        <button className="btn danger" onClick={() => { if (confirm("Reset this assessment? Block attempts are deleted.")) setState((s) => ({ ...s, quizzes: s.quizzes.filter((z) => !z.assessmentKey?.startsWith(`${form}:`)) })); }}>Reset assessment</button>
      </section>
      <section className="card"><h2>Assessment blocks</h2>
        {blocks.length === 0 ? <p className="empty">The bank is too small for a full block.</p> : (
          <table className="data"><thead><tr><th>Block</th><th>Questions</th><th>Status</th><th>Score</th><th></th></tr></thead><tbody>
            {blocks.map((b, i) => { const z = find(i); return (
              <tr key={i}><td>Block {i + 1}</td><td>{b.length}</td><td><span className={`pill sm ${z?.status ?? ""}`}>{z?.status ?? "not started"}</span></td>
                <td>{z?.status === "completed" ? `${scoreQuiz(z, bank.questions).percent}%` : "-"}</td>
                <td><button className="btn primary" onClick={() => start(i)}>{!z ? "Start" : z.status === "completed" ? "Results" : "Continue"}</button></td></tr>); })}
          </tbody></table>)}
      </section>
    </div>
  );
}

export function AssessmentReport() {
  const { state, bank } = useApp();
  const done = state.quizzes.filter((z) => z.kind === "assessment" && z.status === "completed");
  return (
    <section className="card"><h2>Assessment report</h2>
      {done.length === 0 ? <p className="empty">No completed blocks yet.</p> : (
        <table className="data"><thead><tr><th>Block</th><th>Score</th><th></th></tr></thead><tbody>
          {done.map((z) => <tr key={z.id}><td>{z.name}</td><td>{scoreQuiz(z, bank.questions).percent}%</td><td><Link to={`/results/${z.id}`}>Results</Link></td></tr>)}</tbody></table>)}
    </section>
  );
}

export function Predictor() {
  return (
    <section className="card"><h2>Score predictor</h2>
      <p>A predicted score needs a calibrated mapping from practice results to exam outcomes. That data does not exist yet, so this page does not guess a number.</p></section>
  );
}
