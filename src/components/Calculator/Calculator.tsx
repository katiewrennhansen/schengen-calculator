import { Alert, Card, CardBody, useDisclosure } from "@heroui/react";
import { useMemo, useState } from "react";

import { CalculatorForm } from "@/components/CalculatorForm/CalculatorForm.tsx";
import { ClearModal } from "@/components/ClearModal/ClearModal.tsx";
import { ClientOnly } from "@/components/ClientOnly/ClientOnly.tsx";
import { Faq } from "@/components/Faq/Faq.tsx";
import { PlanStay } from "@/components/PlanStay/PlanStay.tsx";
import { Summary } from "@/components/Summary/Summary.tsx";
import type { TripInput } from "@/types.ts";
import { formatDate, plural } from "@/utils/format.ts";
import { calculateDays, MAX_DAYS } from "@/utils/schengen.ts";
import { createTrip } from "@/utils/trips.ts";

/** Stable empty list, so PlanStay doesn't recompute on every render. */
const NO_TRIPS: TripInput[] = [];

export function Calculator() {
  const [submittedTrips, setSubmittedTrips] = useState<TripInput[]>([
    createTrip(),
  ]);
  // null: the summary window starts on the first entry date.
  const [windowStart, setWindowStart] = useState<string | null>(null);
  const [calculated, setCalculated] = useState(false);
  // Stays left out of the results because they have errors.
  const [excludedIds, setExcludedIds] = useState<string[]>([]);
  const resetModal = useDisclosure();

  // The stays to calculate. Rows with errors are left out, so the rest still
  // get results. Before Calculate there are none, so the summary and planner
  // show the full 90 days available.
  const plannedTrips = useMemo(
    () =>
      calculated
        ? submittedTrips.filter((t) => !excludedIds.includes(t.id))
        : NO_TRIPS,
    [calculated, submittedTrips, excludedIds],
  );
  const calculation = useMemo(
    () => calculateDays(plannedTrips, windowStart),
    [plannedTrips, windowStart],
  );
  // Per-row results for the form, once Calculate has been pressed.
  const result = calculated ? calculation : null;
  const plan = calculation.plan;
  const excludedCount = calculated
    ? submittedTrips.length - plannedTrips.length
    : 0;

  const calculateTrips = (nextTrips: TripInput[], excluded: string[]) => {
    setSubmittedTrips(nextTrips);
    setExcludedIds(excluded);
    setCalculated(true);
  };

  const reset = () => {
    setSubmittedTrips([createTrip()]);
    setWindowStart(null);
    setExcludedIds([]);
    setCalculated(false);
    resetModal.onClose();
  };

  return (
    <div id="calculator" className="scroll-mt-24 flex flex-col gap-4">
      <Alert
        role="note"
        title="Important information about Schengen visa rules"
        description="Non-EU visitors who don’t need a visa can spend up to 90 days in the Schengen Area within any rolling 180-day period. For each day, you count back 180 days, and entry and exit days both count. Days drop out of the window as time passes, so your allowance returns gradually, and overstaying can bring fines or an entry ban."
        variant="flat"
        hideIconWrapper
      />

      {/* The calculator depends on today's date and the visitor's date format,
          so it renders in the browser only. The note above and the FAQs
          below are in the prerendered page. */}
      <ClientOnly fallback={<CalculatorFallback />}>
        <CalculatorForm
          trips={submittedTrips}
          result={result}
          onCalculate={calculateTrips}
          onReset={resetModal.onOpen}
        />

        <ClearModal
          isOpen={resetModal.isOpen}
          onOpenChange={resetModal.onOpenChange}
          onConfirm={reset}
        />

        {/* Announces new results to screen readers after Calculate, or when
          the window start changes. */}
        <p role="status" className="sr-only">
          {result
            ? `Results updated. ${result.plan.daysUsed} of ${MAX_DAYS} days used from ${formatDate(result.plan.windowStart)} to ${formatDate(result.plan.windowEnd)}. ${plural(result.plan.daysRemaining, "day")} remaining.${excludedCount > 0 ? ` Not counting ${plural(excludedCount, "stay")} with errors.` : ""}`
            : ""}
        </p>

        <Summary
          plan={plan}
          excludedCount={excludedCount}
          onWindowStartChange={setWindowStart}
        />
        <PlanStay trips={plannedTrips} nextEntry={plan.nextEntry} />
      </ClientOnly>

      <Faq />
    </div>
  );
}

/** Stands in for the calculator in the prerendered page, until it loads. */
function CalculatorFallback() {
  return (
    <Card shadow="sm" className="bg-default-100">
      <CardBody className="flex min-h-64 flex-col gap-2 p-4 sm:p-5">
        <h2 className="text-large font-semibold">Calculate Stays</h2>
        <p className="text-default-600">Loading the calculator…</p>
      </CardBody>
    </Card>
  );
}
