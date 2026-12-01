import { Link, useParams } from "react-router-dom";
import { useApp } from "../domain/store";
import { scoreQuiz } from "../domain/engine";

export function Review() {
  const { id } = useParams();
  const { state, bank } = useApp();
  const quiz = state.quizzes.find((z) => z.id === id);
  if (!quiz) return <p>Quiz not found.</p>;
  const s = scoreQuiz(quiz, bank.questions);
  return (
    <div>
      <h1>Results</h1>
      <section className="card">
        <div className="big">{s.percent}%</div>
        <p>{s.correct} correct, {s.incorrect} incorrect, {s.omitted} omitted of {s.total}</p>
        <Link className="btn" to="/generate">New quiz</Link> <Link className="btn" to="/performance">Performance</Link>
      </section>
      {quiz.qids.map((qid, i) => {
        const q = bank.questions.find((x) => x.id === qid);
        if (!q) return null;
        const a = quiz.answers[qid];
        const ok = a === q.correctId;
        return (
          <section className="card" key={qid}>
            <h3>{i + 1}. {a === undefined ? "Omitted" : ok ? "Correct" : "Incorrect"} <span className="tag">{q.subject} / {q.system}</span></h3>
            <p className="stem">{q.stem}</p>
            <p>Your answer: {a ?? "none"}. Correct answer: {q.correctId}.</p>
            <div className="explain"><p>{q.explanation}</p></div>
          </section>
        );
      })}
    </div>
  );
}
