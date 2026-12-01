import { useState } from "react";
import { useApp } from "../domain/store";
import { isDone, overall } from "../domain/engine";

export function Leaderboard() {
  const { state, bank } = useApp();
  const [tab, setTab] = useState<"score" | "streak">("score");
  const o = overall(state, bank.questions);
  const days = new Set(state.quizzes.filter(isDone).map((z) => new Date(z.createdAt).toDateString()));
  let streak = 0;
  for (let d = new Date(); days.has(d.toDateString()); d.setDate(d.getDate() - 1)) streak++;
  return (
    <div>
      <div className="tabs center">
        <button className={tab === "score" ? "tab on" : "tab"} onClick={() => setTab("score")}>Score</button>
        <button className={tab === "streak" ? "tab on" : "tab"} onClick={() => setTab("streak")}>Streak</button>
      </div>
      <section className="card"><h2>You (local only)</h2>
        {tab === "score" ? <p>Score: <b>{o.attempted ? `${o.percent}%` : "n/a"}</b> over {o.attempted} answers</p> : <p>Current streak: <b>{streak}</b> day{streak === 1 ? "" : "s"}</p>}
        <p className="muted">There are no other users and no prizes. A shared leaderboard needs an opt-in backend that does not exist in this build.</p></section>
    </div>
  );
}
