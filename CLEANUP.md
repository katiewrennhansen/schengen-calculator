# Cleanup checklist

Findings from a code review on 2026-12-09. Bugs come first, then unused code, then duplication and simplification.

## Bugs

- [x] **Overlap check depends on the order of the stays.** `validateTrips` sorts by entry date only, so two stays with the same entry date (e.g. 5–10 Jan and 5–5 Jan) are flagged as overlapping in one order but not the other. Sort ties by exit date: `a.entry - b.entry || a.exit - b.exit`. ([src/utils/schengen.ts:142](src/utils/schengen.ts#L142))
- [x] **The allowance summary ignores trips on or after the "check allowance on" date.** With one stay from 1 Jan to 31 Mar checked on 1 Feb, it shows 58 days remaining and "next stay: 1 Feb – 31 Mar", although the user is already in the area. `countInWindow` only looks backward, and `maxContinuousStay` drops days `>= entry`. Show a "currently in Schengen until …" state, or start the next-entry search after the last planned day. ([src/utils/schengen.ts:209-235](src/utils/schengen.ts#L209-L235))
- [x] **Error messages stay up after the date is fixed.** Dates are only validated on Calculate, so half-typed dates never show an error; a row's error is hidden once that row is edited. Results still reflect the last calculation until Calculate is clicked again (deliberate). ([src/components/CalculatorForm/CalculatorForm.tsx](src/components/CalculatorForm/CalculatorForm.tsx))
- [x] **Clearing the "Check allowance on" date leaves the picker blank while the summary uses today.** Clearing sets `referenceDate` to `""`, and `buildPlan` falls back to `todayIso()` without saying so. Either don't allow an empty value or put today into the state too. ([src/components/Summary/Summary.tsx:53](src/components/Summary/Summary.tsx#L53))
- [x] **Reset doesn't reset `referenceDate`.** ([src/components/Calculator/Calculator.tsx:38](src/components/Calculator/Calculator.tsx#L38))
- [x] **`tsc` fails** (the Vite build doesn't type-check, so this goes unnoticed):
  - [x] `import.meta.env` is untyped in `Header.tsx:76`. Add `"vite/client"` to `types` in [tsconfig.json](tsconfig.json).
  - [x] `children` is `unknown` in the framer-motion mock at [src/test/setup.ts:26](src/test/setup.ts#L26).
- [x] **`npm run lint` reports 507 errors, all in `.vite/deps/`** (Vite's prebundled dependency cache). Add `".vite/**"` to `ignores` in [eslint.config.mjs](eslint.config.mjs). Remove the `--ext` flag from the lint scripts too; flat config ignores it.
- [x] **A removed row can show the wrong values while it animates out.** `AnimatePresence` keeps the old row rendered with its old `index`, so its `Controller`s point at `trips.${index}`, which now belongs to a different stay or doesn't exist. Fixed by showing dates from the row's own `trip` prop. (`useFieldArray` alone wouldn't fix this: its field names still use the index.) ([src/components/TripRow/TripRow.tsx:53](src/components/TripRow/TripRow.tsx#L53))

## Unused code

- [x] **Deleted `src/utils/storage.ts`** and its test. It was never used by the app, so nothing was being saved to localStorage.
- [x] **Shrink [src/utils/dates.ts](src/utils/dates.ts).** The `Date` and `string` branches of `toIsoDate` are never reached, and the `Date` branch would give an off-by-one date in some time zones. `isCalendarDateLike` isn't needed because a `CalendarDate` already gives ISO format from `.toString()`.
- [x] **`@` alias:** was set up in Vite only and unused. It's now in both [vite.config.ts](vite.config.ts) and [tsconfig.json](tsconfig.json), and every import that used `../` now uses `@/`.
- [x] **Remove the "None within the next 180 days" branch.** It can never show, because `nextEntry` is always found within 180 days. `Plan.nextEntry` and `nextLastDay` are now always strings.

## Duplication and simplification

- [x] **`resultById?.get`:** drop the `?.`, since `resultById` is always a `Map`. ([src/components/CalculatorForm/CalculatorForm.tsx:105](src/components/CalculatorForm/CalculatorForm.tsx#L105))
- [x] **Make trip IDs in one place:** `handleAdd` should call `createTrip()` instead of building its own `trip-${Date.now()}-…` ID. ([src/components/CalculatorForm/CalculatorForm.tsx:51](src/components/CalculatorForm/CalculatorForm.tsx#L51))
- [x] ~~Switch to `useFieldArray`~~ **Skipped:** its `fields` hold a snapshot from the last add or remove, not live values, so `useWatch` would still be needed, and it replaces each row's `id` with its own. Removed the no-op `shouldDirty` and `shouldValidate` options instead.
- [x] **`buildPlan`:**
  - [x] Keep the `maxContinuousStay` result from the search loop instead of computing it again for `nextEntry`.
  - [x] Simplify the `nextLastDay` expression to `allowance?.lastDay != null ? fromDayNumber(allowance.lastDay) : null`.
- [x] **Make the day counting faster.** `maxContinuousStay` now slides a running count along the window instead of rescanning 180 days for each day and copying the set: about 180 steps per call instead of about 32,000. Checked against the old version on 3,000 random cases.
- [x] **[src/components/TripRow/TripRow.tsx](src/components/TripRow/TripRow.tsx):**
  - [x] Use one value instead of both `over` and `result?.overstay`.
  - [x] Use `MAX_DAYS` instead of the hard-coded `"/ 90"`, and give the `80` warning threshold a name.
  - [x] Type the `error` prop as `ValidationErrors[string]` instead of repeating its shape.
  - [x] Remove `labelPlacement="inside"` from the entry picker; it has no label.
- [x] **Small things:**
  - [x] Stop running `validateTrips` on every render in `Calculator.tsx` (it's now inside the result's `useMemo`).
  - [x] Replace `min-h-[calc(100vh-0px)]` with `min-h-screen` in `App.tsx`.
  - [x] Resolve the conflict between `bg-slate-950` in `App.tsx` and `bg-background` on `body`: the page background now lives on `body` only, so overscroll matches the page.
  - [x] Remove the line breaks and indentation inside the `Alert` description string in `Calculator.tsx`.
  - [x] Remove the leading space in the `format` script in `package.json`.

  # General Changes
  - [x] Update date formatting from 03 March 2026 -> March 3rd 2026
  - [x] Constants in constants.ts are each only used in one place. remove constants file and move each constant to the file where it is used
  - [x] Add lint rule to sort imports (`eslint-plugin-simple-import-sort`; `npm run lint:fix` sorts them)
  - [x] Add clsx libraty instead of using template strings for class names
  - [x] Calendar should default to the month of the previously set input. For example, if a user selects dates in march, the next row should have the start date open the calendar to the month of march.
