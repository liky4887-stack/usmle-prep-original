import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../domain/store";
import { scoreQuiz } from "../domain/engine";
import { Bar, Modal, Stat } from "../components/Ring";
import type { Quiz, Status } from "../domain/types";

export function Previous() {
  const { state, setState, updateQuiz, bank } = useApp();
  const [size, setSize] = useState(5);
  const [status, setStatus] = useState<"all" | Status>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [renaming, setRenaming] = useState<Quiz | null>(null);
  const [newName, setNewName] = useState("");
  const rows = useMemo(() => state.quizzes.filter((z) => (status === "all" || z.status === status) && z.name.toLowerCase().includes(q.toLowerCase())),
    [state.quizzes, status, q]);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const cur = Math.min(page, pages - 1);
  const shown = rows.slice(cur * size, cur * size + size);
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d; });
  const countOn = (d: Date) => state.quizzes.filter((z) => new Date(z.createdAt).toDateString() === d.toDateString()).length;
  const c = (s: Status) => state.quizzes.filter((z) => z.status === s).length;

  return (
    <div>
      <div className="strip" aria-label="recent days">
        {days.map((d) => <div key={d.toISOString()} className="day"><span>{d.toLocaleDateString(undefined, { weekday: "short" })}</span><b>{d.getDate()}</b><small>{countOn(d)}</small></div>)}
      </div>
      <div className="grid3">
        <Stat value={state.quizzes.length} label="Saved tests" />
        <Stat value={c("completed")} label="Completed" tone="green" />
        <Stat value={c("suspended")} label="Suspended" tone="amber" />
      </div>
      <section className="card filters">
        <label>Show entries <select value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(0); }}>{[5, 10, 25].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label>Status <select value={status} onChange={(e) => { setStatus(e.target.value as "all" | Status); setPage(0); }}>
          <option value="all">All</option><option value="saved">Saved</option><option value="suspended">Suspended</option><option value="completed">Completed</option></select></label>
        <label>Search <input placeholder="Search quizzes..." value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} /></label>
      </section>
      <table className="data">
        <thead><tr><th>Name</th><th>Score</th><th>Date</th><th>Mode</th><th>Status</th><th>Qs</th><th>Actions</th></tr></thead>
        <tbody>
          {shown.length === 0 && <tr><td colSpan={7}>No tests yet.</td></tr>}
          {shown.map((z) => {
            const s = scoreQuiz(z, bank.questions);
            const done = z.status === "completed";
            return (
              <tr key={z.id}>
                <td>{z.name}<div className="row-actions">
                  <button aria-label={`Rename ${z.name}`} onClick={() => { setRenaming(z); setNewName(z.name); }}>Rename</button>
                  <button aria-label={`Delete ${z.name}`} className="danger" onClick={() => setState((st) => ({ ...st, quizzes: st.quizzes.filter((x) => x.id !== z.id) }))}>Delete</button></div></td>
                <td>{done ? <><b>{s.percent}%</b><Bar percent={s.percent} /></> : "-"}</td>
                <td>{new Date(z.createdAt).toLocaleDateString()}</td>
                <td><span className="pill sm">{z.mode === "tutor" ? "Tutor" : "Exam"}{z.timed ? " + timed" : ""}</span></td>
                <td><span className={`pill sm ${z.status}`}>{z.status}</span></td>
                <td>{z.qids.length}</td>
                <td>{done ? <Link className="btn" to={`/results/${z.id}`}>Results</Link> : <Link className="btn primary" to={`/quiz/${z.id}`} onClick={() => updateQuiz(z.id, (x) => ({ ...x, status: "saved" }))}>Continue</Link>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="row">
        <button className="btn" disabled={cur === 0} onClick={() => setPage(cur - 1)}>Prev</button>
        <span>Page {cur + 1} of {pages}</span>
        <button className="btn" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}>Next</button>
      </div>
      {renaming && (
        <Modal title="Rename quiz" onClose={() => setRenaming(null)}>
          <input aria-label="New name" value={newName} onChange={(e) => setNewName(e.target.value)} />
          <div className="row"><button className="btn" onClick={() => setRenaming(null)}>Cancel</button>
            <button className="btn primary" onClick={() => { if (newName.trim()) updateQuiz(renaming.id, (x) => ({ ...x, name: newName.trim() })); setRenaming(null); }}>Save</button></div>
        </Modal>
      )}
    </div>
  );
}
