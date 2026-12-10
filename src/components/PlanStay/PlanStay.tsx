import { Card, CardBody } from "@heroui/react";
import { useMemo, useState } from "react";

import { IsoDatePicker } from "@/components/IsoDatePicker/IsoDatePicker.tsx";
import { StayAnswer } from "@/components/StayAnswer/StayAnswer.tsx";
import type { TripInput } from "@/types.ts";
import { planStay } from "@/utils/schengen.ts";

type PlanStayProps = {
  /** The submitted stays the new stay has to fit around. */
  trips: TripInput[];
  /** The earliest date a new stay can start. The empty calendar opens on its month. */
  nextEntry: string;
};

export function PlanStay({ trips, nextEntry }: PlanStayProps) {
  // "" until a complete entry date is picked, so a half-typed year gives no
  // answer rather than a wrong one.
  const [entry, setEntry] = useState("");
  const stay = useMemo(
    () => (entry ? planStay(trips, entry) : null),
    [trips, entry],
  );

  return (
    <Card shadow="sm" className="bg-default-100">
      <CardBody
        as="section"
        aria-labelledby="plan-stay-heading"
        className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between"
      >
        <div className="flex flex-col gap-1">
          <h2 id="plan-stay-heading" className="text-large font-semibold">
            Plan a stay
          </h2>
          <p className="text-small text-default-600">
            Pick an entry date to see how long you could stay.
          </p>
          {/* Always rendered: screen readers only announce changes to a live
              region that was already on the page. */}
          <p
            aria-live="polite"
            className={
              stay
                ? "text-medium mt-2 bg-success-100 rounded-lg py-1 px-3"
                : undefined
            }
          >
            {stay && <StayAnswer stay={stay} />}
          </p>
        </div>
        <IsoDatePicker
          variant="bordered"
          label="Entry date"
          className="sm:max-w-[200px]"
          value={entry}
          placeholderValue={nextEntry}
          onChange={setEntry}
          labelPlacement="outside"
        />
      </CardBody>
    </Card>
  );
}
