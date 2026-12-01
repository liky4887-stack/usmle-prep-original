import { NavLink, Route, Routes } from "react-router-dom";
import { useApp } from "./domain/store";
import { Dashboard } from "./pages/Dashboard";
import { Qbanks } from "./pages/Qbanks";
import { GenerateQuiz } from "./pages/GenerateQuiz";
import { QuizRunner } from "./pages/QuizRunner";
import { Review } from "./pages/Review";
import { Performance } from "./pages/Performance";
import { Assessments } from "./pages/Assessments";
import { Notes } from "./pages/Notes";
import { Flashcards } from "./pages/Flashcards";
import { Account, Support } from "./pages/Static";

const NAV: [string, string][] = [
  ["/", "Dashboard"], ["/qbanks", "Qbanks"], ["/generate", "Generate Quiz"],
  ["/assessments", "Self Assessments"], ["/performance", "Performance"],
  ["/notes", "Notes"], ["/flashcards", "Flashcards"], ["/account", "Account"], ["/support", "Support"],
];

export function App() {
  const { bank } = useApp();
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="logo">SF</span> StepForward</div>
        <nav>
          {NAV.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => (isActive ? "active" : "")}>{label}</NavLink>
          ))}
        </nav>
      </aside>
      <main className="main">
        {bank.fixtureMode && (
          <div className="banner" role="status">
            Test fixtures only. The question bank is empty; the items below are labelled test data, not medical content.
          </div>
        )}
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/qbanks" element={<Qbanks />} />
          <Route path="/generate" element={<GenerateQuiz />} />
          <Route path="/quiz/:id" element={<QuizRunner />} />
          <Route path="/review/:id" element={<Review />} />
          <Route path="/assessments" element={<Assessments />} />
          <Route path="/performance" element={<Performance />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/flashcards" element={<Flashcards />} />
          <Route path="/account" element={<Account />} />
          <Route path="/support" element={<Support />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </div>
  );
}
