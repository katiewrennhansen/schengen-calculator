import type { ReactNode } from "react";

type CellProps = {
  label: string;
  children: ReactNode;
};

export function Cell({ label, children }: CellProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      {/* Hidden visually on large screens, where the column headers show
          instead, but still read out with the value. */}
      <span className="text-small text-default-600 lg:sr-only">{label}</span>
      <div className="text-right lg:text-left">{children}</div>
    </div>
  );
}
