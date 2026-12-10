import {
  type DateValue,
  parseDate,
  toCalendarDate,
} from "@internationalized/date";

/** "YYYY-MM-DD" -> DateValue, or null for an empty or malformed string. Never throws. */
export const parseIsoDate = (value?: string | null): DateValue | null => {
  if (!value) return null;
  try {
    return parseDate(value);
  } catch {
    return null;
  }
};

/**
 * DateValue -> "YYYY-MM-DD". The year is always four digits, so a half-typed
 * year like 202 gives "0202-12-03", which parseIsoDate can read back.
 */
export const toIsoDate = (value: DateValue): string => {
  return toCalendarDate(value).toString();
};
