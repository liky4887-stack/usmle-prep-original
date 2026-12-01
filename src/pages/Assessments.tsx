import { useNavigate } from "react-router-dom";
import { useApp } from "../domain/store";
import { generateQuiz } from "../domain/engine";

export function Assessments() {
  const { state, setState, bank } = useApp();
  const nav = useNavigate();
  const done = state.quizzes.filter((z) => z.kind === "assessment" && z.submitted);
  function start() {
    const z = generateQuiz(bank.questions, { subjects: [], systems: [], pool: "all", count: 10, mode: "timed" }, state.quizzes, Math.random, Date.now(), "assessment");
    if (!z) return;
    setState((s) => ({ ...s, quizzes: [z, ...s.quizzes] }));
    nav(`/quiz/${z.id}`);
  }
  return (
    <div>
      <h1>Self Assessments</h1>
      <section className="card">
        <p>A fixed-length timed block drawn across all subjects.</p>
        <button className="btn primary" disabled={bank.questions.length === 0} onClick={start}>Start assessment</button>
      </section>
      <section className="card"><h2>History</h2>
        {done.length === 0 ? <p>No assessments taken yet.</p> : <ul>{done.map((z) => <li key={z.id}><a href={`#/review/${z.id}`}>{new Date(z.createdAt).toLocaleString()}</a></li>)}</ul>}
      </section>
    </div>
  );
}
