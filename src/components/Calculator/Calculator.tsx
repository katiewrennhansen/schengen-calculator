import { Alert, Card, CardBody, useDisclosure } from "@heroui/react";
import { useMemo, useState } from "react";
import { CalculatorForm } from "@/components/CalculatorForm/CalculatorForm.tsx";
import { ClearModal } from "@/components/ClearModal/ClearModal.tsx";
import { Summary } from "@/components/Summary/Summary.tsx";
import {
  calculate,
  createTrip,
  todayIso,
  validateTrips,
} from "@/utils/schengen.ts";
import type { TripInput } from "@/types.ts";

export function Calculator() {
  const [submittedTrips, setSubmittedTrips] = useState<TripInput[]>([
    createTrip(),
  ]);
  const [referenceDate, setReferenceDate] = useState(todayIso());
  const [calculated, setCalculated] = useState(false);
  const resetModal = useDisclosure();

  const result = useMemo(() => {
    if (!calculated) return null;
    const hasErrors = Object.keys(validateTrips(submittedTrips)).length > 0;
    if (hasErrors) return null;
    return calculate(submittedTrips, referenceDate);
  }, [calculated, submittedTrips, referenceDate]);

  const calculateTrips = (nextTrips: TripInput[]) => {
    setSubmittedTrips(nextTrips);
    setCalculated(true);
  };

  const reset = () => {
    setSubmittedTrips([createTrip()]);
    setReferenceDate(todayIso());
    setCalculated(false);
    resetModal.onClose();
  };

  return (
    <div id="calculator" className="scroll-mt-24 flex flex-col gap-4">
      <Alert
        title="Important information about Schengen visa rules"
        description="Non-EU visitors who don’t need a visa can spend up to 90 days in the
        Schengen Area within any rolling 180-day period. For each day, you count
        back 180 days, and entry and exit days both count. Days drop out of the
        window as time passes, so your allowance returns gradually, and
        overstaying can bring fines or an entry ban."
        variant="flat"
      />

      <Card shadow="sm">
        <CardBody className="p-4 sm:p-5">
          <CalculatorForm
            trips={submittedTrips}
            result={result}
            onCalculate={calculateTrips}
            onReset={resetModal.onOpen}
          />
        </CardBody>
      </Card>

      <ClearModal
        isOpen={resetModal.isOpen}
        onOpenChange={resetModal.onOpenChange}
        onConfirm={reset}
      />

      {result && (
        <Summary
          result={result}
          referenceDate={referenceDate}
          onReferenceDateChange={setReferenceDate}
        />
      )}
    </div>
  );
}
