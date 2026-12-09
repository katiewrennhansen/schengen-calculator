import { Alert, useDisclosure } from "@heroui/react";
import { useMemo, useState } from "react";

import { CalculatorForm } from "@/components/CalculatorForm/CalculatorForm.tsx";
import { ClearModal } from "@/components/ClearModal/ClearModal.tsx";
import { Faq } from "@/components/Faq/Faq.tsx";
import { Summary } from "@/components/Summary/Summary.tsx";
import type { TripInput } from "@/types.ts";
import { formatDate, plural } from "@/utils/format.ts";
import {
  calculate,
  createTrip,
  MAX_DAYS,
  validateTrips,
} from "@/utils/schengen.ts";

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
    return calculate(submittedTrips, windowStart);
  }, [calculated, submittedTrips, windowStart]);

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
        // HeroUI renders role="alert", which screen readers announce as soon
        // as the page loads. This is static information.
        role="note"
        title="Important information about Schengen visa rules"
        description="Non-EU visitors who don’t need a visa can spend up to 90 days in the Schengen Area within any rolling 180-day period. For each day, you count back 180 days, and entry and exit days both count. Days drop out of the window as time passes, so your allowance returns gradually, and overstaying can bring fines or an entry ban."
        variant="flat"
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

      {result?.plan && (
        <Summary plan={result.plan} onWindowStartChange={setWindowStart} />
      )}

      <Faq />
    </div>
  );
}
