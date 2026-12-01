import { expect, test } from "@playwright/test";
import { compareBoxes, desktopOnly, liveRegion, openSampleResults, quoteCards, tabTo } from "./helpers";

test.describe("results: empty states", () => {
  test("offers a quote or sample results when there are no answers", async ({ page }) => {
    await page.goto("/results");
    await expect(page.getByRole("heading", { level: 2, name: "You don’t have any quotes yet" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Start a quote" })).toHaveAttribute("href", "/quote");

    // Keyboard: the button disappears when used, so focus moves to the results.
    await tabTo(page, page.getByRole("button", { name: "See sample results" }));
    await page.keyboard.press("Enter");
    await expect(page.locator("#results-heading")).toBeFocused();
    await expect(liveRegion(page)).toHaveText("Showing 6 sample quotes.");
  });

  test("asks you to finish an incomplete quote", async ({ page }) => {
    await page.goto("/quote");
    await page.getByLabel("Registration number").fill("CV19 RLY");
    await page.getByRole("button", { name: "Find car" }).click();
    await page.getByLabel("Social only").check();
    await page.getByLabel("Estimated annual mileage").selectOption("5000");
    await page.getByLabel("Locked garage").check();
    await page.getByRole("button", { name: "Continue" }).click();
    await page.goto("/results");
    await expect(page.getByRole("heading", { level: 2, name: "Your quote isn’t finished yet" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Finish your quote" })).toBeVisible();
  });
});

test.describe("results: sort and filter", () => {
  test("sorts and filters by keyboard, keeps both in the URL and announces changes", async ({ page }) => {
    await openSampleResults(page);

    const prices = await quoteCards(page).locator("p.text-3xl").allTextContents();
    const nums = prices.map((p) => Number(p.replace(/[^\d.]/g, "")));
    expect(nums).toEqual([...nums].sort((a, b) => a - b));

    await tabTo(page, page.getByLabel("Sort by"));
    await page.keyboard.type("T"); // "Total excess, lowest first"
    await expect(page).toHaveURL(/\/results\?sort=excess$/);
    await expect(liveRegion(page)).toHaveText("Showing 6 quotes, lowest total excess first.");
    const excesses = await quoteCards(page).evaluateAll((cards) =>
      cards.map((c) => {
        const dt = [...c.querySelectorAll("dt")].find((d) => d.textContent === "Total excess")!;
        return Number(dt.nextElementSibling!.textContent!.replace(/[^\d]/g, ""));
      }),
    );
    expect(excesses).toEqual([...excesses].sort((a, b) => a - b));

    await tabTo(page, page.getByRole("radio", { name: /All levels/ }));
    await page.keyboard.press("ArrowRight");
    await expect(page).toHaveURL(/sort=excess&cover=comprehensive/);
    await expect(quoteCards(page)).toHaveCount(3);
    await expect(liveRegion(page)).toHaveText("Showing 3 quotes for Comprehensive cover, lowest total excess first.");

    await page.reload();
    await expect(page.getByLabel("Sort by")).toHaveValue("excess");
    await expect(page.getByRole("radio", { name: /^Comprehensive/ })).toBeChecked();
    await expect(quoteCards(page)).toHaveCount(3);

    await page.getByRole("radio", { name: /All levels/ }).check();
    await expect(page).toHaveURL(/\/results\?sort=excess$/);
  });
});

test.describe("results: compare", () => {
  test("limits the comparison to three and explains why", async ({ page }) => {
    await openSampleResults(page);
    const boxes = compareBoxes(page);
    for (let i = 0; i < 3; i++) {
      await tabTo(page, boxes.nth(i));
      await page.keyboard.press("Space");
    }
    await expect(liveRegion(page)).toContainText("3 of 3 selected");

    const fourth = boxes.nth(3);
    await tabTo(page, fourth); // still in the tab order
    await expect(fourth).toHaveAttribute("aria-disabled", "true");
    const reasonId = await fourth.getAttribute("aria-describedby");
    await expect(page.locator(`#${reasonId}`)).toBeVisible();
    await expect(page.locator(`#${reasonId}`)).toHaveText("You can compare up to 3 quotes. Remove one to add this.");

    await page.keyboard.press("Space");
    await expect(fourth).not.toBeChecked();
    await expect(liveRegion(page)).toContainText("You can compare up to 3 quotes");

    await tabTo(page, boxes.nth(0), { reverse: true });
    await page.keyboard.press("Space");
    await expect(fourth).not.toHaveAttribute("aria-disabled");
  });

  test("needs at least two quotes to compare", async ({ page }) => {
    await openSampleResults(page);
    await compareBoxes(page).first().check();
    const compare = page.getByRole("button", { name: "Compare quotes" });
    await expect(compare).toHaveAttribute("aria-disabled", "true");
    await expect(compare).toHaveAccessibleDescription("Select at least 2 quotes to compare.");
    await tabTo(page, compare); // still reachable, so the reason can be read
    await page.keyboard.press("Enter");
    await expect(liveRegion(page)).toHaveText("Select at least 2 quotes to compare.");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
  });

  test("opens a modal table and returns focus to the opener however it closes", async ({ page }) => {
    await openSampleResults(page);
    for (let i = 0; i < 3; i++) await compareBoxes(page).nth(i).check();

    const opener = page.getByRole("button", { name: "Compare quotes" });
    await tabTo(page, opener);
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog", { name: "Compare 3 quotes" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "Compare 3 quotes" })).toBeFocused();
    await expect(dialog.getByRole("columnheader")).toHaveCount(4);
    await expect(dialog.getByRole("rowheader", { name: "Total excess" })).toBeVisible();

    // Focus never reaches page content behind the modal. (Chrome lets Tab move
    // on to its own toolbar, which leaves document.body as activeElement.)
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      const where = await page.evaluate(() =>
        document.activeElement === document.body ? "browser" : document.activeElement?.closest("dialog") ? "dialog" : "page",
      );
      expect(where).not.toBe("page");
    }

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Close comparison" }).click();
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test("the comparison table scrolls sideways by keyboard with the feature column pinned", async ({ page }) => {
    test.skip(test.info().project.name !== "mobile", "only narrow screens scroll the table");
    await openSampleResults(page);
    for (let i = 0; i < 3; i++) await compareBoxes(page).nth(i).check();
    await page.getByRole("button", { name: "Compare quotes" }).click();

    const region = page.getByRole("region", { name: "Comparison table, scrolls sideways" });
    const pinned = page.getByRole("rowheader", { name: "Cover level" });
    const leftBefore = (await pinned.boundingBox())!.x;
    await region.focus();
    for (let i = 0; i < 8; i++) await page.keyboard.press("ArrowRight");
    await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    expect((await pinned.boundingBox())!.x).toBe(leftBefore);
  });

  test("clearing or removing from the tray puts focus somewhere sensible", async ({ page }) => {
    test.skip(desktopOnly(test.info()), "the tray's remove buttons show from tablet width");
    await openSampleResults(page);
    const boxes = compareBoxes(page);
    await boxes.nth(0).check();
    await boxes.nth(1).check();
    const secondName = await quoteCards(page).nth(1).locator("h3").textContent();

    await page.getByRole("button", { name: `Remove ${secondName} from comparison` }).click();
    await expect(boxes.nth(1)).toBeFocused();
    await expect(boxes.nth(1)).not.toBeChecked();

    await page.getByRole("button", { name: "Clear comparison" }).click();
    await expect(page.locator("#results-heading")).toBeFocused();
    await expect(page.getByRole("heading", { name: /selected to compare/ })).toHaveCount(0);
  });
});

test.describe("results: focus is never hidden behind the compare tray (WCAG 2.4.11)", () => {
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [834, 1112],
    [1024, 768],
  ]) {
    test(`at ${width}px`, async ({ page }) => {
      test.skip(desktopOnly(test.info()), "sets its own viewport");
      await page.setViewportSize({ width, height });
      await openSampleResults(page);
      for (let i = 0; i < 3; i++) await compareBoxes(page).nth(i).check(); // tray at its tallest

      await page.getByLabel("Sort by").focus();
      const covered: string[] = [];
      for (let i = 0; i < 45; i++) {
        await page.keyboard.press("Tab");
        // Let focus scrolling settle: measure what the user actually sees.
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const hit = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          const tray = document.querySelector<HTMLElement>('section[aria-labelledby="compare-tray-heading"]');
          if (!el || el === document.body || !tray || tray.contains(el)) return null;
          const a = el.getBoundingClientRect();
          const t = tray.getBoundingClientRect();
          return Math.min(a.bottom, t.bottom) - Math.max(a.top, t.top) > 0
            ? `${el.id || el.textContent} [el ${Math.round(a.top)}-${Math.round(a.bottom)}, tray ${Math.round(t.top)}-${Math.round(t.bottom)}, scrollY ${Math.round(scrollY)}/${document.documentElement.scrollHeight - innerHeight}, pad ${getComputedStyle(document.documentElement).scrollPaddingBottom}]`
            : null;
        });
        if (hit) covered.push(hit);
      }
      expect(covered).toEqual([]);
    });
  }
});

test.describe("routes kept mounted in the background stay in sync", () => {
  test("/quote and /results never show stale answers", async ({ page }) => {
    await page.goto("/results");
    await page.getByRole("link", { name: "Start a quote" }).click();
    await page.locator("#model").fill("Half-typed model");

    await page.goBack(); // /results shown again, /quote hidden with its form mounted
    await page.getByRole("button", { name: "See sample results" }).click();
    await expect(quoteCards(page)).toHaveCount(6);

    await page.goForward(); // /quote shown again
    await expect(page.locator("#model")).toHaveValue("Fiesta 1.0 EcoBoost");

    await page.getByRole("link", { name: /Review/ }).click();
    await page.getByLabel(/I confirm these answers/).check();
    await page.getByRole("button", { name: "Get my quotes" }).click();
    await page.getByRole("link", { name: "Change your answers" }).click();
    await page.getByRole("link", { name: "Change your vehicle" }).click();
    await page.locator("#model").fill("Fiesta ST");
    await page.getByRole("button", { name: "Save and return to review" }).click();
    await page.getByLabel(/I confirm these answers/).check();
    await page.getByRole("button", { name: "Get my quotes" }).click();

    await expect(page).toHaveURL(/\/results$/);
    // The hidden /quote route also contains this text, so check the visible one.
    await expect(page.getByText("2019 Ford Fiesta ST").filter({ visible: true })).toHaveCount(1);
  });
});
