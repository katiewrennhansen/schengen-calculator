import "./index.css";

import { createRoot, hydrateRoot } from "react-dom/client";

import { Root } from "@/Root.tsx";

const container = document.getElementById("root")!;

// The built page arrives prerendered (see scripts/prerender.mjs): attach to
// that HTML. The dev server sends an empty page, so render from scratch.
if (container.hasChildNodes()) {
  hydrateRoot(container, <Root />);
} else {
  createRoot(container).render(<Root />);
}
