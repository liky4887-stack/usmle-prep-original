import { fireEvent, render, screen } from "@testing-library/react";
import { HashRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { AppProvider } from "./domain/store";

function mount() {
  window.location.hash = "#/";
  return render(<HashRouter><AppProvider><App /></AppProvider></HashRouter>);
}

describe("app flow on fixtures", () => {
  it("shows the fixture banner and the main navigation", () => {
    mount();
    expect(screen.getByRole("status").textContent).toMatch(/Test fixtures only/);
    for (const l of ["Dashboard", "Qbanks", "Generate Quiz", "Self Assessments", "Performance", "Notes", "Flashcards"])
      expect(screen.getAllByText(l).length).toBeGreaterThan(0);
  });
  it("generates a tutor quiz, answers, sees the explanation, ends and gets results", () => {
    mount();
    fireEvent.click(screen.getByRole("link", { name: "Generate Quiz" }));
    fireEvent.click(screen.getByRole("button", { name: "Start quiz" }));
    expect(screen.getByText(/Question 1 of 5/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /A\. Fixture option A/ }));
    fireEvent.click(screen.getByRole("button", { name: "Submit answer" }));
    expect(screen.getByText("Explanation")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "End block" }));
    expect(screen.getByText("Results")).toBeTruthy();
  });
  it("adds a note and a flashcard", () => {
    mount();
    fireEvent.click(screen.getByRole("link", { name: "Notes" }));
    fireEvent.change(screen.getByPlaceholderText("Note title"), { target: { value: "Plan" } });
    fireEvent.click(screen.getByRole("button", { name: "Add note" }));
    expect(screen.getByText("Plan")).toBeTruthy();
    fireEvent.click(screen.getByRole("link", { name: "Flashcards" }));
    fireEvent.change(screen.getByPlaceholderText("Front"), { target: { value: "f" } });
    fireEvent.change(screen.getByPlaceholderText("Back"), { target: { value: "b" } });
    fireEvent.click(screen.getByRole("button", { name: "Add card" }));
    expect(screen.getByText("f")).toBeTruthy();
  });
});
