import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Faq } from "./Faq.tsx";

describe("Faq", () => {
  it("lists the questions, collapsed until one is opened", () => {
    render(<Faq />);

    expect(
      screen.getByRole("heading", { name: /^faqs$/i }),
    ).toBeInTheDocument();

    const question = screen.getByRole("button", {
      name: /does my allowance reset after 180 days/i,
    });
    expect(question).toHaveAttribute("aria-expanded", "false");
    // Answers are only rendered once their item is opened.
    expect(screen.queryByText(/there is no fixed reset date/i)).toBeNull();

    fireEvent.click(question);

    expect(question).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByText(/there is no fixed reset date/i),
    ).toBeInTheDocument();
  });
});
