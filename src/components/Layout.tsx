import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

interface Group { label: string; to?: string; items?: [string, string][] }
export const MENU: Group[] = [
  { label: "Welcome", to: "/" },
  { label: "Courses", items: [["My Courses", "/courses"]] },
  { label: "Qbanks", items: [["Previous Tests", "/previous"], ["Generate Quiz", "/generate"], ["Search", "/search"]] },
  { label: "Self Assessments", items: [["Assessments", "/assessments"], ["Report", "/assessments/report"], ["Score Predictor", "/assessments/predictor"]] },
  { label: "Performance", items: [["Overall", "/performance"], ["Peer Ranking", "/performance/peers"], ["Graphs", "/performance/graphs"]] },
  { label: "Leaderboard", to: "/leaderboard" },
  { label: "Notes and Study", items: [["Notes", "/notes"], ["Medical Library", "/library"], ["Study Planner", "/planner"]] },
  { label: "Flashcards", items: [["My Decks", "/flashcards"]] },
  { label: "Account", items: [["Profile and data", "/account"], ["Support", "/support"]] },
];

export function Sidebar() {
  const loc = useLocation();
  const [open, setOpen] = useState<Record<string, boolean>>({});
  return (
    <aside className="sidebar">
      <div className="brand"><span className="logo">SF</span><span>StepForward</span></div>
      <nav aria-label="Main">
        {MENU.map((g) => {
          if (g.to) return <NavLink key={g.label} to={g.to} end className={({ isActive }) => `nav-top${isActive ? " active" : ""}`}>{g.label}</NavLink>;
          const inside = g.items!.some(([, to]) => loc.pathname === to);
          const isOpen = open[g.label] ?? inside;
          return (
            <div key={g.label} className={`nav-group${isOpen ? " open" : ""}`}>
              <button className="nav-top" aria-expanded={isOpen} onClick={() => setOpen({ ...open, [g.label]: !isOpen })}>
                {g.label}<span className="chev">{isOpen ? "\u25B4" : "\u25BE"}</span>
              </button>
              {isOpen && g.items!.map(([l, to]) => (
                <NavLink key={to} to={to} end className={({ isActive }) => `nav-sub${isActive ? " active" : ""}`}>{l}</NavLink>
              ))}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}

export function TopBar({ title }: { title: string }) {
  return (
    <header className="topbar">
      <h2>{title}</h2>
      <div className="grow" />
      <span className="chip">Local profile</span>
      <span className="avatar" aria-hidden>S</span>
    </header>
  );
}
