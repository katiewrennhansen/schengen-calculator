import { Card, CardBody, Skeleton } from "@heroui/react";
import clsx from "clsx";

import {
  COLUMN_HEADERS,
  ROW_GRID,
} from "@/components/CalculatorForm/layout.ts";

/**
 * A grey block standing in for content. HeroUI's shimmer ignores the OS
 * "reduce motion" setting, so it's switched off here when that's on.
 */
function Bar({ className }: { className: string }) {
  return (
    <Skeleton
      className={clsx(
        "rounded-medium motion-reduce:before:animate-none",
        className,
      )}
    />
  );
}

/** A date picker: optional label above a 40px input (HeroUI's md size). */
function PickerBar({ label = false }: { label?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-1.5 sm:max-w-[200px]">
      {label && <Bar className="h-4 w-28" />}
      <Bar className="h-10 w-full" />
    </div>
  );
}

/**
 * Stands in for the calculator (the stays form, "Your allowance" and "Plan a
 * stay") in the prerendered page, until CalculatorTool loads. Same cards,
 * spacing and columns, so nothing jumps when the real thing appears.
 */
export function CalculatorSkeleton() {
  return (
    <>
      <Card shadow="sm" className="bg-default-100">
        <CardBody className="flex flex-col gap-4 p-4 sm:p-5">
          {/* The real heading, with the same id, so "Calculate now" can move
              focus here if it's pressed before the calculator has loaded. */}
          <h2
            id="calculator-heading"
            tabIndex={-1}
            className="text-large font-semibold outline-none"
          >
            Calculate Stays
          </h2>
          <p className="sr-only">Loading the calculator…</p>

          <div aria-hidden="true">
            <div
              className={clsx(
                "mb-4 hidden gap-4 px-2 text-small font-medium text-default-600 lg:grid lg:p-3",
                ROW_GRID,
              )}
            >
              {COLUMN_HEADERS.map((header) => (
                <span key={header}>{header}</span>
              ))}
            </div>

            {/* One stay row, laid out like TripRow. */}
            <div
              className={clsx(
                "grid grid-cols-1 items-center gap-3 rounded-large border border-default-200 p-4 lg:gap-4 lg:rounded-none lg:border-0 lg:border-t lg:p-3",
                ROW_GRID,
              )}
            >
              {[0, 1].map((i) => (
                <div key={i} className="flex flex-col gap-1">
                  {/* Mobile label, shown where the column headers are hidden. */}
                  <Bar className="h-4 w-24 lg:hidden" />
                  <Bar className="h-10 w-full" />
                </div>
              ))}
              <Bar className="h-4 w-8" />
              <Bar className="h-6 w-16 rounded-full" />
              <Bar className="h-4 w-28" />
              <div className="flex justify-end">
                <Bar className="size-8" />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-default-200 pt-4 lg:border-t">
              <Bar className="h-10 w-32" />
              <div className="flex gap-3">
                <Bar className="h-10 w-20" />
                <Bar className="h-10 w-28" />
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* "Your allowance" */}
      <Card shadow="sm" className="bg-default-100" aria-hidden="true">
        <CardBody className="gap-5 p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row">
            <div className="flex flex-col gap-2">
              <Bar className="h-6 w-40" />
              <Bar className="h-4 w-64 max-w-full" />
            </div>
            <PickerBar label />
          </div>
          <Bar className="h-3 w-full rounded-full" />
          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col gap-2">
                <Bar className="h-4 w-28" />
                <Bar className="h-9 w-20" />
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* "Plan a stay" */}
      <Card shadow="sm" className="bg-default-100" aria-hidden="true">
        <CardBody className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-2">
            <Bar className="h-6 w-28" />
            <Bar className="h-4 w-72 max-w-full" />
          </div>
          <PickerBar label />
        </CardBody>
      </Card>
    </>
  );
}
