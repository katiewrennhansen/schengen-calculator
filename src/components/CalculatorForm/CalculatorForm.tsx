import { useEffect, useMemo, useState } from "react";
import { Button } from "@heroui/react";
import { PlusIcon } from "@heroicons/react/24/outline";
import { useForm, useWatch } from "react-hook-form";
import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { COLUMN_HEADERS, ROW_GRID } from "../../constants.ts";
import { isBlank, validateTrips } from "../../utils/schengen.ts";
import type {
  CalculationResult,
  TripInput,
  ValidationErrors,
} from "../../types.ts";
import { TripRow } from "../TripRow/TripRow.tsx";

type CalculatorFormProps = {
  trips: TripInput[];
  result: CalculationResult | null;
  onCalculate: (nextTrips: TripInput[]) => void;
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

  const resultById = useMemo(
    () => new Map(result?.trips.map((r) => [r.id, r])),
    [result],
  );

  useEffect(() => {
    form.reset({ trips });
  }, [trips, form]);

  const formTrips = useWatch({ control: form.control, name: "trips" }) ?? trips;

  const errorFor = (trip: TripInput) =>
    checked?.dates.get(trip.id) === `${trip.entry}|${trip.exit}`
      ? checked.errors[trip.id]
      : undefined;

  const handleAdd = () => {
    setChecked(null);
    setNotice(null);

    const nextTrip: TripInput = {
      id: `trip-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      entry: "",
      exit: "",
    };
    form.setValue("trips", [...formTrips, nextTrip], {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleRemove = (id: string) => {
    setChecked(null);
    setNotice(null);

    form.setValue(
      "trips",
      formTrips.filter((trip) => trip.id !== id),
      { shouldDirty: true, shouldValidate: true },
    );
  };

  const handleCalculate = form.handleSubmit(() => {
    setChecked({
      errors: validateTrips(formTrips),
      dates: new Map(formTrips.map((t) => [t.id, `${t.entry}|${t.exit}`])),
    });
    setNotice(null);

    const filled = formTrips.filter((t) => !isBlank(t));
    if (filled.length === 0) {
      setNotice("Add at least one entry and exit date to calculate.");
      return;
    }

    onCalculate([...filled].sort((a, b) => a.entry.localeCompare(b.entry)));
  });

  return (
    <form onSubmit={handleCalculate} noValidate>
      <div
        className={`hidden gap-4 mb-4 px-2 text-small font-medium text-default-500 lg:grid ${ROW_GRID}`}
      >
        {COLUMN_HEADERS.map((h) => (
          <span key={h}>{h}</span>
        ))}
        <span className="sr-only">Remove</span>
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
                exit={{ opacity: 0, height: 0, marginBottom: 0, scale: 0.98 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className={clsx(
                  "border-default-200 grid grid-cols-1 gap-3 rounded-large border p-4 items-center overflow-hidden lg:gap-4 lg:border-0 lg:border-t lg:rounded-none lg:px-0 lg:py-3",
                  ROW_GRID,
                  tripResult?.overstay && "bg-danger-50/50",
                )}
              >
                <TripRow
                  index={i}
                  trip={trip}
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

      <div className="flex flex-wrap items-center justify-between gap-3 lg:border-t border-default-200 pt-4">
        <Button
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
  );
}
