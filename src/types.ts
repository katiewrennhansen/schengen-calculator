export type TripInput = {
  id: string;
  /** "YYYY-MM-DD" or "" */
  entry: string;
  /** "YYYY-MM-DD" or "" */
  exit: string;
};

export type TripResult = {
  id: string;
  entry: string;
  exit: string;
  /** Inclusive length of this stay. */
  daysOfStay: number;
  /** Days spent in Schengen in the 180 days up to and including the exit date. */
  daysInLast180: number;
  /** Last day you could have stayed on this trip without breaking the rule. */
  lastDayToStay: string | null;
  /** How many days that trip could have lasted at most. */
  maxStayDays: number;
  /** True when any day of this stay breaches the 90/180 rule. */
  overstay: boolean;
  /** Worst-case number of days over the 90-day limit during this stay. */
  excessDays: number;
  /** First day of this stay that breached the rule. */
  firstOverstayDate: string | null;
};

export type Plan = {
  /** First day of the 180-day window: the first entry date, unless the user picked another. */
  windowStart: string;
  /** Last day of the window, 179 days after `windowStart`. */
  windowEnd: string;
  /** Days in the Schengen Area inside the window, planned stays included. */
  daysUsed: number;
  daysRemaining: number;
  /** Earliest day (on/after the window start, after all planned stays) a new stay could begin. */
  nextEntry: string;
  /** Last day you could stay if you entered on `nextEntry`. */
  nextLastDay: string;
  nextMaxDays: number;
};

export type CalculationResult = {
  trips: TripResult[];
  plan: Plan;
};

export type ValidationErrors = Record<
  string,
  { entry?: string; exit?: string }
>;

/** How long a new stay could last if you entered on a chosen date. */
export type StayPlan =
  /** You could stay `days` days, until `lastDay`. `beforeNextStay` is true when the stay is cut short by the next stay you entered. */
  | { kind: "ok"; days: number; lastDay: string; beforeNextStay: boolean }
  /** The date is already part of a stay you entered. */
  | { kind: "inStay" }
  /** No days are free on that date. `earliestEntry` is the first date a stay could start, if one was found. */
  | { kind: "none"; earliestEntry: string | null };
