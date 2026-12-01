import { useState } from "react";
import { useApp } from "../domain/store";

export function Flashcards() {
  const { state, setState } = useApp();
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  function add() {
    if (!front.trim() || !back.trim()) return;
    setState((s) => ({ ...s, cards: [{ id: `c-${Date.now()}`, front, back, known: false }, ...s.cards] }));
    setFront(""); setBack("");
  }
  return (
    <div>
      <h1>Flashcards</h1>
      <section className="card">
        <input placeholder="Front" value={front} onChange={(e) => setFront(e.target.value)} />
        <input placeholder="Back" value={back} onChange={(e) => setBack(e.target.value)} />
        <button className="btn" onClick={add}>Add card</button>
      </section>
      <div className="grid">
        {state.cards.map((c) => (
          <section className="card flash" key={c.id}>
            <button className="flip" onClick={() => setFlipped({ ...flipped, [c.id]: !flipped[c.id] })}>{flipped[c.id] ? c.back : c.front}</button>
            <label className="check"><input type="checkbox" checked={c.known} onChange={() => setState((s) => ({ ...s, cards: s.cards.map((x) => (x.id === c.id ? { ...x, known: !x.known } : x)) }))} /> Known</label>
            <button className="btn" onClick={() => setState((s) => ({ ...s, cards: s.cards.filter((x) => x.id !== c.id) }))}>Delete</button>
          </section>
        ))}
      </div>
    </div>
  );
}
