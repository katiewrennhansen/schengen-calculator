import { expect, test } from "vitest";

import { createTrip, previousDates, sortStays } from "./trips.ts";

test("createTrip makes an empty row with a unique id", () => {
  const a = createTrip();
  const b = createTrip({ entry: "2026-03-02" });
  expect(a).toMatchObject({ entry: "", exit: "" });
  expect(b.entry).toBe("2026-03-02");
  expect(a.id).not.toBe(b.id);
});

test("previousDates gives each row the last date set on the rows above it", () => {
  expect(
    previousDates([
      createTrip({ entry: "2026-03-02", exit: "2026-03-09" }),
      createTrip(),
      createTrip({ entry: "2026-05-01" }),
      createTrip(),
    ]),
  ).toEqual(["", "2026-03-09", "2026-03-09", "2026-05-01"]);
});

test("sortStays puts stays in date order but leaves stays with errors in place", () => {
  const mar = createTrip({ entry: "2026-03-01", exit: "2026-03-05" });
  const jan = createTrip({ entry: "2026-01-01", exit: "2026-01-05" });
  const bad = createTrip({ entry: "2026-02-10", exit: "2026-02-01" });
  const feb = createTrip({ entry: "2026-02-01", exit: "2026-02-05" });

  expect(sortStays([mar, bad, jan, feb], (t) => t === bad)).toEqual([
    jan,
    bad,
    feb,
    mar,
  ]);
});

test("sortStays keeps a newly added overlapping stay at the bottom", () => {
  const first = createTrip({ entry: "2026-12-09", exit: "2026-12-10" });
  const added = createTrip({ entry: "2026-12-01", exit: "2026-12-31" });
  expect(sortStays([first, added], (t) => t === added)).toEqual([first, added]);
});
