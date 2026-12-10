import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PlanStay } from "./PlanStay.tsx";

describe("PlanStay", () => {
  it("renders its own section with an entry date picker", () => {
    render(<PlanStay trips={[]} nextEntry="2026-03-01" />);

    expect(
      screen.getByRole("region", { name: /plan a stay/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/entry date/i).length).toBeGreaterThan(0);
  });
});
