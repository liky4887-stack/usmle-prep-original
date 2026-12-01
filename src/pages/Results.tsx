import { Fragment, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useApp } from "../domain/store";
import { breakdown, changeMatrix, scoreQuiz } from "../domain/engine";
import { Ring, Stat } from "../components/Ring";

type Tab = "results" | "analysis";
type Filter = "all" | "correct" | "incorrect" | "omitted";

export function Results() {
  const { id } = useParams();
  const { state, bank } = useApp();
  const nav = useNavigate();
  const [tab, setTab] = useState<Tab>("results");
  const [filter, setFilter] = useState<Filter>("all");
  const [rows, setRows] = useState(10);
  const [open, setOpen] = useState<string | null>(null);
  const quiz = state.quizzes.find((z) => z.id === id);
  if (!quiz) return <p className="main">Quiz not found.</p>;
  const s = scoreQuiz(quiz, bank.questions);
  const one = [quiz];
  const subj = breakdown(one, bank.questions, "subject");
  const sys = breakdown(one, bank.questions, "system");
  const best = [...subj].filter((b) => b.attempted).sort((a, b) => b.percent - a.percent)[0];
  const worst = [...subj].filter((b) => b.attempted).sort((a, b) => a.percent - b.percent)[0];
  const mostOmit = [...subj].sort((a, b) => b.omitted - a.omitted)[0];
  const m = changeMatrix(one, bank.questions);
  const status = (qid: string) => {
    const a = quiz.answers[qid]; const q = bank.questions.find((x) => x.id === qid)!;
    return a === undefined ? "omitted" : a === q.correctId ? "correct" : "incorrect";
  };
  const list = quiz.qids.filter((qid) => filter === "all" || status(qid) === filter).slice(0, rows);
  return (
    <div className="page">
      <div className="row between"><h1>{quiz.name}</h1><span className="tag">Result ID {quiz.id.slice(-6)}</span></div>
      <div className="tabs">
        <button className={tab === "results" ? "tab on" : "tab"} onClick={() => setTab("results")}>Test Results</button>
        <button className={tab === "analysis" ? "tab on" : "tab"} onClick={() => setTab("analysis")}>Test Analysis</button>
      </div>
      <section className="card row workspace"><b>Workspace</b>
        <a className="btn" href="#questions-list">Questions list</a>
        <Link className="btn" to="/notes">Notes</Link>
        <button className="btn primary" onClick={() => nav("/generate", { state: { ids: quiz.qids } })}>Retake as custom quiz</button>
      </section>
      {tab === "results" ? (
        <>
          <section className="card overview">
            <Ring percent={s.percent} label="Score" size={160} />
            <div className="grid3 grow">
              <Stat value={s.correct} label="Correct" tone="green" />
              <Stat value={s.incorrect} label="Incorrect" tone="red" />
              <Stat value={s.omitted} label="Omitted" tone="amber" />
            </div>
          </section>
          <div className="grid3">
            <section className="card insight good"><span className="tag">Strength</span><h3>Best subject</h3><p>{best ? `${best.label} (${best.percent}%)` : "n/a"}</p></section>
            <section className="card insight bad"><span className="tag">Focus</span><h3>Needs review</h3><p>{worst ? `${worst.label} (${worst.percent}%)` : "n/a"}</p></section>
            <section className="card insight"><span className="tag">Omitted</span><h3>Most omitted</h3><p>{mostOmit && mostOmit.omitted ? `${mostOmit.label} (${mostOmit.omitted})` : "none"}</p></section>
          </div>
          <section className="card" id="questions-list">
            <div className="filters">
              <label>Status <select value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
                <option value="all">All</option><option value="correct">Correct</option><option value="incorrect">Incorrect</option><option value="omitted">Omitted</option></select></label>
              <label>Rows <select value={rows} onChange={(e) => setRows(Number(e.target.value))}>{[10, 25, 50].map((n) => <option key={n}>{n}</option>)}</select></label>
            </div>
            <table className="data">
              <thead><tr><th>Status</th><th>Question ID</th><th>Subject</th><th>System</th><th>Topic</th><th>Time</th></tr></thead>
              <tbody>{list.map((qid) => {
                const q = bank.questions.find((x) => x.id === qid)!;
                const st = status(qid);
                return (
                  <Fragment key={qid}>
                    <tr onClick={() => setOpen(open === qid ? null : qid)} className="clickable">
                      <td className={`st ${st}`}>{st === "correct" ? "correct" : st === "incorrect" ? "incorrect" : "omitted"}</td>
                      <td>{qid}</td><td>{q.subject}</td><td>{q.system}</td><td>{q.topic}</td><td>{quiz.times[qid] ?? 0}s</td></tr>
                    {open === qid && (
                      <tr><td colSpan={6}>
                        <p className="stem">{q.stem}</p><p>Your answer: {quiz.answers[qid] ?? "none"}. Correct answer: {q.correctId}.</p>
                        <div className="explain"><p>{q.explanation}</p><h4>Educational objective</h4><p>{q.objective}</p></div></td></tr>)}
                  </Fragment>
                );
              })}</tbody>
            </table>
          </section>
        </>
      ) : (
        <>
          <section className="card overview">
            <Ring percent={s.percent} label="Correct" size={160} />
            <div className="grid4 grow">
              <Stat value={s.total} label="Total" /><Stat value={s.incorrect} label="Incorrect" tone="red" />
              <Stat value={s.correct} label="Correct" tone="green" /><Stat value={s.omitted} label="Omitted" tone="amber" />
            </div>
          </section>
          <section className="card"><h2>Answer changes</h2>
            <table className="data"><thead><tr><th></th><th>Final correct</th><th>Final incorrect</th></tr></thead><tbody>
              <tr><th>First correct</th><td>{m.cc}</td><td>{m.ci}</td></tr>
              <tr><th>First incorrect</th><td>{m.ic}</td><td>{m.ii}</td></tr></tbody></table></section>
          {[["By subject", subj], ["By system", sys]].map(([t, rs]) => (
            <section className="card" key={t as string}><h2>{t as string}</h2>
              <table className="data"><thead><tr><th>Name</th><th>Total</th><th>Correct</th><th>Incorrect</th><th>Omitted</th></tr></thead><tbody>
                {(rs as typeof subj).map((b) => <tr key={b.label}><td>{b.label}</td><td>{b.total}</td><td>{b.correct}</td><td>{b.incorrect}</td><td>{b.omitted}</td></tr>)}
                <tr className="totals"><td>Total</td><td>{s.total}</td><td>{s.correct}</td><td>{s.incorrect}</td><td>{s.omitted}</td></tr></tbody></table></section>))}
        </>
      )}
    </div>
  );
}
