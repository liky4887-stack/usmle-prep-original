import { fireEvent, render, screen } from "@testing-library/react";
import { HashRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { AppProvider } from "./domain/store";

function mount() {
  window.location.hash = "#/";
  return render(<HashRouter><AppProvider><App /></AppProvider></HashRouter>);
}
const open = (group: string, sub: string) => {
  const g = screen.getByRole("button", { name: new RegExp(`^${group}`) });
  if (g.getAttribute("aria-expanded") !== "true") fireEvent.click(g);
  fireEvent.click(screen.getByRole("link", { name: sub }));
};

describe("app flow on fixtures", () => {
  it("shows the fixture banner and the menu groups", () => {
    mount();
    expect(screen.getByRole("status").textContent).toMatch(/Test fixtures only/);
    for (const l of ["Courses", "Qbanks", "Self Assessments", "Performance", "Notes and Study", "Flashcards"])
      expect(screen.getByRole("button", { name: new RegExp(`^${l}`) })).toBeTruthy();
  });
  it("tutor flow: generate, answer, verdict, end block, results with analysis tab", () => {
    mount();
    open("Qbanks", "Generate Quiz");
    fireEvent.click(screen.getByRole("button", { name: "Generate test" }));
    expect(screen.getByText(/Item 1 of 5/)).toBeTruthy();
    fireEvent.click(screen.getAllByRole("radio")[0]);
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(screen.getByText("Explanation")).toBeTruthy();
    expect(screen.getByText(/The correct answer is/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "End block" }));
    fireEvent.click(screen.getAllByRole("button", { name: "End block" }).pop()!);
    expect(screen.getByText("Test Results")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Test Analysis" }));
    expect(screen.getByText("Answer changes")).toBeTruthy();
  });
  it("exam mode shows no verdict until the end", () => {
    mount();
    open("Qbanks", "Generate Quiz");
    fireEvent.click(screen.getByRole("button", { name: /Exam mode/ }));
    fireEvent.click(screen.getByRole("button", { name: "Generate test" }));
    fireEvent.click(screen.getAllByRole("radio")[0]);
    expect(screen.queryByRole("button", { name: "Submit" })).toBeNull();
    expect(screen.queryByText("Explanation")).toBeNull();
  });
  it("suspend then continue from Previous Tests, and rename", () => {
    mount();
    open("Qbanks", "Generate Quiz");
    fireEvent.click(screen.getByRole("button", { name: "Generate test" }));
    fireEvent.click(screen.getByRole("button", { name: "Suspend" }));
    expect(screen.getAllByText("suspended").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: /^Rename/ }));
    fireEvent.change(screen.getByLabelText("New name"), { target: { value: "Renamed run" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Renamed run")).toBeTruthy();
    fireEvent.click(screen.getByRole("link", { name: "Continue" }));
    expect(screen.getByText(/Item 1 of 5/)).toBeTruthy();
  });
  it("adds a note, a deck card and a planner task", () => {
    mount();
    open("Notes and Study", "Notes");
    fireEvent.change(screen.getByPlaceholderText("Note title"), { target: { value: "Plan" } });
    fireEvent.click(screen.getByRole("button", { name: "Add note" }));
    expect(screen.getByText("Plan")).toBeTruthy();
    open("Flashcards", "My Decks");
    fireEvent.change(screen.getByPlaceholderText("Front"), { target: { value: "f" } });
    fireEvent.change(screen.getByPlaceholderText("Back"), { target: { value: "b" } });
    fireEvent.click(screen.getByRole("button", { name: "Add card" }));
    expect(screen.getByText("f")).toBeTruthy();
    open("Notes and Study", "Study Planner");
    fireEvent.change(screen.getByPlaceholderText("Task"), { target: { value: "Read" } });
    fireEvent.click(screen.getByRole("button", { name: "Add task" }));
    expect(screen.getByText("Read")).toBeTruthy();
  });
});
