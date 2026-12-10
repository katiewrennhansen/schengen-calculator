import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MAX_DAYS } from "@/utils/schengen.ts";

import { Calculator } from "./Calculator.tsx";

describe("Calculator", () => {
  it("renders the calculator shell and action controls", () => {
    render(<Calculator />);

    expect(
      screen.getByText(/important information about schengen visa rules/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /calculate/i }),
    ).toBeInTheDocument();
  });

  it("shows the summary and planner before any stays are entered, with all 90 days free", () => {
    render(<Calculator />);

    expect(
      screen.getByRole("heading", { name: /your allowance/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: /plan a stay/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Days remaining").nextElementSibling,
    ).toHaveTextContent(String(MAX_DAYS));
  });
});
