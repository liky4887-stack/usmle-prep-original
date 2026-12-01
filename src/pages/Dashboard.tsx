import { Link } from "react-router-dom";
import { useApp } from "../domain/store";
import { overall } from "../domain/engine";
import { Bar } from "../components/Bar";

export function Dashboard() {
  const { state, bank } = useApp();
  const o = overall(state, bank.questions);
  const used = new Set(state.quizzes.flatMap((z) => z.qids.filter((id) => z.answers[id] !== undefined)));
  const usagePct = bank.questions.length ? Math.round((used.size / bank.questions.length) * 100) : 0;
  const open = state.quizzes.filter((z) => !z.submitted);
  return (
    <div>
      <h1>Dashboard</h1>
      <div className="grid">
        <section className="card"><h2>Qbank usage</h2><Bar percent={usagePct} label="Qbank usage" />
          <p>{used.size} of {bank.questions.length} questions used ({usagePct}%)</p></section>
        <section className="card"><h2>Score</h2><div className="big">{o.attempted ? `${o.percent}%` : "n/a"}</div>
          <p>{o.correct} correct of {o.attempted} answered</p></section>
        <section className="card"><h2>Study progress</h2>
          <p>{state.quizzes.filter((z) => z.submitted).length} quizzes completed</p>
          <p>{state.notes.length} notes, {state.cards.length} flashcards</p></section>
        <section className="card"><h2>Continue</h2>
          {open.length === 0 ? <p>No quiz in progress.</p> : open.map((z) => (
            <p key={z.id}><Link to={`/quiz/${z.id}`}>{z.title}</Link> ({Object.keys(z.answers).length}/{z.qids.length} answered)</p>))}
          <Link className="btn" to="/generate">Generate quiz</Link>
        </section>
      </div>
    </div>
  );
}
