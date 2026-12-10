// Puts the prerendered page into dist/index.html, so search engines and link
// previews get the content without running JavaScript. Runs after both
// builds in `npm run build`.

import { readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const serverDir = join(root, "dist-server");
const indexPath = join(root, "dist", "index.html");

const { render } = await import(join(serverDir, "entry-server.js"));
const html = await readFile(indexPath, "utf8");

const placeholder = '<div id="root"></div>';
if (!html.includes(placeholder)) {
  throw new Error(`prerender: ${placeholder} not found in dist/index.html`);
}

await writeFile(
  indexPath,
  html.replace(placeholder, `<div id="root">${render()}</div>`),
);
await rm(serverDir, { recursive: true, force: true });
