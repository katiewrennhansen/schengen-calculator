import { Card, CardBody, DatePicker, Progress } from "@heroui/react";
import type {
  CalendarDate,
  CalendarDateTime,
  ZonedDateTime,
} from "@internationalized/date";
import clsx from "clsx";
import { useState } from "react";

import type { Plan } from "@/types.ts";
import { parseIsoDate, toIsoDate } from "@/utils/dates.ts";
import { formatDate, plural } from "@/utils/format.ts";
import { MAX_DAYS, MIN_YEAR } from "@/utils/schengen.ts";

type SummaryProps = {
  plan: Plan;
  onWindowStartChange: (iso: string) => void;
};

export function Summary({ plan, onWindowStartChange }: SummaryProps) {
  const color =
    plan.daysRemaining === 0
      ? "danger"
      : plan.daysRemaining <= 15
        ? "warning"
        : "success";
  // Full class names so Tailwind can detect them (no dynamic `text-${color}`).
  const remainingText = {
    danger: "text-danger",
    // -700 shades: the default warning and success colours are too light to
    // read against the card (under 3:1 contrast).
    warning: "text-warning-700",
    success: "text-success-700",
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
      </CardBody>
    </Card>
  );
}
