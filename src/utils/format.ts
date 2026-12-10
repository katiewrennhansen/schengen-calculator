import { format, parseISO } from "date-fns";

import { toDayNumber } from "./schengen.ts";

/** "2026-03-03" -> "March 3rd 2026". Returns "–" for empty / invalid input. */
export const formatDate = (iso: string | null): string => {
  if (!iso || toDayNumber(iso) === null) return "–";
  return format(parseISO(iso), "MMMM do yyyy");
};

export const plural = (n: number, word: string) =>
  `${n} ${word}${n === 1 ? "" : "s"}`;
