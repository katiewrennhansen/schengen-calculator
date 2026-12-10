import { describe, expect, it, test } from "vitest";

import {
  calculateDays,
  fromDayNumber,
  planStay,
  toDayNumber,
  validateTrips,
} from "./schengen.ts";

const t = (id: string, entry: string, exit: string) => ({ id, entry, exit });

test("date round trip and invalid dates", () => {
  expect(fromDayNumber(toDayNumber("2024-02-29")!)).toBe("2024-02-29");
  expect(toDayNumber("2025-02-31")).toBeNull();
  expect(toDayNumber("")).toBeNull();
});

test("a stay of exactly 90 days is allowed, and counts both entry and exit day", () => {
  const r = calculateDays([t("a", "2025-01-01", "2025-03-31")]);
  expect(r.trips[0].daysOfStay).toBe(90);
  expect(r.trips[0].daysInLast180).toBe(90);
  expect(r.trips[0].lastDayToStay).toBe("2025-03-31");
  expect(r.trips[0].overstay).toBe(false);
  expect(r.plan.daysRemaining).toBe(0);
});

test("91 days is an overstay of 1 day, starting on day 91", () => {
  const r = calculateDays([t("a", "2025-01-01", "2025-04-01")], "2025-04-02");
  expect(r.trips[0].overstay).toBe(true);
  expect(r.trips[0].excessDays).toBe(1);
  expect(r.trips[0].firstOverstayDate).toBe("2025-04-01");
});

test("rolling window: old days drop out and extend a later stay", () => {
  // 1 day on 2024-01-01 falls out of the window on 2024-06-29 (day 181).
  const r = calculateDays(
    [t("a", "2024-01-01", "2024-01-01"), t("b", "2024-06-28", "2024-06-28")],
    "2024-07-01",
  );
  const b = r.trips.find((x) => x.id === "b")!;
  expect(b.lastDayToStay).toBe("2024-09-25");
  expect(b.maxStayDays).toBe(90);
});

test("full allowance used: next entry is when the first day rolls out", () => {
  const r = calculateDays([t("a", "2025-01-01", "2025-03-31")]);
  // Window of Jun 29 (day 180) still contains Jan 1; Jun 30 does not.
  expect(r.plan.nextEntry).toBe("2025-06-30");
  expect(r.plan.daysUsed).toBe(90);
  expect(r.plan.nextMaxDays >= 1).toBe(true);
});

test("same-day re-entry counts the shared day once", () => {
  const r = calculateDays([
    t("a", "2025-01-01", "2025-01-10"),
    t("b", "2025-01-10", "2025-01-20"),
  ]);
  expect(r.plan.daysUsed).toBe(20);
});

test("validation: bad order, overlap, missing dates; blank rows ignored", () => {
  const e = validateTrips([
    t("a", "2025-02-10", "2025-02-01"),
    t("b", "2025-03-01", "2025-03-20"),
    t("c", "2025-03-10", "2025-03-30"),
    t("d", "2025-05-01", ""),
    t("e", "", ""),
  ]);
  expect(Boolean(e.a.exit)).toBe(true);
  // c overlaps b, which is above it: only c is in error.
  expect(e.b).toBeUndefined();
  expect(e.c).toEqual({ entry: "Overlaps another stay" });
  expect(Boolean(e.d.exit)).toBe(true);
  expect(e.e).toBeUndefined();
});

test("results are returned in chronological order", () => {
  const r = calculateDays(
    [
      t("late", "2025-05-01", "2025-05-05"),
      t("early", "2025-01-01", "2025-01-05"),
    ],
    "2025-06-01",
  );
  expect(r.trips.map((x) => x.id)).toEqual(["early", "late"]);
});

test("an overlap is blamed on the stay lower in the list, the one added later", () => {
  // The screenshot case: Dec 9-10 was there first, then Dec 1-31 was added.
  const first = t("first", "2026-12-09", "2026-12-10");
  const added = t("added", "2026-12-01", "2026-12-31");
  // Dec 1-31 covers the other stay completely, so its exit is flagged.
  expect(validateTrips([first, added])).toEqual({
    added: { exit: "Overlaps another stay" },
  });
  // The other way round, the stay added later starts inside the first one.
  expect(validateTrips([added, first])).toEqual({
    first: { entry: "Overlaps another stay" },
  });
});

test("a stay that only overlaps a stay with an error is fine", () => {
  const a = t("a", "2026-01-01", "2026-01-10");
  const b = t("b", "2026-01-05", "2026-01-20"); // overlaps a
  const c = t("c", "2026-01-15", "2026-01-25"); // overlaps only b
  expect(validateTrips([a, b, c])).toEqual({
    b: { entry: "Overlaps another stay" },
  });
});

