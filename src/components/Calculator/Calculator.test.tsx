import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MAX_DAYS } from "@/utils/schengen.ts";

import { Calculator } from "./Calculator.tsx";

describe("Calculator", () => {
  it("shows a placeholder, then loads the calculator", async () => {
    render(<Calculator />);

    expect(
      screen.getByText(/important information about schengen visa rules/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/loading the calculator/i)).toBeInTheDocument();
    expect(
      await screen.findByRole("button", { name: /calculate/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/loading the calculator/i)).toBeNull();
  });

  it("shows the summary and planner before any stays are entered, with all 90 days free", async () => {
    render(<Calculator />);

    expect(
      await screen.findByRole("heading", { name: /your allowance/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: /plan a stay/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Days remaining").nextElementSibling,
    ).toHaveTextContent(String(MAX_DAYS));
  });
});
