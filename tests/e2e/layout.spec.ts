import { expect, test, type Page } from "@playwright/test";
import { compareBoxes, desktopOnly, openSampleResults } from "./helpers";

const widths = [320, 390, 768, 834, 1024, 1280];

async function horizontalOverflow(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

test.describe("no horizontal scrolling", () => {
  for (const width of widths) {
    test(`at ${width}px`, async ({ page }) => {
      test.skip(desktopOnly(test.info()), "sets its own viewport");
      await page.setViewportSize({ width, height: 900 });

      for (const path of ["/", "/quote", "/results"]) {
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        expect(await horizontalOverflow(page), `${path} at ${width}px`).toBeLessThanOrEqual(0);
      }

      await openSampleResults(page);
      for (let i = 0; i < 3; i++) await compareBoxes(page).nth(i).check();
      expect(await horizontalOverflow(page), `results with tray at ${width}px`).toBeLessThanOrEqual(0);

      await page.goto("/quote?step=driver");
      await expect(page.getByRole("heading", { level: 2, name: "Main driver" })).toBeVisible();
      expect(await horizontalOverflow(page), `driver step at ${width}px`).toBeLessThanOrEqual(0);
    });
  }
});
