import { expect, test } from "@playwright/test";
import { compareBoxes, expectNoAxeViolations, openSampleResults, openSampleReview } from "./helpers";

// axe on every route and every interactive state, on both projects.

test.describe("axe: static pages", () => {
  test("landing page", async ({ page }) => {
    await page.goto("/");
    await expectNoAxeViolations(page, "landing");
  });

  test("landing page with an FAQ open", async ({ page }) => {
    await page.goto("/");
    await page.getByText("What is an excess?").click();
    await expectNoAxeViolations(page, "landing, FAQ open");
  });

  test("404 page", async ({ page }) => {
    const response = await page.goto("/does-not-exist");
    expect(response?.status()).toBe(404);
    await expectNoAxeViolations(page, "404");
  });
});

test.describe("axe: quote form", () => {
  test("every step, empty and with errors", async ({ page }) => {
    await page.goto("/quote");
    await expect(page.getByRole("heading", { level: 2, name: "Your vehicle" })).toBeVisible();
    await expectNoAxeViolations(page, "vehicle step");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.locator("#make-error")).toBeVisible();
    await expectNoAxeViolations(page, "vehicle step with errors");

    await openSampleReview(page);
    await expectNoAxeViolations(page, "review step");
    await page.getByRole("button", { name: "Get my quotes" }).click();
    await expect(page.locator("#confirm-error")).toBeVisible();
    await expectNoAxeViolations(page, "review step with error");

    for (const [link, stepHeading] of [
      ["Change the main driver", "Main driver"],
      ["Change your cover", "Your cover"],
    ] as const) {
      await page.goto("/quote?step=review");
      await page.getByRole("link", { name: link }).click();
      await expect(page.getByRole("heading", { level: 2, name: stepHeading })).toBeVisible();
      await expectNoAxeViolations(page, `${stepHeading} step`);
    }

    // Driver step with errors, including a group (date) error and a cross-field error.
    await page.goto("/quote?step=review");
    await page.getByRole("link", { name: "Change the main driver" }).click();
    await page.locator("#firstName").fill("");
    await page.locator("#dateOfBirth-day").fill("");
    await page.getByRole("button", { name: "Save and return to review" }).click();
    await expect(page.locator("#dateOfBirth-error")).toBeVisible();
    await expectNoAxeViolations(page, "driver step with errors");
  });
});

test.describe("axe: results", () => {
  test("empty state", async ({ page }) => {
    await page.goto("/results");
    await expect(page.getByRole("heading", { level: 2, name: "You don’t have any quotes yet" })).toBeVisible();
    await expectNoAxeViolations(page, "results empty");
  });

  test("default, filtered, three selected and dialog open", async ({ page }) => {
    await openSampleResults(page);
    await expectNoAxeViolations(page, "results default");

    await page.getByLabel("Sort by").selectOption("excess");
    await page.getByRole("radio", { name: /^Third party, fire and theft/ }).check();
    await expect(page.locator("main ol > li")).toHaveCount(2);
    await expectNoAxeViolations(page, "results sorted + filtered");

    await page.getByRole("radio", { name: /All levels/ }).check();
    for (let i = 0; i < 3; i++) await compareBoxes(page).nth(i).check();
    await expect(compareBoxes(page).nth(3)).toHaveAttribute("aria-disabled", "true");
    await expectNoAxeViolations(page, "results, 3 selected (tray + blocked checkboxes)");

    await page.getByRole("button", { name: "Compare quotes" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expectNoAxeViolations(page, "compare dialog open");
  });
});
