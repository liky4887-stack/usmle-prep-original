import { useState } from "react";
import { useApp } from "../domain/store";

export function Flashcards() {
  const { state, setState } = useApp();
  const [tab, setTab] = useState<"browse" | "study">("browse");
  const [q, setQ] = useState("");
  const [deck, setDeck] = useState("");
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [target, setTarget] = useState("");
  const [flip, setFlip] = useState(false);
  const [i, setI] = useState(0);
  const cur = target || state.decks[0] || "";
  const cards = state.cards.filter((c) => c.deck === cur);
  const addDeck = () => { const d = deck.trim(); if (d && !state.decks.includes(d)) setState((s) => ({ ...s, decks: [...s.decks, d] })); setDeck(""); };
  const addCard = () => { if (!front.trim() || !back.trim()) return; setState((s) => ({ ...s, cards: [{ id: `c-${Date.now()}`, deck: cur, front, back, known: false }, ...s.cards] })); setFront(""); setBack(""); };
  const matches = state.cards.filter((c) => (c.front + c.back).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <div className="tabs">
        <button className={tab === "browse" ? "tab on" : "tab"} onClick={() => setTab("browse")}>Browse decks</button>
        <button className={tab === "study" ? "tab on" : "tab"} onClick={() => setTab("study")}>Study mode</button>
      </div>
      {tab === "browse" ? (
        <>
          <section className="card row">
            <input placeholder="Search flashcards" value={q} onChange={(e) => setQ(e.target.value)} />
            <input placeholder="New deck name" value={deck} onChange={(e) => setDeck(e.target.value)} />
            <button className="btn primary" onClick={addDeck}>Create deck</button>
          </section>
          <section className="card"><h2>Decks</h2>
            <label className="field">Deck <select value={cur} onChange={(e) => { setTarget(e.target.value); setI(0); }}>{state.decks.map((d) => <option key={d}>{d}</option>)}</select></label>
            <div className="row"><input placeholder="Front" value={front} onChange={(e) => setFront(e.target.value)} /><input placeholder="Back" value={back} onChange={(e) => setBack(e.target.value)} />
              <button className="btn" onClick={addCard}>Add card</button></div>
          </section>
          {(q ? matches : cards).length === 0 ? <p className="empty">No cards found.</p> : (
            <div className="grid3">{(q ? matches : cards).map((c) => (
              <section className="card" key={c.id}><b>{c.front}</b><p>{c.back}</p>
                <button className="btn danger" onClick={() => setState((s) => ({ ...s, cards: s.cards.filter((x) => x.id !== c.id) }))}>Delete</button></section>))}</div>)}
        </>
      ) : (
        <section className="card center">
          {cards.length === 0 ? <p className="empty">Add cards to study.</p> : (
            <>
              <button className="flipcard" aria-label="Flip card" onClick={() => setFlip(!flip)}>{flip ? cards[i % cards.length].back : cards[i % cards.length].front}</button>
              <p>Card {(i % cards.length) + 1} of {cards.length}</p>
              <div className="row"><button className="btn" onClick={() => { setI(i + 1); setFlip(false); }}>Next card</button></div>
            </>)}
        </section>
      )}
    </div>
  );
}
