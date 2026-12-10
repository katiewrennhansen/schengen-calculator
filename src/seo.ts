// What search engines and link previews see. vite.config.ts adds these tags
// to index.html and writes robots.txt and sitemap.xml at build time.
// Relative imports only: the Vite config reads this file, and the @/ alias
// isn't available there.

import { FAQS } from "./content/faqs.ts";

/** The live address. Change it here when the site moves to its own domain. */
export const SITE_URL = "https://schengen-calculator-gray.vercel.app";

export const TITLE = "Schengen Calculator – 90/180 Day Rule Stay Calculator";

export const DESCRIPTION =
  "Free Schengen 90/180-day calculator. Add your trips to see how many days you have left and how long your next stay can be.";

/** Preview image for shared links. Its real size, so previews lay out right. */
const IMAGE = { path: "/schengen-map.png", width: 1312, height: 1199 };

const escapeHtml = (text: string): string =>
  text
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

/** JSON for a <script> tag: "<" is escaped so the text can't close the tag. */
const jsonForScript = (data: unknown): string =>
  JSON.stringify(data).replace(/</g, "\\u003c");

export const structuredData = (): object[] => [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Schengen Calculator",
    url: `${SITE_URL}/`,
    description: DESCRIPTION,
    applicationCategory: "TravelApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  },
];

/** Everything added to <head>: title, description, canonical, previews, JSON-LD. */
export const headTags = (): string => {
  const url = `${SITE_URL}/`;
  const image = `${SITE_URL}${IMAGE.path}`;
  const meta = (attr: "name" | "property", key: string, value: string) =>
    `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`;

  return [
    `<title>${escapeHtml(TITLE)}</title>`,
    meta("name", "description", DESCRIPTION),
    `<link rel="canonical" href="${url}" />`,
    meta("property", "og:type", "website"),
    meta("property", "og:url", url),
    meta("property", "og:title", TITLE),
    meta("property", "og:description", DESCRIPTION),
    meta("property", "og:image", image),
    meta("property", "og:image:width", String(IMAGE.width)),
    meta("property", "og:image:height", String(IMAGE.height)),
    meta("property", "og:image:alt", "Map of the Schengen Area"),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", TITLE),
    meta("name", "twitter:description", DESCRIPTION),
    meta("name", "twitter:image", image),
    ...structuredData().map(
      (data) =>
        `<script type="application/ld+json">${jsonForScript(data)}</script>`,
    ),
  ].join("\n    ");
};

export const robotsTxt = (): string =>
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;

export const sitemapXml = (lastModified: string): string =>
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${lastModified}</lastmod>
  </url>
</urlset>
`;
