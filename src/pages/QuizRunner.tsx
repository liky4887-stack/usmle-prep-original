import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useApp } from "../domain/store";
import { Modal } from "../components/Ring";
import type { Quiz } from "../domain/types";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function Calculator({ onClose }: { onClose: () => void }) {
  const [disp, setDisp] = useState("0");
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [fresh, setFresh] = useState(true);
  const apply = (a: number, b: number, o: string) => (o === "+" ? a + b : o === "-" ? a - b : o === "*" ? a * b : b === 0 ? NaN : a / b);
  const digit = (d: string) => { setDisp(fresh || disp === "0" ? d : disp + d); setFresh(false); };
  const oper = (o: string) => { const v = Number(disp); setAcc(acc !== null && op && !fresh ? apply(acc, v, op) : v); if (acc !== null && op && !fresh) setDisp(String(apply(acc, v, op))); setOp(o); setFresh(true); };
  const eq = () => { if (acc !== null && op) { setDisp(String(apply(acc, Number(disp), op))); setAcc(null); setOp(null); setFresh(true); } };
  return (
    <div className="float calc" role="dialog" aria-label="Calculator">
      <div className="row between"><b>Calculator</b><button onClick={onClose} aria-label="Close calculator">x</button></div>
      <output className="disp">{disp}</output>
      <div className="keys">
        {["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "0", ".", "=", "+"].map((k) => (
          <button key={k} onClick={() => (k === "=" ? eq() : "+-*/".includes(k) ? oper(k) : k === "." ? (disp.includes(".") ? null : digit(".")) : digit(k))}>{k}</button>))}
        <button className="wide" onClick={() => { setDisp("0"); setAcc(null); setOp(null); setFresh(true); }}>Clear</button>
      </div>
    </div>
  );
}

