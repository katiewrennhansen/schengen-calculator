import type { StayPlan } from "@/types.ts";
import { formatDate, plural } from "@/utils/format.ts";

type StayAnswerProps = {
  /** The answer from planStay for the picked entry date. */
  stay: StayPlan;
};

/** The sentence answering "how long could I stay from this date?". */
export function StayAnswer({ stay }: StayAnswerProps) {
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
