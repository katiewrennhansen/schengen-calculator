import { CalendarDate } from "@internationalized/date";
import { expect, test } from "vitest";

import { parseIsoDate, toIsoDate } from "./dates.ts";

test("a half-typed year round-trips instead of crashing", () => {
  // Deleting a digit from 2025 leaves the picker with year 202.
  const iso = toIsoDate(new CalendarDate(202, 12, 3));
  expect(iso).toBe("0202-12-03");
  expect(parseIsoDate(iso)?.year).toBe(202);
});

test("parseIsoDate returns null for malformed strings instead of throwing", () => {
  expect(parseIsoDate("202-12-03")).toBeNull();
  expect(parseIsoDate("")).toBeNull();
});
