import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page, type TestInfo } from "@playwright/test";

/** axe rule sets checked on every page state: WCAG 2.0–2.2 A/AA plus best practices. */
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

export async function expectNoAxeViolations(page: Page, state: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  const summary = violations.map(
    (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
  );
  expect(summary, `axe violations: ${state}`).toEqual([]);
}

/**
 * Press Tab (or Shift+Tab) until `target` has focus. Fails if it's never
 * reached, which also proves the control is in the keyboard tab order.
 */
export async function tabTo(page: Page, target: Locator, { reverse = false, max = 80 } = {}) {
  await target.waitFor();
  for (let i = 0; i < max; i++) {
    await page.keyboard.press(reverse ? "Shift+Tab" : "Tab");
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error(`Couldn't reach ${target} with ${reverse ? "Shift+Tab" : "Tab"} in ${max} presses`);
}

/** The polite live region of the visible route (hidden Activity routes keep theirs in the DOM). */
export function liveRegion(page: Page) {
  return page.locator('[role="status"][aria-live="polite"]').filter({ visible: true });
}

/** The results page with the sample answers loaded. */
export async function openSampleResults(page: Page) {
  await page.goto("/results");
  await page.getByRole("button", { name: "See sample results" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "6 quotes", exact: true })).toBeVisible();
  await expect(quoteCards(page)).toHaveCount(6);
}

/** The review step with the sample answers loaded. */
export async function openSampleReview(page: Page) {
  await page.goto("/quote");
  await page.getByRole("button", { name: "Use sample answers" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Check your answers" })).toBeVisible();
}

export const quoteCards = (page: Page) => page.locator("main ol > li article");
export const compareBoxes = (page: Page) => page.locator('main ol input[type="checkbox"]');

/** For tests that set their own viewport widths: run them once, not per project. */
export function desktopOnly(testInfo: TestInfo) {
  return testInfo.project.name !== "desktop";
}
