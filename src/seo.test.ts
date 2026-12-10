import { expect, test } from "vitest";

import { FAQS } from "@/content/faqs.ts";

import { headTags, robotsTxt, SITE_URL, sitemapXml, TITLE } from "./seo.ts";

const jsonLd = (html: string) =>
  [
    ...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g),
  ].map((m) => JSON.parse(m[1]));

test("head tags include the title, canonical URL and preview tags", () => {
  const html = headTags();
  expect(html).toContain(`<title>${TITLE}</title>`);
  expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/" />`);
  expect(html).toContain('property="og:image"');
  expect(html).toContain('name="twitter:card"');
});

test("structured data is valid JSON with every FAQ", () => {
  const [app, faq] = jsonLd(headTags());
  expect(app["@type"]).toBe("WebApplication");
  expect(faq["@type"]).toBe("FAQPage");
  expect(faq.mainEntity).toHaveLength(FAQS.length);
  expect(faq.mainEntity[0]).toEqual({
    "@type": "Question",
    name: FAQS[0].question,
    acceptedAnswer: { "@type": "Answer", text: FAQS[0].answer },
  });
});

test("robots.txt and the sitemap point at the site", () => {
  expect(robotsTxt()).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  expect(sitemapXml("2026-12-10")).toContain(`<loc>${SITE_URL}/</loc>`);
  expect(sitemapXml("2026-12-10")).toContain("<lastmod>2026-12-10</lastmod>");
});
