import { Route, Routes, useLocation } from "react-router-dom";
import { useApp } from "./domain/store";
import { Sidebar, TopBar, MENU } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { GenerateQuiz } from "./pages/GenerateQuiz";
import { QuizRunner } from "./pages/QuizRunner";
import { Results } from "./pages/Results";
import { Previous } from "./pages/Previous";
import { Overall, Graphs, Peers } from "./pages/Performance";
import { Assessments, AssessmentReport, Predictor } from "./pages/Assessments";
import { Search } from "./pages/Search";
import { Flashcards } from "./pages/Flashcards";
import { Notes, Planner, Library, Courses } from "./pages/Study";
import { Leaderboard } from "./pages/Leaderboard";
import { Account, Support } from "./pages/Static";

const TITLES: Record<string, string> = { "/": "Dashboard", "/leaderboard": "Leaderboard" };
for (const g of MENU) for (const [l, to] of g.items ?? []) TITLES[to] = l;

export function App() {
  const { bank } = useApp();
  const loc = useLocation();
  const inQuiz = loc.pathname.startsWith("/quiz/");
  const title = TITLES[loc.pathname] ?? (loc.pathname.startsWith("/results/") ? "Results" : "StepForward");
  const routes = (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/courses" element={<Courses />} />
      <Route path="/previous" element={<Previous />} />
      <Route path="/generate" element={<GenerateQuiz />} />
      <Route path="/search" element={<Search />} />
      <Route path="/quiz/:id" element={<QuizRunner />} />
      <Route path="/results/:id" element={<Results />} />
      <Route path="/assessments" element={<Assessments />} />
      <Route path="/assessments/report" element={<AssessmentReport />} />
      <Route path="/assessments/predictor" element={<Predictor />} />
      <Route path="/performance" element={<Overall />} />
      <Route path="/performance/peers" element={<Peers />} />
      <Route path="/performance/graphs" element={<Graphs />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route path="/notes" element={<Notes />} />
      <Route path="/library" element={<Library />} />
      <Route path="/planner" element={<Planner />} />
      <Route path="/flashcards" element={<Flashcards />} />
      <Route path="/account" element={<Account />} />
      <Route path="/support" element={<Support />} />
      <Route path="*" element={<p>Page not found.</p>} />
    </Routes>
  );
  if (inQuiz) return routes; // the exam screen has its own full-window chrome
  return (
    <div className="shell">
      <Sidebar />
      <div className="content">
        <TopBar title={title} />
        <main className="main">
          {bank.fixtureMode && (
            <div className="banner" role="status">
              Test fixtures only. The question bank is empty; the items below are labelled test data, not medical content.
            </div>
          )}
          {routes}
        </main>
      </div>
    </div>
  );
}
