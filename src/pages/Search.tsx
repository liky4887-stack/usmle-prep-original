import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../domain/store";
import { MAX_QUESTIONS_PER_QUIZ } from "../data/taxonomy";
import type { Question } from "../domain/types";

const SEARCH_MAX = 200;

export function Search() {
  const { bank } = useApp();
  const nav = useNavigate();
  const [text, setText] = useState("");
  const [res, setRes] = useState<Question[] | null>(null);
  function run() {
    const t = text.trim().toLowerCase();
    if (!t) return setRes([]);
    setRes(bank.questions.filter((q) => q.id.toLowerCase().includes(t) || q.stem.toLowerCase().includes(t) || q.topic.toLowerCase().includes(t)).slice(0, SEARCH_MAX));
  }
  return (
    <div>
      <section className="card">
        <h2>Search questions</h2>
        <div className="row">
          <input aria-label="Question ID or keywords" placeholder="Question ID or keywords" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && run()} />
          <button className="btn primary" onClick={run}>Search</button>
        </div>
        <div className="note"><p>Search returns at most {SEARCH_MAX} questions. Refine your criteria for more.</p>
          <p>Questions viewed through Search show their correct answers. To practice them unanswered, copy the IDs and start a custom quiz.</p></div>
      </section>
      {res && (
        <section className="card">
          <div className="row between"><h2>{res.length} results</h2>
            <button className="btn" disabled={!res.length} onClick={() => nav("/generate", { state: { ids: res.slice(0, MAX_QUESTIONS_PER_QUIZ).map((q) => q.id) } })}>Copy IDs to custom quiz</button></div>
          {res.map((q) => (
            <details key={q.id}><summary>{q.id} <span className="tag">{q.subject}</span> {q.stem}</summary>
              <p>Correct answer: {q.correctId}</p><p>{q.explanation}</p></details>))}
        </section>
      )}
    </div>
  );
}
