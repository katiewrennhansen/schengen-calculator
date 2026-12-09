/**
 * Schengen 90/180 day rule engine.
 *
 * Rules implemented (Regulation (EU) 2016/399, Annex IV handbook method):
 *  - Day of entry and day of exit both count as full days of stay.
 *  - For any given day D, look back over the 180-day window [D-179, D].
 *    The number of days present in the Schengen area inside that window
 *    must never exceed 90.
 *  - The window is rolling: there is no reset date.
 *
 * All dates are handled as UTC "day numbers" (days since the Unix epoch) so
 * that time zones and daylight-saving changes can never shift a result.
 */

import type {
  CalculationResult,
  Plan,
  StayPlan,
  TripInput,
  TripResult,
  ValidationErrors,
} from "@/types.ts";

export const MAX_DAYS = 90;
export const WINDOW_DAYS = 180;

/**
 * Years with fewer than four digits come from a year that's still being typed
 * (deleting a digit from 2025 gives 202), so validation rejects them.
 */
export const MIN_YEAR = 1000;

const MS_PER_DAY = 86_400_000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/* ----------------------------- date helpers ----------------------------- */

/** "YYYY-MM-DD" -> day number, or null if empty / not a real calendar date. */
export function toDayNumber(iso: string): number | null {
  if (!ISO_DATE.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const ms = Date.UTC(y, m - 1, d);
  const date = new Date(ms);
  // Reject things like 2025-02-31 which Date.UTC silently rolls over.
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  ) {
    return null;
  }
  return ms / MS_PER_DAY;
}

/** Day number -> "YYYY-MM-DD". */
export function fromDayNumber(day: number): string {
  return new Date(day * MS_PER_DAY).toISOString().slice(0, 10);
}

