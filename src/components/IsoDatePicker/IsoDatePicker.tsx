import { DatePicker, type DatePickerProps } from "@heroui/react";
import type { DateValue } from "@internationalized/date";
import { useMemo, useState } from "react";

import { parseIsoDate, toIsoDate } from "@/utils/dates.ts";
import { MIN_YEAR } from "@/utils/schengen.ts";

type IsoDatePickerProps = Omit<
  DatePickerProps,
  | "value"
  | "defaultValue"
  | "onChange"
  | "minValue"
  | "maxValue"
  | "placeholderValue"
> & {
  /** "YYYY-MM-DD", or "" for no date. */
  value: string;
  /**
   * Called with "YYYY-MM-DD" when a complete date is entered, or "" when the
   * field is cleared or the date is incomplete (a year still being typed).
   */
  onChange: (iso: string) => void;
  /**
   * Also send incomplete dates, e.g. "0202-12-03" while a year is half
   * typed, so a form can flag them as invalid when it's submitted.
   */
  allowIncomplete?: boolean;
  minValue?: string;
  maxValue?: string;
  /** The month an empty calendar opens on, as "YYYY-MM-DD". */
  placeholderValue?: string;
};

/**
 * HeroUI's DatePicker, with ISO date strings in and out.
 *
 * It keeps what's being typed itself: the picker loses a half-typed value
 * whenever its `value` changes, so it can't simply be derived from the prop.
 * A new `value` from outside replaces what's shown only when it differs from
 * what this picker last sent.
 */
export function IsoDatePicker({
  value,
  onChange,
  allowIncomplete = false,
  minValue,
  maxValue,
  placeholderValue,
  ...props
}: IsoDatePickerProps) {
  const [draft, setDraft] = useState<DateValue | null>(() =>
    parseIsoDate(value),
  );
  const [shownValue, setShownValue] = useState(value);

  // What onChange sent (or would send) for the date shown now.
  const toOutput = (date: DateValue | null) =>
    !date
      ? ""
      : allowIncomplete || date.year >= MIN_YEAR
        ? toIsoDate(date)
        : "";

  if (value !== shownValue) {
    setShownValue(value);
    if (value !== toOutput(draft)) setDraft(parseIsoDate(value));
  }

  const min = useMemo(() => parseIsoDate(minValue) ?? undefined, [minValue]);
  const max = useMemo(() => parseIsoDate(maxValue) ?? undefined, [maxValue]);
  const placeholder = useMemo(
    () => parseIsoDate(placeholderValue) ?? undefined,
    [placeholderValue],
  );

  return (
    <DatePicker
      {...props}
      value={draft}
      minValue={min}
      maxValue={max}
      placeholderValue={placeholder}
      onChange={(date) => {
        setDraft(date);
        onChange(toOutput(date));
      }}
    />
  );
}
