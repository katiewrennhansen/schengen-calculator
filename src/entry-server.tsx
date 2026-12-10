import { renderToString } from "react-dom/server";

import { Root } from "@/Root.tsx";

/** The page as HTML, for scripts/prerender.mjs to put in dist/index.html. */
export const render = (): string => renderToString(<Root />);
