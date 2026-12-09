import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Summary } from "./Summary.tsx";

describe("Summary", () => {
  it("renders the allowance summary for the window", () => {
    render(
      <Summary
        plan={{
          windowStart: "2024-12-01",
          windowEnd: "2025-05-29",
          daysUsed: 25,
          daysRemaining: 65,
          nextEntry: "2025-01-16",
          nextLastDay: "2025-02-10",
          nextMaxDays: 25,
        }}
        trips={[]}
        onWindowStartChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("heading", { name: /your allowance/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/days used/i)).toBeInTheDocument();
    expect(
      screen.getByText(/window: december 1st 2024 to may 29th 2025/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /plan a stay/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/entry date/i).length).toBeGreaterThan(0);
  });
});
