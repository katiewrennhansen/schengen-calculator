import { Alert } from "@heroui/react";

import type { CalculationResult } from "@/types.ts";
import { plural } from "@/utils/format.ts";

type OverstayAlertProps = {
  trips: CalculationResult["trips"];
};

export function OverstayAlert({ trips }: OverstayAlertProps) {
  const overstays = trips.filter((trip) => trip.overstay);

  if (overstays.length === 0) {
    return (
      <Alert
        color="success"
        variant="faded"
        className="border-success-200 text-success"
        title="No overstays"
        description="Every stay you entered stays within the 90/180 rule."
        hideIconWrapper
      />
    );
  }

  return (
    <Alert
      color="danger"
      variant="faded"
      className="border-danger-100 text-danger"
      title={`Overstay on ${plural(overstays.length, "stay")}`}
      description="At least one stay goes over 90 days within a 180-day period. Look for “Over the limit” on the stays below."
      hideIconWrapper
    />
  );
}
