import { useDisclosure } from "@heroui/react";
import { useMemo, useState } from "react";

import { CalculatorForm } from "@/components/CalculatorForm/CalculatorForm.tsx";
import { ClearModal } from "@/components/ClearModal/ClearModal.tsx";
import { PlanStay } from "@/components/PlanStay/PlanStay.tsx";
import { Summary } from "@/components/Summary/Summary.tsx";
import type { TripInput } from "@/types.ts";
import { formatDate, plural } from "@/utils/format.ts";
import { calculateDays, MAX_DAYS } from "@/utils/schengen.ts";
import { createTrip } from "@/utils/trips.ts";

/** Stable empty list, so PlanStay doesn't recompute on every render. */
const NO_TRIPS: TripInput[] = [];

/**
 * The interactive calculator: the stays form, the summary and the planner.
 * Calculator loads it as a separate file, after the rest of the page.
 */
export function CalculatorTool() {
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
    <>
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
    </>
  );
}
