// The form's column layout, in its own file so CalculatorSkeleton can use it
// without pulling the whole form into the page's first download.

/** Column layout shared by the header row, every stay row and the skeleton. */
export const ROW_GRID =
  "lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.3fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1.4fr)_2.5rem]";

export const COLUMN_HEADERS = [
  "Date of entry",
  "Date of exit",
  "Days of stay",
  "Days in last 180 days",
  "Last day to stay",
];
