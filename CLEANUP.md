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

- [ ] **[src/utils/storage.ts](src/utils/storage.ts) isn't used by the app**; only a test imports it, so nothing is saved to localStorage. Either connect it to the app or delete it and its test in `schengen.test.ts`. If you keep it:
  - [ ] Merge the near-duplicate `savePersistedState` and `savePersistedTrips`.
  - [ ] Use `todayIso()` instead of the UTC `toISOString()` fallback.
- [ ] **Shrink [src/utils/dates.ts](src/utils/dates.ts).** The `Date` and `string` branches of `toIsoDate` are never reached, and the `Date` branch would give an off-by-one date in some time zones. `isCalendarDateLike` isn't needed because a `CalendarDate` already gives ISO format from `.toString()`.
- [ ] **Remove the unused `@` alias** in [vite.config.ts](vite.config.ts); every import is relative.
- [ ] **Drop `react-icons`**, used for a single airplane icon. Heroicons `PaperAirplaneIcon` can replace it. ([src/components/Header/Header.tsx:3](src/components/Header/Header.tsx#L3))
- [ ] **Remove the "None within the next 180 days" branch.** It can never show, because `nextEntry` is always found within 180 days. ([src/components/Summary/Summary.tsx:97](src/components/Summary/Summary.tsx#L97))

## Duplication and simplification

- [ ] **`resultById?.get`:** drop the `?.`, since `resultById` is always a `Map`. ([src/components/CalculatorForm/CalculatorForm.tsx:105](src/components/CalculatorForm/CalculatorForm.tsx#L105))
- [ ] **Make trip IDs in one place:** `handleAdd` should call `createTrip()` instead of building its own `trip-${Date.now()}-…` ID. ([src/components/CalculatorForm/CalculatorForm.tsx:51](src/components/CalculatorForm/CalculatorForm.tsx#L51))
- [ ] **Switch to `useFieldArray`.** It replaces `handleAdd`, `handleRemove`, `useWatch` and the `formTrips` fallback. Drop `shouldValidate: true`, which does nothing because no validation rules are registered.
- [ ] **`buildPlan`:**
  - [x] Keep the `maxContinuousStay` result from the search loop instead of computing it again for `nextEntry`.
  - [x] Simplify the `nextLastDay` expression to `allowance?.lastDay != null ? fromDayNumber(allowance.lastDay) : null`.
- [ ] **Make the day counting faster (optional).** `maxContinuousStay` copies the set and runs a 180-day scan for each day, and `buildPlan` can repeat that for up to 180 start days. Prefix sums over day numbers would make each window count instant.
- [ ] **[src/components/TripRow/TripRow.tsx](src/components/TripRow/TripRow.tsx):**
  - [ ] Use one value instead of both `over` and `result?.overstay`.
  - [ ] Use `MAX_DAYS` instead of the hard-coded `"/ 90"`, and give the `80` warning threshold a name.
  - [ ] Type the `error` prop as `ValidationErrors[string]` instead of repeating its shape.
  - [ ] Remove `labelPlacement="inside"` from the entry picker; it has no label.
- [ ] **Small things:**
  - [x] Stop running `validateTrips` on every render in `Calculator.tsx` (it's now inside the result's `useMemo`).
  - [ ] Replace `min-h-[calc(100vh-0px)]` with `min-h-screen` in `App.tsx`.
  - [ ] Resolve the conflict between `bg-slate-950` in `App.tsx` and `bg-background` on `body`.
  - [ ] Remove the line breaks and indentation inside the `Alert` description string in `Calculator.tsx`.
  - [ ] Remove the leading space in the `format` script in `package.json`.
