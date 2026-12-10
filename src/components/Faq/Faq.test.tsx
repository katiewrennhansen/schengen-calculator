import { act, fireEvent, render, screen } from "@testing-library/react";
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
    // A collapsed answer is in the page, for search engines and
    // find-in-page, but hidden from everyone else.
    const answer = screen.getByText(/there is no fixed reset date/i);
    expect(answer).toHaveAttribute("hidden", "until-found");

    fireEvent.click(question);

    expect(question).toHaveAttribute("aria-expanded", "true");
    expect(answer).not.toHaveAttribute("hidden");
  });

  it("opens an answer that find-in-page matched", () => {
    render(<Faq />);
    const question = screen.getByRole("button", {
      name: /does my allowance reset after 180 days/i,
    });
    const answer = screen.getByText(/there is no fixed reset date/i);

    // What the browser does on a match: unhide, then fire beforematch.
    answer.removeAttribute("hidden");
    act(() => {
      answer.dispatchEvent(new Event("beforematch"));
    });

    expect(question).toHaveAttribute("aria-expanded", "true");
  });
});
