import { useState } from "react";
import { useApp } from "../domain/store";

export function Notes() {
  const { state, setState } = useApp();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  function add() {
    if (!title.trim()) return;
    setState((s) => ({ ...s, notes: [{ id: `n-${Date.now()}`, title: title.trim(), body, updatedAt: Date.now() }, ...s.notes] }));
    setTitle(""); setBody("");
  }
  return (
    <div>
      <h1>Notes</h1>
      <section className="card">
        <input placeholder="Note title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea placeholder="Write your note" value={body} onChange={(e) => setBody(e.target.value)} />
        <button className="btn" onClick={add}>Add note</button>
      </section>
      {state.notes.map((n) => (
        <section className="card" key={n.id}><h3>{n.title}</h3><p>{n.body}</p>
          <button className="btn" onClick={() => setState((s) => ({ ...s, notes: s.notes.filter((x) => x.id !== n.id) }))}>Delete</button></section>
      ))}
    </div>
  );
}
