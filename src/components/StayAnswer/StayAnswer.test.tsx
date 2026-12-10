import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { StayPlan } from "@/types.ts";

import { StayAnswer } from "./StayAnswer.tsx";

const text = (stay: StayPlan) =>
  render(<StayAnswer stay={stay} />).container.textContent;

describe("StayAnswer", () => {
  it("gives the length and last day of a stay that fits", () => {
    expect(
      text({
        kind: "ok",
        days: 30,
        lastDay: "2026-04-08",
        beforeNextStay: false,
      }),
    ).toBe("You could stay up to 30 days, until April 8th 2026.");
  });

  it("uses the singular for a one-day stay", () => {
    expect(
      text({
        kind: "ok",
        days: 1,
        lastDay: "2026-04-08",
        beforeNextStay: false,
      }),
    ).toBe("You could stay up to 1 day, until April 8th 2026.");
  });

  it("says when the stay ends because the next stay starts", () => {
    expect(
      text({
        kind: "ok",
        days: 11,
        lastDay: "2026-04-30",
        beforeNextStay: true,
      }),
    ).toBe(
      "You could stay up to 11 days, until April 30th 2026. That's the day before your next stay starts.",
    );
  });

  it("says when the date is already part of a stay", () => {
    expect(text({ kind: "inStay" })).toBe(
      "You're already in the Schengen Area on that date, as part of a stay you entered.",
    );
  });

  it("gives the earliest entry when no days are available", () => {
    expect(text({ kind: "none", earliestEntry: "2026-06-30" })).toBe(
      "No days are available for a stay starting then. The earliest you could enter is June 30th 2026.",
    );
  });

  it("leaves out the earliest entry when there isn't one", () => {
    expect(text({ kind: "none", earliestEntry: null })).toBe(
      "No days are available for a stay starting then.",
    );
  });
});