/** Today's date in the user's local time zone, as "YYYY-MM-DD". */
export function todayIso(): string {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${mm}-${dd}`;
}

/* ------------------------------- core maths ------------------------------ */

/** Number of Schengen days inside the 180-day window ending on `day`. */
export function countInWindow(days: ReadonlySet<number>, day: number): number {
  let count = 0;
  for (let d = day - (WINDOW_DAYS - 1); d <= day; d++) {
    if (days.has(d)) count++;
  }
  return count;
}

/**
 * Starting a continuous stay on `entry`, how long can you stay before any
 * day of that stay would breach the 90/180 rule?
 *
 * `priorDays` are the Schengen days that came before `entry`.
 * Returns the last permitted day (null when not even the entry day is allowed)
 * and the number of permitted days.
 */
export function maxContinuousStay(
  priorDays: ReadonlySet<number>,
  entry: number,
): { lastDay: number | null; days: number } {
  // Present on day d: a prior day before `entry`, or any day of the new stay.
  const present = (d: number) => d >= entry || priorDays.has(d);

  // Slide the 180-day window forward one day at a time, keeping a running
  // count: the new day enters it and the day 180 days back leaves it.
  // Start with the window ending the day before `entry`.
  let count = 0;
  for (let d = entry - WINDOW_DAYS; d < entry; d++) if (present(d)) count++;

  let last = entry - 1;
  // A continuous stay can never exceed 90 days, so 180 iterations is a safe cap.
  for (let d = entry; d < entry + WINDOW_DAYS; d++) {
    count += 1 - (present(d - WINDOW_DAYS) ? 1 : 0);
    if (count > MAX_DAYS) break;
    last = d;
  }
  const length = last - entry + 1;
  return length > 0
    ? { lastDay: last, days: length }
    : { lastDay: null, days: 0 };
}

let tripId = 0;

export function createTrip(patch: Partial<TripInput> = {}): TripInput {
  return {
    id: `trip-${tripId++}`,
    entry: "",
    exit: "",
    ...patch,
  };
}

/* ------------------------------- validation ------------------------------ */

/** A row with neither date filled in is treated as blank and ignored. */
export const isBlank = (t: TripInput) => !t.entry && !t.exit;

/**
 * For each row, the last date filled in on the rows above it (a row's exit
 * if set, otherwise its entry), or "" if there is none. Used so an empty
 * date picker opens its calendar near the dates already entered.
 */
export function previousDates(trips: TripInput[]): string[] {
  let last = "";
  return trips.map((t) => {
    const before = last;
    last = t.exit || t.entry || last;
    return before;
  });
}

const MIN_DAY = Date.UTC(MIN_YEAR, 0, 1) / MS_PER_DAY;

/** Like toDayNumber, but also rejects half-typed years (see MIN_YEAR). */
function toValidDay(iso: string): number | null {
  const day = toDayNumber(iso);
  return day !== null && day >= MIN_DAY ? day : null;
}

export function validateTrips(trips: TripInput[]): ValidationErrors {
  const errors: ValidationErrors = {};
  const setErrors = (id: string, field: "entry" | "exit", msg: string) => {
    errors[id] = { ...errors[id], [field]: errors[id]?.[field] ?? msg };
  };

  const parsed: { id: string; entry: number; exit: number }[] = [];

  for (const t of trips) {
    if (isBlank(t)) continue;
    const entry = toValidDay(t.entry);
    const exit = toValidDay(t.exit);

    if (entry === null) setErrors(t.id, "entry", "Enter a valid entry date");
    if (exit === null) setErrors(t.id, "exit", "Enter a valid exit date");
    if (entry === null || exit === null) continue;

    if (exit < entry) {
      setErrors(t.id, "exit", "Exit can't be before entry");
      continue;
    }
    parsed.push({ id: t.id, entry, exit });
  }

  // Overlap check. Sharing exactly one day (exit == next entry) is allowed:
  // that day is only counted once.
  // Tie-break on exit so stays with the same entry date get the same answer
  // whatever order they were entered in.
  const sorted = [...parsed].sort(
    (a, b) => a.entry - b.entry || a.exit - b.exit,
  );
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      const a = sorted[i];
      const b = sorted[j];
      if (b.entry > a.exit) break;
      if (b.entry === a.exit) continue;
      setErrors(a.id, "exit", "Overlaps another stay");
      setErrors(b.id, "entry", "Overlaps another stay");
    }
  }

  return errors;
}

/* ------------------------------ calculation ------------------------------ */

/**
 * Calculate results for a list of VALID trips (run validateTrips first).
 * Blank rows are skipped. Results come back in chronological order.
 */
export function calculate(
  trips: TripInput[],
  /** First day of the summary's 180-day window. Defaults to the first entry date. */
  windowStart: string | null = null,
): CalculationResult {
  const valid = trips
    .filter((t) => !isBlank(t))
    .map((t) => ({
      id: t.id,
      entry: toDayNumber(t.entry) as number,
      exit: toDayNumber(t.exit) as number,
    }))
    .sort((a, b) => a.entry - b.entry || a.exit - b.exit);

  // Every day spent in Schengen. Re-entering on the same day you left only counts once.
  const allDays = new Set<number>();
  for (const t of valid) for (let d = t.entry; d <= t.exit; d++) allDays.add(d);

  const results: TripResult[] = valid.map((t) => {
    let worst = 0;
    let firstOver: number | null = null;
    for (let d = t.entry; d <= t.exit; d++) {
      const c = countInWindow(allDays, d);
      worst = Math.max(worst, c);
      if (c > MAX_DAYS && firstOver === null) firstOver = d;
    }

    const allowance = maxContinuousStay(allDays, t.entry);

    return {
      id: t.id,
      entry: fromDayNumber(t.entry),
      exit: fromDayNumber(t.exit),
      daysOfStay: t.exit - t.entry + 1,
      daysInLast180: countInWindow(allDays, t.exit),
      lastDayToStay:
        allowance.lastDay === null ? null : fromDayNumber(allowance.lastDay),
      maxStayDays: allowance.days,
      overstay: worst > MAX_DAYS,
      excessDays: Math.max(0, worst - MAX_DAYS),
      firstOverstayDate: firstOver === null ? null : fromDayNumber(firstOver),
    };
  });

  const start =
    (windowStart === null ? null : toDayNumber(windowStart)) ??
    valid[0]?.entry ??
    (toDayNumber(todayIso()) as number);

  return { trips: results, plan: buildPlan(allDays, start) };
}

/**
 * Summary for the 180-day window starting on `start` (a day number), counted
 * forward: days used inside it, days left, and the next stay you could take.
 */
function buildPlan(allDays: ReadonlySet<number>, start: number): Plan {
  const end = start + WINDOW_DAYS - 1;
  const used = countInWindow(allDays, end);

  // A new stay can't begin until every stay already entered is over: starting
  // earlier would overlap a planned stay, and maxContinuousStay only counts
  // days before the entry, so it would also ignore what those stays use up.
  let lastPlannedDay = -Infinity;
  for (const d of allDays) if (d > lastPlannedDay) lastPlannedDay = d;
  const searchFrom = lastPlannedDay >= start ? lastPlannedDay + 1 : start;

  // Earliest day from `searchFrom` on which a new stay may begin. Every
  // Schengen day is before `searchFrom`, so by day searchFrom + 179 they have
  // all left the window: this loop runs at most 180 times.
  let nextEntry = searchFrom;
  let allowance = maxContinuousStay(allDays, nextEntry);
  while (allowance.days === 0) {
    nextEntry++;
    allowance = maxContinuousStay(allDays, nextEntry);
  }

  return {
    windowStart: fromDayNumber(start),
    windowEnd: fromDayNumber(end),
    daysUsed: used,
    daysRemaining: Math.max(0, MAX_DAYS - used),
    nextEntry: fromDayNumber(nextEntry),
    nextLastDay: fromDayNumber(nextEntry + allowance.days - 1),
    nextMaxDays: allowance.days,
  };
}

/* ------------------------------- planning -------------------------------- */

/**
 * How many days a new stay starting on `entry` could last, given every stay
 * already entered, before and after it. It stops at the first day that
 * would put the new stay over 90 days, push a later stay over the limit (one
 * that is already over can't get worse), or run into a later stay.
 */
function stayLengthFrom(
  allDays: ReadonlySet<number>,
  entry: number,
): { days: number; beforeNextStay: boolean } {
  // Each added day raises the count of the 180 days that follow it, so only
  // days from `entry` to the last added day + 179 can change.
  const span = MAX_DAYS + WINDOW_DAYS;
  const count = Array.from({ length: span }, (_, i) =>
    countInWindow(allDays, entry + i),
  );
  const limit = count.map((c) => Math.max(MAX_DAYS, c));

  let days = 0;
  for (let added = entry; added < entry + MAX_DAYS; added++) {
    if (allDays.has(added)) return { days, beforeNextStay: true };

    let fits = count[added - entry] + 1 <= MAX_DAYS;
    for (let d = added + 1; fits && d < added + WINDOW_DAYS; d++) {
      if (allDays.has(d) && count[d - entry] + 1 > limit[d - entry]) {
        fits = false;
      }
    }
    if (!fits) break;

    for (let d = added; d < added + WINDOW_DAYS; d++) count[d - entry]++;
    days++;
  }
  return { days, beforeNextStay: false };
}

/** Plan a new stay entering on `entryIso`. Null for an invalid date. */
export function planStay(
  trips: TripInput[],
  entryIso: string,
): StayPlan | null {
  const entry = toDayNumber(entryIso);
  if (entry === null) return null;

  const allDays = new Set<number>();
  for (const t of trips) {
    const from = toDayNumber(t.entry);
    const to = toDayNumber(t.exit);
    if (from === null || to === null) continue;
    for (let d = from; d <= to; d++) allDays.add(d);
  }

  if (allDays.has(entry)) return { kind: "inStay" };

  const stay = stayLengthFrom(allDays, entry);
  if (stay.days > 0) {
    return {
      kind: "ok",
      days: stay.days,
      lastDay: fromDayNumber(entry + stay.days - 1),
      beforeNextStay: stay.beforeNextStay,
    };
  }

  // Nothing free that day: look for the first day a stay could start. Days
  // drop out of the window over time, so within the span of the stays
  // entered plus 180 days one is always found.
  let lastDay = entry;
  for (const d of allDays) if (d > lastDay) lastDay = d;
  for (let d = entry + 1; d <= lastDay + WINDOW_DAYS; d++) {
    if (!allDays.has(d) && stayLengthFrom(allDays, d).days > 0) {
      return { kind: "none", earliestEntry: fromDayNumber(d) };
    }
  }
  return { kind: "none", earliestEntry: null };
}
