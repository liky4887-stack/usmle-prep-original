import { useState } from "react";
import { useApp } from "../domain/store";
import { breakdown, isDone, overall, scoreQuiz } from "../domain/engine";
import { Bar, Ring, Stat } from "../components/Ring";
import type { Bucket } from "../domain/engine";

function Table({ title, rows }: { title: string; rows: Bucket[] }) {
  return (
    <section className="card"><h2>{title}</h2>
      {rows.length === 0 ? <p className="empty">No data yet.</p> : rows.map((r) => (
        <div key={r.label} className="perf-row"><span>{r.label}</span><Bar percent={r.percent} label={r.label} /><span>{r.percent}% ({r.correct}/{r.attempted})</span></div>))}
    </section>
  );
}

export function Overall() {
  const { state, bank } = useApp();
  const [view, setView] = useState<"overall" | "analysis">("overall");
  const o = overall(state, bank.questions);
  const c = (s: string) => state.quizzes.filter((z) => z.status === s).length;
  return (
    <div>
      <div className="tabs center">
        <button className={view === "overall" ? "tab on" : "tab"} onClick={() => setView("overall")}>Overall</button>
        <button className={view === "analysis" ? "tab on" : "tab"} onClick={() => setView("analysis")}>Analysis</button>
      </div>
      <label className="field">Filter by QBank<select><option>{bank.fixtureMode ? "Fixture bank (test data)" : "Main bank"}</option></select></label>
      {view === "overall" ? (
        <>
          <div className="grid3">
            <Stat value={state.quizzes.length} label="Total tests" />
            <Stat value={c("completed")} label="Tests completed" tone="green" />
            <Stat value={c("suspended")} label="Tests suspended" tone="red" />
          </div>
          <div className="split">
            <section className="card"><h2>Qbank usage</h2><p className="muted">Counts each unique question ID once, even if repeated</p>
              <div className="row"><Ring percent={Math.round(o.usedPercent)} label="Used" />
                <div><p>Total questions: <b>{bank.questions.length}</b></p><p>Used questions: <b>{o.used}</b></p></div></div></section>
            <section className="card"><h2>Your score</h2><p className="muted">Counts every answer attempt, so repeated attempts count</p>
              <div className="grid3"><Stat value={o.correct} label="Total correct" tone="green" /><Stat value={o.incorrect} label="Total incorrect" tone="red" /><Stat value={o.omitted} label="Total omitted" tone="amber" /></div></section>
          </div>
        </>
      ) : (
        <>
          <Table title="By subject" rows={breakdown(state.quizzes, bank.questions, "subject")} />
          <Table title="By system" rows={breakdown(state.quizzes, bank.questions, "system")} />
          <Table title="By topic" rows={breakdown(state.quizzes, bank.questions, "topic")} />
        </>
      )}
    </div>
  );
}

export function Graphs() {
  const { state, bank } = useApp();
  const done = state.quizzes.filter(isDone).sort((a, b) => a.createdAt - b.createdAt).slice(-12);
  const pts = done.map((z) => scoreQuiz(z, bank.questions).percent);
  const W = 520, H = 180;
  return (
    <section className="card"><h2>Score by test (latest 12)</h2>
      {pts.length === 0 ? <p className="empty">Complete a test to see your trend.</p> : (
        <svg width={W} height={H + 20} role="img" aria-label="score trend">
          {pts.map((p, i) => {
            const bw = W / pts.length - 8;
            return <g key={i}><rect x={i * (bw + 8)} y={H - (p / 100) * H} width={bw} height={(p / 100) * H} fill="var(--brand)" rx="4" />
              <text x={i * (bw + 8) + bw / 2} y={H + 14} fontSize="10" textAnchor="middle">{p}%</text></g>;
          })}
        </svg>)}
    </section>
  );
}

export function Peers() {
  return (
    <section className="card"><h2>Peer ranking</h2>
      <p>This build keeps all data on your device, so there is no peer pool to compare against. A peer average needs an opt-in shared backend; that is planned, not built.</p></section>
  );
}
