import { waitFor } from "@testing-library/react";
import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Root } from "@/Root.tsx";

/**
 * The page as the build prerenders it. HeroUI picks useLayoutEffect when it
 * sees a window, which this test environment has but the real prerender
 * (plain Node) doesn't, so React's server warning about it is silenced here.
 */
const prerender = (): string => {
  const error = console.error;
  const spy = vi.spyOn(console, "error").mockImplementation((...args) => {
    if (
      !String(args[0]).includes("useLayoutEffect does nothing on the server")
    ) {
      error(...args);
    }
  });
  try {
    return renderToString(<Root />);
  } finally {
    spy.mockRestore();
  }
};

describe("prerendered page", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  it("has the content search engines need, without the calculator", () => {
    const html = prerender();

    expect(html).toContain("Schengen Visa Calculator");
    expect(html).toContain("What is the 90/180-day rule?");
    // A collapsed FAQ answer is still in the HTML.
    expect(html).toContain("border guards decide how long you can stay");
    expect(html).toContain("Loading the calculator");
  });

  it("hydrates in the browser without mismatches, then shows the calculator", async () => {
    const container = document.createElement("div");
    container.innerHTML = prerender();
    document.body.appendChild(container);

    const consoleErrors = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    const recoverable: unknown[] = [];
    await act(async () => {
      hydrateRoot(container, <Root />, {
        onRecoverableError: (error) => recoverable.push(error),
      });
    });

    expect(recoverable).toEqual([]);
    expect(consoleErrors).not.toHaveBeenCalled();
    // The calculator loads as a separate file, just after hydration.
    await waitFor(() => {
      expect(container.textContent).toContain("Add stay");
    });
    expect(container.textContent).not.toContain("Loading the calculator");
  });
});
