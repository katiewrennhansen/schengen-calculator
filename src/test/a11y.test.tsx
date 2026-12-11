import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import App from "@/App";
import { CalculatorForm } from "@/components/CalculatorForm/CalculatorForm.tsx";

const trips = [
  { id: "a", entry: "2026-01-05", exit: "2026-01-10" },
  { id: "b", entry: "2026-02-05", exit: "2026-02-10" },
];

function renderForm() {
  return render(
    <CalculatorForm
      trips={trips}
      result={null}
      onCalculate={vi.fn()}
      onReset={vi.fn()}
    />,
  );
}

describe("keyboard and screen reader support", () => {
  it("has banner, main and contentinfo landmarks", () => {
    render(<App />);
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("doesn't announce the intro information as an alert on load", () => {
    render(<App />);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("note")).toHaveTextContent(
      /important information/i,
    );
  });

  it("'Calculate now' moves focus to the calculator heading", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    render(<App />);
    // Wait for the calculator, which loads after the rest of the page.
    await screen.findByRole("button", { name: /add stay/i });
    fireEvent.click(screen.getByRole("button", { name: /calculate now/i }));
    expect(document.activeElement).toBe(
      screen.getByRole("heading", { name: /calculate stays/i }),
    );
  });

  it("adding a stay moves focus into its entry date", () => {
    renderForm();
    fireEvent.click(screen.getByRole("button", { name: /add stay/i }));
    // Focus lands on a date segment in the new (third) row.
    const focused = document.activeElement;
    expect(focused).toHaveAttribute("role", "spinbutton");
    expect(
      focused
        ?.closest("li")
        ?.contains(screen.getByRole("button", { name: "Remove stay 3" })),
    ).toBe(true);
  });

  it("removing a stay announces it and keeps focus on the form", () => {
    renderForm();
    fireEvent.click(screen.getByRole("button", { name: "Remove stay 1" }));
    expect(screen.getByRole("status")).toHaveTextContent("Stay 1 removed.");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: /add stay/i }),
    );
  });
});
