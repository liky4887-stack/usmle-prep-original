import { Link } from "react-router-dom";
import { useApp } from "../domain/store";
import { isDone, overall } from "../domain/engine";
import { Ring, Stat } from "../components/Ring";

const today = () => new Date().toISOString().slice(0, 10);

export function Dashboard() {
  const { state, bank } = useApp();
  const o = overall(state, bank.questions);
  const [tab, setTab] = useTab();
  const t = today();
  const upcoming = state.tasks.filter((x) => !x.done && x.due >= t);
  const overdue = state.tasks.filter((x) => !x.done && x.due < t);
  const shown = tab === "upcoming" ? upcoming : overdue;
  const done = state.tasks.filter((x) => x.done).length;
  const planPct = state.tasks.length ? Math.round((done / state.tasks.length) * 100) : 0;
  const open = state.quizzes.filter((z) => z.status !== "completed");
  return (
    <div>
      <section className="hero card">
        <div><h1>Welcome back</h1><p>Here is an overview of your study progress.</p></div>
        <div className="datechip">{new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</div>
      </section>
      <div className="grid4">
        <Stat value={1} label="Enrolled courses" />
        <Stat value={0} label="Completed courses" tone="green" />
        <Stat value={o.attempted ? `${o.percent}%` : "n/a"} label="Total correct" tone="amber" />
        <Stat value={`${o.usedPercent}%`} label="Qbank used" tone="violet" />
      </div>
      <div className="split">
        <section className="card">
          <div className="row between"><h2>Study planner</h2><Link className="btn primary" to="/planner">View plan</Link></div>
          <div className="tabs">
            <button className={tab === "upcoming" ? "tab on" : "tab"} onClick={() => setTab("upcoming")}>Upcoming <span className="count">{upcoming.length}</span></button>
            <button className={tab === "overdue" ? "tab on" : "tab"} onClick={() => setTab("overdue")}>Overdue <span className="count bad">{overdue.length}</span></button>
          </div>
          {shown.length === 0 ? <p className="empty">Nothing here.</p> : <ul className="list">{shown.slice(0, 5).map((x) => <li key={x.id}>{x.title} <span className="tag">{x.due}</span></li>)}</ul>}
        </section>
        <section className="card center">
          <h2>Study progress</h2>
          <Ring percent={planPct} label="Complete" />
          <p>{done} / {state.tasks.length} planned tasks done</p>
        </section>
      </div>
      <div className="grid3">
        <section className="card"><h2>Qbank usage</h2><p>{o.used} of {bank.questions.length} questions used ({o.usedPercent}%)</p></section>
        <section className="card"><h2>Your score</h2><p>{o.correct} correct, {o.incorrect} incorrect, {o.omitted} omitted</p></section>
        <section className="card"><h2>Continue</h2>
          {open.length === 0 ? <p>No quiz in progress.</p> : open.slice(0, 3).map((z) => (
            <p key={z.id}><Link to={`/quiz/${z.id}`}>{z.name}</Link> ({Object.keys(z.answers).length}/{z.qids.length})</p>))}
          <Link className="btn" to="/generate">Generate quiz</Link>
        </section>
      </div>
      <p className="muted">{state.quizzes.filter(isDone).length} tests completed.</p>
    </div>
  );
}
import { useState } from "react";
function useTab() { return useState<"upcoming" | "overdue">("upcoming"); }
