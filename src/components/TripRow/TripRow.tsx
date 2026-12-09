import { TrashIcon } from "@heroicons/react/24/outline";
import { Button, Chip, DatePicker } from "@heroui/react";
import { useMemo } from "react";
import { type Control, Controller } from "react-hook-form";

import { Cell } from "@/components/Cell/Cell.tsx";
import type { TripInput, TripResult, ValidationErrors } from "@/types.ts";
import { parseIsoDate, toIsoDate } from "@/utils/dates.ts";
import { formatDate, plural } from "@/utils/format.ts";
import { MAX_DAYS } from "@/utils/schengen.ts";

/** HeroUI's default error red is under 4.5:1 contrast at this small size. */
const ERROR_CONTRAST = { errorMessage: "text-danger-600" };

/** From this many days in the window, the count is shown as a warning. */
const NEAR_LIMIT_DAYS = 80;

type TripRowProps = {
  index: number;
  trip: TripInput;
  /** The last date set on the rows above, so empty calendars open near it. */
  previousDate?: string;
  /** Focus the entry date when the row appears (a stay that was just added). */
  autoFocus?: boolean;
  error?: ValidationErrors[string];
  result?: TripResult;
  control: Control<{ trips: TripInput[] }>;
  onRemove: (id: string) => void;
};

export function TripRow({
  index,
  trip,
  previousDate,
  autoFocus = false,
  error,
  result,
  control,
  onRemove,
}: TripRowProps) {
  const entryValue = useMemo(() => parseIsoDate(trip.entry), [trip.entry]);
  const exitValue = useMemo(() => parseIsoDate(trip.exit), [trip.exit]);
  // The month an empty picker's calendar opens on (no date is filled in).
  const previousValue = useMemo(
    () => parseIsoDate(previousDate) ?? undefined,
    [previousDate],
  );
  const chipColor = result?.overstay
    ? "danger"
    : result && result.daysInLast180 >= NEAR_LIMIT_DAYS
      ? "warning"
      : "success";

  return (
    <>
      <div className="flex flex-col gap-1">
        {/* The header row labels the columns on large screens. Screen
            readers get the picker's own aria-label instead. */}
        <span
          aria-hidden="true"
          className="text-small text-default-600 lg:hidden"
        >
          Date of entry
        </span>
        <Controller
          name={`trips.${index}.entry`}
          control={control}
          render={({ field }) => (
            <DatePicker
              variant="bordered"
              aria-label={`Date of entry, stay ${index + 1}`}
              autoFocus={autoFocus}
              value={entryValue}
              placeholderValue={previousValue}
              onChange={(date) => {
                field.onChange(date ? toIsoDate(date) : "");
              }}
              isInvalid={!!error?.entry}
              errorMessage={error?.entry}
              classNames={ERROR_CONTRAST}
            />
          )}
        />
      </div>
      <div className="flex flex-col gap-1">
        <span
          aria-hidden="true"
          className="text-small text-default-600 lg:hidden"
        >
          Date of exit
        </span>
        <Controller
          name={`trips.${index}.exit`}
          control={control}
          render={({ field }) => (
            <DatePicker
              variant="bordered"
              aria-label={`Date of exit, stay ${index + 1}`}
              minValue={entryValue ?? undefined}
              value={exitValue}
              placeholderValue={entryValue ?? previousValue}
              onChange={(date) => {
                field.onChange(date ? toIsoDate(date) : "");
              }}
              isInvalid={!!error?.exit}
              errorMessage={error?.exit}
              classNames={ERROR_CONTRAST}
            />
          )}
        />
      </div>

      <Cell label="Days of stay">
        <span className="font-medium">
          {result ? result.daysOfStay : "\u2013"}
        </span>
      </Cell>

      <Cell label="Days in last 180 days">
        {result ? (
          <Chip size="sm" variant="flat" color={chipColor}>
            {result.daysInLast180} / {MAX_DAYS}
          </Chip>
        ) : (
          <span>{"\u2013"}</span>
        )}
      </Cell>

      <Cell label="Last day to stay">
        {result ? (
          <div className="flex flex-col">
            <span className="font-medium">
              {result.lastDayToStay
                ? formatDate(result.lastDayToStay)
                : "No days available"}
            </span>
            <span className="text-tiny text-default-600">
              {result.lastDayToStay
                ? `${plural(result.maxStayDays, "day")} max on this entry`
                : "Allowance used up on entry"}
            </span>
            {result.overstay && (
              <span className="mt-1 text-tiny font-medium text-danger-600">
                Over the limit by {plural(result.excessDays, "day")} from{" "}
                {formatDate(result.firstOverstayDate)}
              </span>
            )}
          </div>
        ) : (
          <span>{"\u2013"}</span>
        )}
      </Cell>

      <div className="flex justify-end lg:pt-1">
        <Button
          isIconOnly
          size="sm"
          variant="light"
          color="danger"
          aria-label={`Remove stay ${index + 1}`}
          onPress={() => onRemove(trip.id)}
        >
          <TrashIcon className="size-4" />
        </Button>
      </div>
    </>
  );
}
