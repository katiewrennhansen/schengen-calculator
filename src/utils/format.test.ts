import { expect, test } from "vitest";

import { formatDate } from "./format.ts";

test("dates are written as 'March 3rd 2026'", () => {
  expect(formatDate("2026-03-03")).toBe("March 3rd 2026");
  expect(formatDate("2026-01-01")).toBe("January 1st 2026");
  expect(formatDate("2026-05-22")).toBe("May 22nd 2026");
  expect(formatDate("2026-12-31")).toBe("December 31st 2026");
});

test("11th, 12th and 13th take 'th'", () => {
  expect(formatDate("2026-06-11")).toBe("June 11th 2026");
  expect(formatDate("2026-06-12")).toBe("June 12th 2026");
  expect(formatDate("2026-06-13")).toBe("June 13th 2026");
});

test("empty or invalid input gives a dash", () => {
  expect(formatDate(null)).toBe("–");
  expect(formatDate("2026-02-31")).toBe("–");
});
