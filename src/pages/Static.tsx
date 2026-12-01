import { useApp } from "../domain/store";
import { EMPTY } from "../domain/store";

export function Account() {
  const { setState, bank } = useApp();
  return (
    <section className="card"><h2>Profile and data</h2>
      <p>This build stores everything in your browser only. There are no logins or payments.</p>
      <p>Bank source: {bank.fixtureMode ? "test fixtures" : "reviewed content"} ({bank.questions.length} questions).</p>
      <button className="btn danger" onClick={() => { if (confirm("Delete all local study data?")) setState(() => EMPTY); }}>Reset local data</button>
    </section>
  );
}

export function Support() {
  return (
    <section className="card"><h2>Support</h2>
      <p>Report a problem by opening an issue in the project repository.</p><p>Educational use only. Not medical advice.</p></section>
  );
}
