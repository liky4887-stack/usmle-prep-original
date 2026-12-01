import { useApp } from "../domain/store";
import { overall, performanceBy, type Bucket } from "../domain/engine";
import { Bar } from "../components/Bar";

function Table({ title, rows }: { title: string; rows: Bucket[] }) {
  return (
    <section className="card"><h2>{title}</h2>
      {rows.length === 0 ? <p>No data yet.</p> : rows.map((r) => (
        <div key={r.label} className="perf-row"><span>{r.label}</span><Bar percent={r.percent} label={r.label} /><span>{r.percent}% ({r.correct}/{r.attempted})</span></div>))}
    </section>
  );
}

export function Performance() {
  const { state, bank } = useApp();
  const o = overall(state, bank.questions);
  return (
    <div>
      <h1>Performance</h1>
      <section className="card"><h2>Overall</h2><div className="big">{o.attempted ? `${o.percent}%` : "n/a"}</div><p>{o.correct} of {o.attempted} correct</p></section>
      <Table title="By subject" rows={performanceBy(state, bank.questions, "subject")} />
      <Table title="By system" rows={performanceBy(state, bank.questions, "system")} />
    </div>
  );
}
