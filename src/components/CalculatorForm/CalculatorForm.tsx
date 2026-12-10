import { PlusIcon } from "@heroicons/react/24/outline";
import { Button, Card, CardBody } from "@heroui/react";
import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { OverstayAlert } from "@/components/OverstayAlert/OverstayAlert.tsx";
import { TripRow } from "@/components/TripRow/TripRow.tsx";
import type {
  CalculationResult,
  TripInput,
  ValidationErrors,
} from "@/types.ts";
import { plural } from "@/utils/format.ts";
import { isBlank, validateTrips } from "@/utils/schengen.ts";
import { createTrip, previousDates, sortStays } from "@/utils/trips.ts";

/** Column layout shared by the header row and every stay row. */
const ROW_GRID =
  "lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.3fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1.4fr)_2.5rem]";

const COLUMN_HEADERS = [
  "Date of entry",
  "Date of exit",
  "Days of stay",
  "Days in last 180 days",
  "Last day to stay",
];

type CalculatorFormProps = {
  trips: TripInput[];
  result: CalculationResult | null;
  /**
   * The filled-in stays in their new order, and the ids of those with
   * errors, which are left out of the results.
   */
  onCalculate: (nextTrips: TripInput[], excludedIds: string[]) => void;
  onReset: () => void;
};

export function CalculatorForm({
  trips,
  result,
  onCalculate,
  onReset,
}: CalculatorFormProps) {
  const form = useForm<{ trips: TripInput[] }>({
    defaultValues: { trips },
    mode: "onSubmit",
  });
  const [checked, setChecked] = useState<{
    errors: ValidationErrors;
    dates: Map<string, string>;
  } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // Read out by screen readers (polite live region), e.g. "Stay 2 removed."
  const [status, setStatus] = useState("");
  // The row added last, so its entry date gets focus when it appears.
  const [focusTripId, setFocusTripId] = useState<string | null>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const resultById = useMemo(
    () => new Map(result?.trips.map((r) => [r.id, r])),
    [result],
  );

  useEffect(() => {
    form.reset({ trips });
  }, [trips, form]);

  const formTrips = useWatch({ control: form.control, name: "trips" }) ?? trips;

  const datesAbove = previousDates(formTrips);

  const errorFor = (trip: TripInput) =>
    checked?.dates.get(trip.id) === `${trip.entry}|${trip.exit}`
      ? checked.errors[trip.id]
      : undefined;

  const handleAdd = () => {
    setChecked(null);
    setNotice(null);

    const trip = createTrip();
    setFocusTripId(trip.id);
    form.setValue("trips", [...formTrips, trip]);
  };

  const handleRemove = (id: string) => {
    setChecked(null);
    setNotice(null);

    const index = formTrips.findIndex((trip) => trip.id === id);
    form.setValue(
      "trips",
      formTrips.filter((trip) => trip.id !== id),
    );
    // The removed row's button is gone: keep focus somewhere sensible.
    setStatus(`Stay ${index + 1} removed.`);
    addButtonRef.current?.focus();
  };

  const handleCalculate = form.handleSubmit(() => {
    // A row calculated last time and not edited since counts as there first,
    // so an overlap is blamed on the row that was added or changed.
    const errors = validateTrips(formTrips, (t) => {
      const r = resultById.get(t.id);
      return r !== undefined && r.entry === t.entry && r.exit === t.exit;
    });
    setChecked({
      errors,
      dates: new Map(formTrips.map((t) => [t.id, `${t.entry}|${t.exit}`])),
    });
    setNotice(null);

    const errorCount = Object.values(errors).reduce(
      (n, e) => n + Object.keys(e).length,
      0,
    );
    setStatus(
      errorCount > 0
        ? `${plural(errorCount, "date")} ${errorCount === 1 ? "needs" : "need"} fixing. Check the highlighted fields.`
        : "",
    );

    const filled = formTrips.filter((t) => !isBlank(t));
    if (filled.length === 0) {
      setNotice("Add at least one entry and exit date to calculate.");
      return;
    }

    onCalculate(
      sortStays(filled, (t) => Boolean(errors[t.id])),
      filled.filter((t) => errors[t.id]).map((t) => t.id),
    );
  });

  return (
    <Card shadow="sm" className="bg-default-100">
      <CardBody className="p-4 sm:p-5 flex flex-col gap-4">
        {/* tabIndex -1: the header's "Calculate now" button moves focus here. */}
        <h2
          id="calculator-heading"
          tabIndex={-1}
          className="text-large font-semibold outline-none"
        >
          Calculate Stays
        </h2>

        {result?.trips && <OverstayAlert trips={result.trips} />}

        <form onSubmit={handleCalculate} noValidate>
          {/* Visual column headers only: every field and value in a row
              carries its own accessible label. */}
          <div
            aria-hidden="true"
            className={clsx(
              "hidden gap-4 mb-4 px-2 text-small font-medium text-default-600 lg:grid lg:p-3",
              ROW_GRID,
            )}
          >
            {COLUMN_HEADERS.map((h) => (
              <span key={h}>{h}</span>
            ))}
          </div>

          <ul className="flex flex-col gap-4 lg:gap-0">
            <AnimatePresence initial={false} mode="popLayout">
              {formTrips.map((trip, i) => {
                const tripResult = resultById.get(trip.id);
                // The <li> is AnimatePresence's direct child, so popLayout can
                // attach its ref to it.
                return (
                  <motion.li
                    key={trip.id}
                    layout
                    initial={{
                      opacity: 0,
                      height: 0,
                      marginBottom: 0,
                      scale: 0.98,
                      y: 8,
                    }}
                    animate={{ opacity: 1, height: "auto", scale: 1, y: 0 }}
                    exit={{
                      opacity: 0,
                      height: 0,
                      marginBottom: 0,
                      scale: 0.98,
                    }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className={clsx(
                      "border-default-200 grid grid-cols-1 gap-3 rounded-large border p-4 items-center overflow-hidden lg:gap-4 lg:border-0 lg:border-t lg:rounded-none lg:p-3",
                      ROW_GRID,
                      tripResult?.overstay && "bg-danger-50/50",
                    )}
                  >
                    <TripRow
                      index={i}
                      trip={trip}
                      previousDate={datesAbove[i]}
                      autoFocus={trip.id === focusTripId}
                      error={errorFor(trip)}
                      result={tripResult}
                      control={form.control}
                      onRemove={handleRemove}
                    />
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          {notice && (
            <p role="alert" className="text-tiny text-danger pb-2">
              {notice}
            </p>
          )}
          <p role="status" className="sr-only">
            {status}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 lg:border-t border-default-200 pt-4">
            <Button
              ref={addButtonRef}
              type="button"
              variant="bordered"
              color="primary"
              startContent={<PlusIcon className="size-4" />}
              onPress={handleAdd}
            >
              Add stay
            </Button>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="light"
                color="danger"
                // Lighter hover tint keeps the red readable (see hero.ts).
                className="data-[hover=true]:bg-danger-50"
                onPress={onReset}
              >
                Reset
              </Button>
              <Button type="submit" color="primary">
                Calculate
              </Button>
            </div>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
