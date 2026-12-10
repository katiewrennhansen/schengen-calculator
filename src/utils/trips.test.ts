import { expect, test } from "vitest";

import { createTrip, previousDates } from "./trips.ts";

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
