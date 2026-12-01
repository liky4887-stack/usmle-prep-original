import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useApp } from "../domain/store";
import type { Quiz } from "../domain/types";

export function QuizRunner() {
  const { id } = useParams();
  const { state, setState, bank } = useApp();
  const quiz = state.quizzes.find((z) => z.id === id);
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const update = (f: (z: Quiz) => Quiz) =>
    setState((s) => ({ ...s, quizzes: s.quizzes.map((z) => (z.id === id ? f(z) : z)) }));

  const timed = quiz?.mode === "timed" && !quiz.submitted;
  useEffect(() => {
    if (!timed) return;
    const t = setInterval(() => {
      update((z) => {
        if (z.submitted || z.secondsLeft === null) return z;
        const left = z.secondsLeft - 1;
        return left <= 0 ? { ...z, secondsLeft: 0, submitted: true, submittedAt: Date.now() } : { ...z, secondsLeft: left };
      });
    }, 1000);
    return () => clearInterval(t);
  }, [timed, id]);

  if (!quiz) return <p>Quiz not found. <Link to="/generate">Generate one</Link>.</p>;
  if (quiz.submitted) return <Navigate to={`/review/${quiz.id}`} replace />;
  const q = bank.questions.find((x) => x.id === quiz.qids[idx]);
  if (!q) return <p>Question missing from bank.</p>;
  const answered = quiz.answers[q.id];
  const showExplain = quiz.mode === "tutor" && revealed[q.id];
  const mm = quiz.secondsLeft !== null ? `${Math.floor(quiz.secondsLeft / 60)}:${String(quiz.secondsLeft % 60).padStart(2, "0")}` : null;

  return (
    <div className="quiz">
      <header className="quiz-head">
        <strong>{quiz.title}</strong>
        <span>Question {idx + 1} of {quiz.qids.length}</span>
        {mm && <span className="timer" aria-label="time remaining">{mm}</span>}
        <button className={quiz.marked[q.id] ? "btn on" : "btn"} onClick={() => update((z) => ({ ...z, marked: { ...z.marked, [q.id]: !z.marked[q.id] } }))}>
          {quiz.marked[q.id] ? "Marked" : "Mark"}
        </button>
      </header>
      <div className="quiz-body">
        <section className="card">
          <p className="stem">{q.stem}</p>
          {q.provenance.fixture && <p className="tag">Test fixture</p>}
          <ul className="options">
            {q.options.map((o) => {
              const chosen = answered === o.id;
              const cls = showExplain ? (o.id === q.correctId ? "opt right" : chosen ? "opt wrong" : "opt") : chosen ? "opt chosen" : "opt";
              return (
                <li key={o.id}>
                  <button className={cls} disabled={showExplain} onClick={() => update((z) => ({ ...z, answers: { ...z.answers, [q.id]: o.id } }))}>
                    <b>{o.id}.</b> {o.text}
                  </button>
                </li>
              );
            })}
          </ul>
          {quiz.mode === "tutor" && !revealed[q.id] && (
            <button className="btn" disabled={!answered} onClick={() => setRevealed({ ...revealed, [q.id]: true })}>Submit answer</button>
          )}
          {showExplain && <div className="explain"><h3>Explanation</h3><p>{q.explanation}</p></div>}
          <div className="row">
            <button className="btn" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>Previous</button>
            <button className="btn" disabled={idx === quiz.qids.length - 1} onClick={() => setIdx(idx + 1)}>Next</button>
            <button className="btn primary" onClick={() => update((z) => ({ ...z, submitted: true, submittedAt: Date.now() }))}>End block</button>
          </div>
        </section>
        <aside className="navigator" aria-label="question navigator">
          {quiz.qids.map((qid, i) => (
            <button key={qid} className={`nav-dot${i === idx ? " current" : ""}${quiz.answers[qid] ? " done" : ""}${quiz.marked[qid] ? " flag" : ""}`}
              onClick={() => setIdx(i)}>{i + 1}</button>
          ))}
        </aside>
      </div>
    </div>
  );
}
