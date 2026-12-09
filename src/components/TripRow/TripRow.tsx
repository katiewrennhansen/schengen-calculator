import { Button, Chip, DatePicker } from "@heroui/react";
import { TrashIcon } from "@heroicons/react/24/outline";
import { useMemo } from "react";
import { type Control, Controller } from "react-hook-form";
import { parseIsoDate, toIsoDate } from "../../utils/dates.ts";
import { formatDate, plural } from "../../utils/format.ts";
import type { TripInput, TripResult } from "../../types.ts";
import { Cell } from "../Cell/Cell.tsx";

type TripRowProps = {
  index: number;
  trip: TripInput;
  error?: { entry?: string; exit?: string };
  result?: TripResult;
  control: Control<{ trips: TripInput[] }>;
  onRemove: (id: string) => void;
};

export function TripRow({
  index,
  trip,
  error,
  result,
  control,
  onRemove,
}: TripRowProps) {
  const entryValue = useMemo(() => parseIsoDate(trip.entry), [trip.entry]);
  const exitValue = useMemo(() => parseIsoDate(trip.exit), [trip.exit]);
  const chipColor = result?.overstay
    ? "danger"
    : result && result.daysInLast180 >= 80
      ? "warning"
      : "success";

  return (
    <>
      <Controller
        name={`trips.${index}.entry`}
        control={control}
        render={({ field }) => (
          <DatePicker
            variant="bordered"
            aria-label={`Date of entry, stay ${index + 1}`}
            labelPlacement="inside"
            value={entryValue}
            onChange={(date) => {
              field.onChange(date ? toIsoDate(date) : "");
            }}
            isInvalid={!!error?.entry}
            errorMessage={error?.entry}
          />
        )}
      />
      <Controller
        name={`trips.${index}.exit`}
        control={control}
        render={({ field }) => (
          <DatePicker
            variant="bordered"
            aria-label={`Date of exit, stay ${index + 1}`}
            minValue={entryValue ?? undefined}
            value={exitValue}
            onChange={(date) => {
              field.onChange(date ? toIsoDate(date) : "");
            }}
            isInvalid={!!error?.exit}
            errorMessage={error?.exit}
          />
        )}
      />

      <Cell label="Days of stay">
        <span className="font-medium">
          {result ? result.daysOfStay : "\u2013"}
        </span>
      </Cell>

      <Cell label="Days in last 180 days">
        {result ? (
          <Chip size="sm" variant="flat" color={chipColor}>
            {result.daysInLast180} / 90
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
            <span className="text-tiny text-default-500">
              {result.lastDayToStay
                ? `${plural(result.maxStayDays, "day")} max on this entry`
                : "Allowance used up on entry"}
            </span>
            {result.overstay && (
              <span className="mt-1 text-tiny font-medium text-danger">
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
