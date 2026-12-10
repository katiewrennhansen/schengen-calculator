import { Card, CardBody, Progress } from "@heroui/react";
import clsx from "clsx";

import { IsoDatePicker } from "@/components/IsoDatePicker/IsoDatePicker.tsx";
import type { Plan } from "@/types.ts";
import { formatDate, plural } from "@/utils/format.ts";
import { MAX_DAYS } from "@/utils/schengen.ts";

type SummaryProps = {
  plan: Plan;
  /** Stays left out of the numbers because they have errors. */
  excludedCount?: number;
  onWindowStartChange: (iso: string) => void;
};

export function Summary({
  plan,
  excludedCount = 0,
  onWindowStartChange,
}: SummaryProps) {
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
            {excludedCount > 0 && (
              <p className="mt-1 text-small font-medium text-warning">
                Not counting {plural(excludedCount, "stay")} with errors. Fix{" "}
                {excludedCount === 1 ? "it" : "them"} and calculate again to
                include {excludedCount === 1 ? "it" : "them"}.
              </p>
            )}
          </div>
          <IsoDatePicker
            variant="bordered"
            label="Window starts on"
            description="Defaults to your first entry date"
            // HeroUI's default description grey is too light on this card.
            classNames={{ description: "text-default-600" }}
            className="sm:max-w-[200px]"
            value={plan.windowStart}
            // "" while the date is cleared or half typed: keep the window.
            onChange={(iso) => {
              if (iso) onWindowStartChange(iso);
            }}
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
      </CardBody>
    </Card>
  );
}
