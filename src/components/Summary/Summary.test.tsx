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
  });

  it("notes stays left out because they have errors", () => {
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
        excludedCount={1}
        onWindowStartChange={vi.fn()}
      />,
    );

    expect(
      screen.getByText(/not counting 1 stay with errors/i),
    ).toBeInTheDocument();
  });
});
