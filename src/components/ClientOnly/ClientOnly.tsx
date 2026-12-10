import { type ReactNode, useSyncExternalStore } from "react";

type ClientOnlyProps = {
  children: ReactNode;
  /** Shown in the prerendered HTML, until the page loads in the browser. */
  fallback?: ReactNode;
};

const subscribe = () => () => {};

/**
 * Renders `children` only in the browser. For content that depends on the
 * visitor, like today's date or their date format: prerendered at build
 * time, it wouldn't match what the browser renders.
 */
export function ClientOnly({ children, fallback = null }: ClientOnlyProps) {
  // false while prerendering and during hydration, true straight after.
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return isClient ? children : fallback;
}
