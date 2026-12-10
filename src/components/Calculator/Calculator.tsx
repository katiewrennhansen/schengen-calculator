import { Alert, useDisclosure } from "@heroui/react";
import { useMemo, useState } from "react";

import { CalculatorForm } from "@/components/CalculatorForm/CalculatorForm.tsx";
import { ClearModal } from "@/components/ClearModal/ClearModal.tsx";
import { Faq } from "@/components/Faq/Faq.tsx";
import { PlanStay } from "@/components/PlanStay/PlanStay.tsx";
import { Summary } from "@/components/Summary/Summary.tsx";
import type { TripInput } from "@/types.ts";
import { formatDate, plural } from "@/utils/format.ts";
import { calculateDays, MAX_DAYS, validateTrips } from "@/utils/schengen.ts";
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
  const resetModal = useDisclosure();

  const result = useMemo(() => {
    if (!calculated) return null;
    const hasErrors = Object.keys(validateTrips(submittedTrips)).length > 0;
    if (hasErrors) return null;
    return calculateDays(submittedTrips, windowStart);
  }, [calculated, submittedTrips, windowStart]);

  // Until there are valid results, the summary and planner show no stays:
  // the full 90 days are available.
  const plannedTrips = result ? submittedTrips : NO_TRIPS;
  const plan = useMemo(
    () => result?.plan ?? calculateDays(NO_TRIPS, windowStart).plan,
    [result, windowStart],
  );

  const calculateTrips = (nextTrips: TripInput[]) => {
    setSubmittedTrips(nextTrips);
    setCalculated(true);
  };

  const reset = () => {
    setSubmittedTrips([createTrip()]);
    setWindowStart(null);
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
          ? `Results updated. ${result.plan.daysUsed} of ${MAX_DAYS} days used from ${formatDate(result.plan.windowStart)} to ${formatDate(result.plan.windowEnd)}. ${plural(result.plan.daysRemaining, "day")} remaining.`
          : ""}
      </p>

      <Summary plan={plan} onWindowStartChange={setWindowStart} />
      <PlanStay trips={plannedTrips} nextEntry={plan.nextEntry} />

      <Faq />
    </div>
  );
}
