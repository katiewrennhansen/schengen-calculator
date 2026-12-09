import { Card, CardBody, DatePicker, Progress } from "@heroui/react";
import type {
  CalendarDate,
  CalendarDateTime,
  ZonedDateTime,
} from "@internationalized/date";
import clsx from "clsx";
import { useMemo, useState } from "react";

import type { Plan, StayPlan, TripInput } from "@/types.ts";
import { parseIsoDate, toIsoDate } from "@/utils/dates.ts";
import { formatDate, plural } from "@/utils/format.ts";
import { MAX_DAYS, MIN_YEAR, planStay } from "@/utils/schengen.ts";

type SummaryProps = {
  plan: Plan;
  /** The submitted stays, used to plan a new stay from an entry date. */
  trips: TripInput[];
  onWindowStartChange: (iso: string) => void;
};

export function Summary({ plan, trips, onWindowStartChange }: SummaryProps) {
  const color =
    plan.daysRemaining === 0
      ? "danger"
      : plan.daysRemaining <= 15
        ? "warning"
        : "success";
  // Full class names so Tailwind can detect them (no dynamic `text-${color}`).
  const remainingText = {
    danger: "text-danger",
    // The theme colours in hero.ts are all readable on the card.
    warning: "text-warning",
    success: "text-success",
  }[color];

  // The picker shows what's being typed (a half-typed year like 202 included),
  // and only a full date moves the window. When the window start changes
  // from outside, e.g. trips recalculated with a new first entry, follow it.
  const [draft, setDraft] = useState<
    CalendarDate | CalendarDateTime | ZonedDateTime | null
  >(() => parseIsoDate(plan.windowStart));
  const [shownStart, setShownStart] = useState(plan.windowStart);
  if (plan.windowStart !== shownStart) {
    setShownStart(plan.windowStart);
    if (!draft || toIsoDate(draft) !== plan.windowStart) {
      setDraft(parseIsoDate(plan.windowStart));
    }
  }

  const handleWindowStartChange = (
    date: CalendarDate | CalendarDateTime | ZonedDateTime | null,
  ) => {
    setDraft(date);
    if (date && date.year >= MIN_YEAR) {
      onWindowStartChange(toIsoDate(date));
    }
  };

  // "Plan a stay": empty until the user picks an entry date. A half-typed
  // year gives no answer rather than a wrong one.
  const [entry, setEntry] = useState<
    CalendarDate | CalendarDateTime | ZonedDateTime | null
  >(null);
  const entryIso = entry && entry.year >= MIN_YEAR ? toIsoDate(entry) : null;
  const stay = useMemo(
    () => (entryIso ? planStay(trips, entryIso) : null),
    [trips, entryIso],
  );
  const nextEntryValue = useMemo(
    () => parseIsoDate(plan.nextEntry) ?? undefined,
    [plan.nextEntry],
  );

  return (
    <Card shadow="sm" className="bg-default-100">
      <CardBody className="gap-5 p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row">
          <div>
            <h2 className="text-large font-semibold">Your allowance</h2>
            <p className="text-small text-default-600">
              Window: {formatDate(plan.windowStart)} to{" "}
              {formatDate(plan.windowEnd)}
            </p>
          </div>
          <DatePicker
            variant="bordered"
            label="Window starts on"
            description="Defaults to your first entry date"
            // HeroUI's default description grey is too light on this card.
            classNames={{ description: "text-default-600" }}
            className="sm:max-w-[200px]"
            value={draft}
            onChange={handleWindowStartChange}
            labelPlacement="outside"
          />
        </div>

        <Progress
          aria-label="Days used in this 180-day window"
          valueLabel={`${plan.daysUsed} of ${MAX_DAYS} days`}
          value={Math.min(plan.daysUsed, MAX_DAYS)}
          maxValue={MAX_DAYS}
          color={color}
          size="md"
          showValueLabel={false}
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <div className="text-small text-default-600">Days used</div>
            <div className="text-3xl font-semibold">
              {plan.daysUsed}
              <span className="text-medium font-normal text-default-600">
                {" "}
                / {MAX_DAYS}
              </span>
            </div>
          </div>
          <div>
            <div className="text-small text-default-600">Days remaining</div>
            <div className={clsx("text-3xl font-semibold", remainingText)}>
              {plan.daysRemaining}
            </div>
          </div>
          <div>
            <div className="text-small text-default-600">
              Next stay you can start
            </div>
            <div className="font-medium">
              {formatDate(plan.nextEntry)}
              <span className="block text-small font-normal text-default-600">
                until {formatDate(plan.nextLastDay)} (
                {plural(plan.nextMaxDays, "day")})
              </span>
            </div>
          </div>
        </div>

        <section
          aria-labelledby="plan-stay-heading"
          className="flex flex-col gap-3 border-t border-default-200 pt-5 sm:flex-row sm:items-start sm:justify-between"
        >
          <div className="flex flex-col gap-1">
            <h3 id="plan-stay-heading" className="text-medium font-semibold">
              Plan a stay
            </h3>
            <p className="text-small text-default-600">
              Pick an entry date to see how long you could stay.
            </p>
            <p aria-live="polite" className="text-medium">
              {stay && <StayAnswer stay={stay} />}
            </p>
          </div>
          <DatePicker
            variant="bordered"
            label="Entry date"
            className="sm:max-w-[200px]"
            value={entry}
            placeholderValue={nextEntryValue}
            onChange={setEntry}
            labelPlacement="outside"
          />
        </section>
      </CardBody>
    </Card>
  );
}

function StayAnswer({ stay }: { stay: StayPlan }) {
  if (stay.kind === "inStay") {
    return (
      <>
        You're already in the Schengen Area on that date, as part of a stay you
        entered.
      </>
    );
  }
  if (stay.kind === "none") {
    return (
      <>
        No days are available for a stay starting then.
        {stay.earliestEntry &&
          ` The earliest you could enter is ${formatDate(stay.earliestEntry)}.`}
      </>
    );
  }
  return (
    <>
      You could stay up to{" "}
      <span className="font-semibold">{plural(stay.days, "day")}</span>, until{" "}
      {formatDate(stay.lastDay)}.
      {stay.beforeNextStay && " That's the day before your next stay starts."}
    </>
  );
}
