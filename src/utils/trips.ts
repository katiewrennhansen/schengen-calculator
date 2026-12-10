/** Helpers for the trip rows in the form. The 90/180 maths is in schengen.ts. */

import type { TripInput } from "@/types.ts";

/** A new row, with empty dates unless `patch` sets them. */
export const createTrip = (patch: Partial<TripInput> = {}): TripInput => ({
  id: crypto.randomUUID(),
  entry: "",
  exit: "",
  ...patch,
});

/**
 * For each row, the last date filled in on the rows above it (a row's exit
 * if set, otherwise its entry), or "" if there is none. Used so an empty
 * date picker opens its calendar near the dates already entered.
 */
export const previousDates = (trips: TripInput[]): string[] => {
  let last = "";
  return trips.map((t) => {
    const before = last;
    last = t.exit || t.entry || last;
    return before;
  });
};

/**
 * Puts the stays in date order, except those in `hasError`: they keep their
 * place, so a stay with an error stays where the user entered it and the
 * error shows on the row they just added.
 */
export const sortStays = (
  trips: TripInput[],
  hasError: (trip: TripInput) => boolean,
): TripInput[] => {
  const sorted = trips
    .filter((t) => !hasError(t))
    .sort((a, b) => a.entry.localeCompare(b.entry));
  let next = 0;
  return trips.map((t) => (hasError(t) ? t : sorted[next++]));
};
