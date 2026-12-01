import { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../domain/store";

export function Notes() {
  const { state, setState } = useApp();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const add = () => {
    if (!title.trim()) return;
    setState((s) => ({ ...s, notes: [{ id: `n-${Date.now()}`, title: title.trim(), body, updatedAt: Date.now() }, ...s.notes] }));
    setTitle(""); setBody("");
  };
  return (
    <div>
      <section className="card">
        <input placeholder="Note title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea placeholder="Write your note" value={body} onChange={(e) => setBody(e.target.value)} />
        <button className="btn primary" onClick={add}>Add note</button>
      </section>
      {state.notes.length === 0 && <p className="empty">No notes yet.</p>}
      {state.notes.map((n) => (
        <section className="card" key={n.id}><h3>{n.title}</h3><p>{n.body}</p>
          <button className="btn danger" onClick={() => setState((s) => ({ ...s, notes: s.notes.filter((x) => x.id !== n.id) }))}>Delete</button></section>
      ))}
    </div>
  );
}

export function Planner() {
  const { state, setState } = useApp();
  const [title, setTitle] = useState("");
  const [due, setDue] = useState(new Date().toISOString().slice(0, 10));
  const add = () => {
    if (!title.trim()) return;
    setState((s) => ({ ...s, tasks: [...s.tasks, { id: `t-${Date.now()}`, title: title.trim(), due, done: false }] }));
    setTitle("");
  };
  return (
    <div>
      <section className="card row">
        <input placeholder="Task" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input type="date" aria-label="Due date" value={due} onChange={(e) => setDue(e.target.value)} />
        <button className="btn primary" onClick={add}>Add task</button>
      </section>
      <section className="card">
        {state.tasks.length === 0 ? <p className="empty">No tasks planned.</p> : (
          <ul className="list">{state.tasks.slice().sort((a, b) => a.due.localeCompare(b.due)).map((t) => (
            <li key={t.id}><label className="check"><input type="checkbox" checked={t.done} onChange={() => setState((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)) }))} />
              <span className={t.done ? "done" : ""}>{t.title}</span></label> <span className="tag">{t.due}</span></li>))}</ul>)}
      </section>
    </div>
  );
}

export function Library() {
  return (
    <section className="card"><h2>Medical library</h2>
      <p>The library is empty. Add licensed or public-domain study material under <code>src/data</code> with a declared source and license; nothing is bundled.</p></section>
  );
}

export function Courses() {
  return (
    <section className="card"><h2>My courses</h2>
      <div className="coursecard"><b>Step 1 prep (original)</b><p>Quizzes, assessments, notes and flashcards.</p><Link className="btn primary" to="/generate">Open qbank</Link></div>
    </section>
  );
}
