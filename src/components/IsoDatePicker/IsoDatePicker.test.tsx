import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { IsoDatePicker } from "./IsoDatePicker.tsx";

/** Keeps the value in state, like a real parent does. */
function Harness({
  initial,
  allowIncomplete,
  onChange,
}: {
  initial: string;
  allowIncomplete?: boolean;
  onChange: (iso: string) => void;
}) {
  const [value, setValue] = useState(initial);
  return (
    <IsoDatePicker
      aria-label="Date"
      value={value}
      allowIncomplete={allowIncomplete}
      onChange={(iso) => {
        setValue(iso);
        onChange(iso);
      }}
    />
  );
}

const segment = (name: "month" | "day" | "year") =>
  screen
    .getAllByRole("spinbutton")
    .find((s) => s.getAttribute("aria-label")?.startsWith(name)) as HTMLElement;

const shown = () =>
  ["month", "day", "year"].map((n) => segment(n as "month").textContent);

describe("IsoDatePicker", () => {
  it("shows an ISO date and sends complete dates as ISO strings", () => {
    const onChange = vi.fn();
    render(<Harness initial="2026-03-03" onChange={onChange} />);
    expect(shown()).toEqual(["03", "03", "2026"]);

    fireEvent.keyDown(segment("day"), { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith("2026-03-04");
  });

  it('sends "" for a half-typed year but keeps it on screen', () => {
    const onChange = vi.fn();
    render(<Harness initial="2026-03-03" onChange={onChange} />);

    fireEvent.keyDown(segment("year"), { key: "Backspace" });
    expect(onChange).toHaveBeenLastCalledWith("");
    expect(shown()).toEqual(["03", "03", "202"]);
  });

  it("with allowIncomplete, sends the half-typed date and keeps it on screen", () => {
    const onChange = vi.fn();
    render(
      <Harness initial="2026-03-03" allowIncomplete onChange={onChange} />,
    );

    fireEvent.keyDown(segment("year"), { key: "Backspace" });
    expect(onChange).toHaveBeenLastCalledWith("0202-03-03");
    expect(shown()).toEqual(["03", "03", "202"]);
  });

  it('keeps a half-typed year when the parent ignores ""', () => {
    const { rerender } = render(
      <IsoDatePicker
        aria-label="Date"
        value="2026-03-03"
        onChange={() => {}}
      />,
    );
    fireEvent.keyDown(segment("year"), { key: "Backspace" });
    rerender(
      <IsoDatePicker
        aria-label="Date"
        value="2026-03-03"
        onChange={() => {}}
      />,
    );
    expect(shown()).toEqual(["03", "03", "202"]);
  });

  it("shows a new value set from outside", () => {
    const { rerender } = render(
      <IsoDatePicker
        aria-label="Date"
        value="2026-03-03"
        onChange={() => {}}
      />,
    );
    rerender(
      <IsoDatePicker
        aria-label="Date"
        value="2025-01-15"
        onChange={() => {}}
      />,
    );
    expect(shown()).toEqual(["01", "15", "2025"]);
  });
});