test("one-day stays: a shared changeover day is fine, a day inside a stay isn't", () => {
  const long = t("long", "2025-01-05", "2025-01-10");
  expect(validateTrips([long, t("x", "2025-01-10", "2025-01-10")])).toEqual({});
  expect(validateTrips([long, t("x", "2025-01-07", "2025-01-07")])).toEqual({
    x: { entry: "Overlaps another stay" },
  });
});

const twoTrips = [
  t("jan", "2026-01-21", "2026-01-30"),
  t("mar", "2026-03-01", "2026-03-10"),
];

test("the summary window starts on the first entry and runs 180 days forward", () => {
  const r = calculateDays(twoTrips);
  expect(r.plan.windowStart).toBe("2026-01-21");
  expect(r.plan.windowEnd).toBe("2026-07-19");
  expect(r.plan.daysUsed).toBe(20);
  expect(r.plan.daysRemaining).toBe(70);
});

test("a chosen start date becomes the first day of the window", () => {
  const r = calculateDays(twoTrips, "2026-03-01");
  expect(r.plan.windowStart).toBe("2026-03-01");
  expect(r.plan.windowEnd).toBe("2026-08-27");
  expect(r.plan.daysUsed).toBe(10);
  expect(r.plan.daysRemaining).toBe(80);
});

test("the next stay starts after planned future stays, not before them", () => {
  const r = calculateDays(
    [t("future", "2025-05-01", "2025-05-10")],
    "2025-01-01",
  );
  expect(r.plan.nextEntry).toBe("2025-05-11");
  expect(r.plan.nextMaxDays).toBe(80);
});

test("validation flags a half-typed year", () => {
  const e = validateTrips([t("a", "0202-12-03", "2025-12-10")]);
  expect(Boolean(e.a?.entry)).toBe(true);
});

test("a row with two invalid dates gets an error on both", () => {
  const e = validateTrips([t("a", "0202-12-03", "2026-02-31")]);
  expect(e.a).toEqual({
    entry: "Enter a valid entry date",
    exit: "Enter a valid exit date",
  });
});

describe("planStay", () => {
  it("with no stays entered, a stay can last the full 90 days", () => {
    expect(planStay([], "2026-06-01")).toEqual({
      kind: "ok",
      days: 90,
      lastDay: "2026-08-29",
      beforeNextStay: false,
    });
  });

  it("counts the days already used before the entry date", () => {
    // Jan 1 to Mar 1 2026 is 60 days, so 30 are left.
    expect(
      planStay([t("a", "2026-01-01", "2026-03-01")], "2026-03-10"),
    ).toEqual({
      kind: "ok",
      days: 30,
      lastDay: "2026-04-08",
      beforeNextStay: false,
    });
  });

  it("stops the day before the next stay you entered", () => {
    expect(
      planStay([t("a", "2026-05-01", "2026-05-10")], "2026-04-20"),
    ).toEqual({
      kind: "ok",
      days: 11,
      lastDay: "2026-04-30",
      beforeNextStay: true,
    });
  });

  it("won't push a later stay over the limit, and finds the earliest entry instead", () => {
    // 60 + 30 days: the window ending May 19 is already at exactly 90, so any
    // day added before then breaks it. After May 19 a new day only fits once
    // Jan 1 has left the window, on Jun 30.
    const trips = [
      t("a", "2026-01-01", "2026-03-01"),
      t("b", "2026-04-20", "2026-05-19"),
    ];
    expect(planStay(trips, "2026-03-05")).toEqual({
      kind: "none",
      earliestEntry: "2026-06-30",
    });
  });

  it("says when the date is already part of a stay", () => {
    expect(
      planStay([t("a", "2026-01-01", "2026-03-01")], "2026-02-01"),
    ).toEqual({ kind: "inStay" });
  });

  it("returns null for an invalid date", () => {
    expect(planStay([], "2026-02-31")).toBeNull();
  });
});

test("a settled stay keeps its place even when an edited stay above it overlaps", () => {
  const edited = t("edited", "2026-12-01", "2026-12-31"); // top row, just edited
  const settled = t("settled", "2026-12-09", "2026-12-10"); // calculated before
  // Without settled info the higher row wins...
  expect(validateTrips([edited, settled])).toEqual({
    settled: { entry: "Overlaps another stay" },
  });
  // ...but a settled stay is treated as there first.
  expect(validateTrips([edited, settled], (x) => x.id === "settled")).toEqual({
    edited: { exit: "Overlaps another stay" },
  });
});
