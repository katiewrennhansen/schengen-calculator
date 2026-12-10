import { fileURLToPath } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

import { headTags, robotsTxt, sitemapXml } from "./src/seo.ts";

/** Adds the SEO tags to index.html, and robots.txt and sitemap.xml to the build. */
const seo = (): Plugin => {
  let ssrBuild = false;
  return {
    name: "seo",
    configResolved: (config) => {
      ssrBuild = Boolean(config.build.ssr);
    },
    transformIndexHtml: (html) =>
      html.replace("</head>", `  ${headTags()}\n  </head>`),
    generateBundle() {
      if (ssrBuild) return;
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: robotsTxt(),
      });
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: sitemapXml(today),
      });
    },
  };
};

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), seo()],
  resolve: {
    // Keep in sync with "paths" in tsconfig.json.
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.ts",
  },
});
