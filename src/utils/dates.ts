import { type DateValue, parseDate } from "@internationalized/date";

type CalendarDateLike = {
  year: number;
  month: number;
  day: number;
};

function isCalendarDateLike(value: unknown): value is CalendarDateLike {
  return (
    typeof value === "object" &&
    value !== null &&
    "year" in value &&
    "month" in value &&
    "day" in value &&
    typeof value.year === "number" &&
    typeof value.month === "number" &&
    typeof value.day === "number"
  );
}

/** "YYYY-MM-DD" -> DateValue, or null for an empty or malformed string. Never throws. */
export function parseIsoDate(value?: string | null): DateValue | null {
  if (!value) return null;
  try {
    return parseDate(value);
  } catch {
    return null;
  }
}

export function toIsoDate(value?: DateValue | Date | string | null): string {
  if (!value) return "";

  if (typeof value === "string") return value;

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  if (isCalendarDateLike(value)) {
    // Pad the year too: while a year is being typed it can be 202, and
    // "202-12-03" isn't a valid ISO date.
    return `${String(value.year).padStart(4, "0")}-${String(value.month).padStart(2, "0")}-${String(value.day).padStart(2, "0")}`;
  }

  return "";
}
