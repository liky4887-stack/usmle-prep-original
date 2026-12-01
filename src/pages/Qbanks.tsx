import { Link } from "react-router-dom";
import { useApp } from "../domain/store";

export function Qbanks() {
  const { bank } = useApp();
  const subjects = new Map<string, number>();
  for (const q of bank.questions) subjects.set(q.subject, (subjects.get(q.subject) ?? 0) + 1);
  return (
    <div>
      <h1>Qbanks</h1>
      <section className="card">
        <h2>{bank.fixtureMode ? "Fixture bank (test data)" : "Main bank"}</h2>
        <p>{bank.questions.length} questions across {subjects.size} subjects.</p>
        <table><thead><tr><th>Subject</th><th>Questions</th></tr></thead>
          <tbody>{[...subjects.entries()].sort().map(([s, n]) => <tr key={s}><td>{s}</td><td>{n}</td></tr>)}</tbody></table>
        <Link className="btn" to="/generate">Generate quiz</Link>
      </section>
    </div>
  );
}