export function QuizRunner() {
  const { id } = useParams();
  const nav = useNavigate();
  const { state, updateQuiz, bank } = useApp();
  const quiz = state.quizzes.find((z) => z.id === id);
  const [navOpen, setNavOpen] = useState(true);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [panel, setPanel] = useState<null | "labs" | "notes" | "calc" | "settings">(null);
  const [note, setNote] = useState("");
  const [big, setBig] = useState(false);
  const live = !!quiz && quiz.status !== "completed" && quiz.status !== "suspended";
  const upd = (f: (z: Quiz) => Quiz) => id && updateQuiz(id, f);
  const curId = useRef<string | undefined>(undefined);
  curId.current = quiz?.qids[quiz.idx];

  // opening a saved/suspended quiz resumes it
  useEffect(() => { if (quiz && quiz.status === "suspended") upd((z) => ({ ...z, status: "saved" })); }, [id]);
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => upd((z) => {
      if (z.status === "completed") return z;
      const times = curId.current ? { ...z.times, [curId.current]: (z.times[curId.current] ?? 0) + 1 } : z.times;
      const left = z.secondsLeft === null ? null : z.secondsLeft - 1;
      if (left !== null && left <= 0) return { ...z, times, elapsed: z.elapsed + 1, secondsLeft: 0, status: "completed" };
      return { ...z, times, elapsed: z.elapsed + 1, secondsLeft: left };
    }), 1000);
    return () => clearInterval(t);
  }, [live, id]);

  if (!quiz) return <p className="main">Quiz not found. <Link to="/generate">Generate one</Link>.</p>;
  if (quiz.status === "completed") return <Navigate to={`/results/${quiz.id}`} replace />;
  const q = bank.questions.find((x) => x.id === quiz.qids[quiz.idx]);
  if (!q) return <p className="main">Question missing from bank.</p>;
  const chosen = quiz.answers[q.id];
  const locked = !!quiz.locked[q.id];
  const verdict = quiz.mode === "tutor" && locked;
  const go = (i: number) => upd((z) => ({ ...z, idx: Math.max(0, Math.min(z.qids.length - 1, i)) }));
  const pick = (oid: string) => {
    if (verdict) return;
    upd((z) => {
      const hist = z.changes[q.id] ?? [];
      const prev = z.answers[q.id];
      return { ...z, answers: { ...z.answers, [q.id]: oid }, changes: prev === oid ? z.changes : { ...z.changes, [q.id]: [...hist, oid] } };
    });
  };
  const dotCls = (qid: string, i: number) => {
    const qq = bank.questions.find((x) => x.id === qid)!;
    const a = quiz.answers[qid];
    const mark = quiz.mode === "tutor" && quiz.locked[qid] ? (a === qq.correctId ? " right" : " wrong") : a ? " answered" : "";
    return `dot${i === quiz.idx ? " current" : ""}${mark}${quiz.marked[qid] ? " flag" : ""}`;
  };
  const shown = quiz.timed && quiz.secondsLeft !== null ? fmt(quiz.secondsLeft) : fmt(quiz.elapsed);

  return (
    <div className={`examscreen${big ? " big" : ""}`}>
      <header className="examtop">
        <button className="tbtn" aria-label="Toggle navigator" onClick={() => setNavOpen(!navOpen)}>Menu</button>
        <div className="pos"><b>Item {quiz.idx + 1} of {quiz.qids.length}</b><small>Question ID: {q.id}</small></div>
        <button className={`tbtn${quiz.marked[q.id] ? " on" : ""}`} onClick={() => upd((z) => ({ ...z, marked: { ...z.marked, [q.id]: !z.marked[q.id] } }))}>{quiz.marked[q.id] ? "Marked" : "Mark"}</button>
        <button className="tbtn" disabled={quiz.idx === 0} onClick={() => go(quiz.idx - 1)}>Previous</button>
        <button className="tbtn" disabled={quiz.idx === quiz.qids.length - 1} onClick={() => go(quiz.idx + 1)}>Next</button>
        <div className="grow" />
        <button className="tbtn" onClick={() => (document.fullscreenElement ? document.exitFullscreen?.() : document.documentElement.requestFullscreen?.())}>Full screen</button>
        <button className="tbtn" onClick={() => setPanel(panel === "labs" ? null : "labs")}>Lab values</button>
        <button className="tbtn" onClick={() => setPanel(panel === "notes" ? null : "notes")}>Notes</button>
        <button className="tbtn" onClick={() => setPanel(panel === "calc" ? null : "calc")}>Calculator</button>
        <button className="tbtn" onClick={() => setPanel(panel === "settings" ? null : "settings")}>Settings</button>
      </header>
      <div className="examwrap">
        {navOpen && (
          <nav className="itemnav" aria-label="Item navigator">
            {quiz.qids.map((qid, i) => (
              <button key={qid} className={dotCls(qid, i)} onClick={() => go(i)}>
                <span className="mk">{quiz.mode === "tutor" && quiz.locked[qid] ? (quiz.answers[qid] === bank.questions.find((x) => x.id === qid)!.correctId ? "✓" : "✗") : ""}</span>{i + 1}
              </button>))}
          </nav>
        )}
        <section className="stemarea">
          {q.provenance.fixture && <span className="tag">Test fixture</span>}
          <p className="stem">{q.stem}</p>
          <ul className="options">
            {q.options.map((o) => {
              const right = verdict && o.id === q.correctId;
              const wrong = verdict && chosen === o.id && o.id !== q.correctId;
              return (
                <li key={o.id}>
                  <label className={`opt${chosen === o.id ? " chosen" : ""}${right ? " right" : ""}${wrong ? " wrong" : ""}`}>
                    <input type="radio" name={`q-${q.id}`} checked={chosen === o.id} disabled={verdict} onChange={() => pick(o.id)} />
                    <b>{o.id}.</b> {o.text}{right && <span className="vm"> &#10003;</span>}{wrong && <span className="vm"> &#10007;</span>}
                  </label>
                </li>
              );
            })}
          </ul>
          {quiz.mode === "tutor" && !locked && (
            <button className="btn primary" disabled={!chosen} onClick={() => upd((z) => ({ ...z, locked: { ...z.locked, [q.id]: true } }))}>Submit</button>
          )}
          {verdict && (
            <div className="verdict">
              <div className={`vcard ${chosen === q.correctId ? "ok" : "no"}`}>
                <b>{chosen === q.correctId ? "Correct" : "Incorrect"}</b>
                <span>The correct answer is: {q.correctId}</span>
                <span>Time taken: {quiz.times[q.id] ?? 0}s</span>
              </div>
              <div className="explain"><h3>Explanation</h3><p>{q.explanation}</p>
                {q.distractorNotes && Object.entries(q.distractorNotes).map(([k, v]) => <p key={k}>{v}</p>)}
                <h4>Educational objective</h4><p>{q.objective}</p></div>
              <div className="meta"><span>Subject: {q.subject}</span><span>System: {q.system}</span><span>Topic: {q.topic}</span></div>
            </div>
          )}
        </section>
      </div>
      <footer className="examfoot">
        <span>Block time: <b>{shown}</b></span>
        <span className="pill sm">{quiz.mode === "tutor" ? "Tutor" : "Exam"}</span>
        {quiz.timed && <span className="pill sm">Timed</span>}
        <div className="grow" />
        <button className="tbtn" onClick={() => { upd((z) => ({ ...z, status: "suspended" })); nav("/previous"); }}>Suspend</button>
        <button className="tbtn stop" onClick={() => setConfirmEnd(true)}>End block</button>
      </footer>
      {panel === "calc" && <Calculator onClose={() => setPanel(null)} />}
      {panel === "notes" && (
        <div className="float notepanel" role="dialog" aria-label="Notes">
          <b>Notes</b><textarea aria-label="Note text" value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="row"><button className="btn" onClick={() => setPanel(null)}>Save and close</button></div>
        </div>
      )}
      {panel === "labs" && (
        <aside className="drawer" aria-label="Lab values">
          <div className="row between"><b>Lab values</b><button onClick={() => setPanel(null)} aria-label="Close lab values">x</button></div>
          <input placeholder="Search values" aria-label="Search lab values" />
          <p className="muted">The reference table is not loaded. Add a licensed or public-domain reference dataset to src/data to fill this drawer.</p>
        </aside>
      )}
      {panel === "settings" && (
        <aside className="drawer" aria-label="Settings">
          <div className="row between"><b>Settings</b><button onClick={() => setPanel(null)} aria-label="Close settings">x</button></div>
          <label className="check"><input type="checkbox" checked={big} onChange={(e) => setBig(e.target.checked)} /> Larger text</label>
        </aside>
      )}
      {confirmEnd && (
        <Modal title="End quiz?" onClose={() => setConfirmEnd(false)}>
          <p>{quiz.qids.length - Object.keys(quiz.answers).length} questions are unanswered. Ending the block scores the quiz.</p>
          <div className="row"><button className="btn" onClick={() => setConfirmEnd(false)}>Cancel</button>
            <button className="btn primary" onClick={() => { upd((z) => ({ ...z, status: "completed" })); nav(`/results/${quiz.id}`); }}>End block</button></div>
        </Modal>
      )}
    </div>
  );
}
