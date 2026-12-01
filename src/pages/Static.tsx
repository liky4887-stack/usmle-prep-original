import { useApp } from "../domain/store";

export function Account() {
  const { setState, bank } = useApp();
  return (
    <div>
      <h1>Account</h1>
      <section className="card">
        <p>This build stores everything in your browser only. There are no logins or payments.</p>
        <p>Bank source: {bank.fixtureMode ? "test fixtures" : "reviewed content"} ({bank.questions.length} questions).</p>
        <button className="btn" onClick={() => { if (confirm("Delete all local study data?")) setState(() => ({ quizzes: [], notes: [], cards: [] })); }}>Reset local data</button>
      </section>
    </div>
  );
}

export function Support() {
  return (
    <div>
      <h1>Support</h1>
      <section className="card">
        <p>Report a problem by opening an issue in the project repository.</p>
        <p>Educational use only. Not medical advice.</p>
      </section>
    </div>
  );
}
