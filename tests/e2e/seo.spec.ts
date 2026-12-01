import { expect, test } from "@playwright/test";
import { desktopOnly } from "./helpers";

// Server output only: run once.
test.beforeEach(() => {
  test.skip(desktopOnly(test.info()), "checks HTML, not the device");
});

test("landing page has full metadata and valid JSON-LD", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Coverly: Car insurance quotes, compared in minutes");
  await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");

  const meta = (selector: string) => page.locator(selector).first();
  await expect(meta('meta[name="description"]')).toHaveAttribute("content", /six insurers/);
  await expect(meta('link[rel="canonical"]')).toHaveAttribute("href", /^https?:\/\/[^/]+\/?$/);
  await expect(meta('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
  for (const property of ["og:title", "og:description", "og:url", "og:image", "og:type", "og:site_name", "og:locale"]) {
    await expect(meta(`meta[property="${property}"]`), property).toHaveAttribute("content", /.+/);
  }
  await expect(meta('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");

  const raw = await page.locator('script[type="application/ld+json"]').textContent();
  const jsonLd = JSON.parse(raw!);
  const types = jsonLd["@graph"].map((node: { "@type": string }) => node["@type"]);
  expect(types).toEqual(["Organization", "WebSite", "WebPage", "FAQPage"]);
  const faq = jsonLd["@graph"].find((node: { "@type": string }) => node["@type"] === "FAQPage");
  await expect(page.locator("#faq details")).toHaveCount(faq.mainEntity.length);
});

test("each page has one robots tag and a preview image", async ({ page }) => {
  for (const [path, robots] of [
    ["/", "index, follow"],
    ["/quote", "index, follow"],
    ["/results", "noindex, follow"],
  ]) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]'), path).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]'), path).toHaveAttribute("content", robots);
    await expect(page.locator('meta[property="og:image"]'), path).toHaveCount(1);
  }
});

test("robots.txt, sitemap and OG image are served", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  expect(robots).toMatch(/Sitemap: .+\/sitemap\.xml/);

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap.match(/<loc>/g)).toHaveLength(2);
  expect(sitemap).not.toContain("/results");

  const og = await request.get("/opengraph-image");
  expect(og.status()).toBe(200);
  expect(og.headers()["content-type"]).toBe("image/png");
});

test("responses carry the security headers", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["x-powered-by"]).toBeUndefined();
});
