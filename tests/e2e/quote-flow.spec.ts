import { expect, test, type Page } from "@playwright/test";
import { liveRegion, openSampleReview, tabTo } from "./helpers";

const heading = (page: Page, name: string) => page.getByRole("heading", { level: 2, name });

test.describe("quote form", () => {
  test("can be completed with the keyboard alone", async ({ page }) => {
    await page.goto("/quote");
    await expect(heading(page, "Your vehicle")).toBeVisible();

    // Vehicle: registration lookup, then radios (arrows), selects (type-ahead)
    await tabTo(page, page.getByLabel("Registration number"));
    await page.keyboard.type("CV19 RLY");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Find car" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#model")).toHaveValue("Fiesta 1.0 EcoBoost");

    await tabTo(page, page.locator("#usage-social"));
    await page.keyboard.press("ArrowDown");
    await expect(page.locator("#usage-commuting")).toBeChecked();
    await tabTo(page, page.locator("#mileage"));
    await page.keyboard.type("5");
    await expect(page.locator("#mileage")).toHaveValue("8000");
    await tabTo(page, page.locator("#parking-garage"));
    await page.keyboard.press("ArrowDown");
    await tabTo(page, page.getByRole("button", { name: "Continue" }));
    await page.keyboard.press("Enter");

    // Driver
    await expect(heading(page, "Main driver")).toBeFocused();
    await tabTo(page, page.locator("#firstName"));
    await page.keyboard.type("Sam");
    await page.keyboard.press("Tab");
    await page.keyboard.type("O’Neill");
    await tabTo(page, page.locator("#dateOfBirth-day"));
    await page.keyboard.type("14");
    await page.keyboard.press("Tab");
    await page.keyboard.type("6");
    await page.keyboard.press("Tab");
    await page.keyboard.type("1990");
    await tabTo(page, page.locator("#postcode"));
    await page.keyboard.type("bs1 4dj");
    await tabTo(page, page.locator("#licenceType-full-uk"));
    await page.keyboard.press("Space");
    await tabTo(page, page.locator("#yearsLicensed"));
    await page.keyboard.type("10");
    await tabTo(page, page.locator("#claims-0"));
    await page.keyboard.press("Space");
    await tabTo(page, page.locator("#noClaimsYears"));
    await page.keyboard.type("6");
    await tabTo(page, page.getByRole("button", { name: "Continue" }));
    await page.keyboard.press("Enter");

    // Cover
    await expect(heading(page, "Your cover")).toBeFocused();
    const start = new Date(Date.now() + 2 * 86_400_000);
    await tabTo(page, page.locator("#coverLevel-comprehensive"));
    await page.keyboard.press("Space");
    await tabTo(page, page.locator("#startDate-day"));
    await page.keyboard.type(String(start.getDate()));
    await page.keyboard.press("Tab");
    await page.keyboard.type(String(start.getMonth() + 1));
    await page.keyboard.press("Tab");
    await page.keyboard.type(String(start.getFullYear()));
    await tabTo(page, page.locator("#voluntaryExcess"));
    // Headless Chromium can't drive a closed <select> with arrow keys on every
    // platform, and type-ahead can't send "£". The control is proven reachable
    // by Tab above; the other selects in this test use real type-ahead.
    await page.locator("#voluntaryExcess").selectOption("250");
    await tabTo(page, page.locator("#payment-annual"));
    await page.keyboard.press("Space");
    await tabTo(page, page.locator("#addOns-breakdown"));
    await page.keyboard.press("Space");
    await tabTo(page, page.getByRole("button", { name: "Continue" }));
    await page.keyboard.press("Enter");

    // Review
    await expect(heading(page, "Check your answers")).toBeFocused();
    await expect(page.getByText("Sam O’Neill")).toBeVisible();
    await tabTo(page, page.getByRole("button", { name: "Get my quotes" }));
    await page.keyboard.press("Enter");
    await expect(page.locator("#confirm")).toBeFocused();
    await page.keyboard.press("Space");
    await tabTo(page, page.getByRole("button", { name: "Get my quotes" }));
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(/\/results$/);
    await expect(page.getByText("2019 Ford Fiesta 1.0 EcoBoost").filter({ visible: true })).toHaveCount(1);
  });

  test("moves focus to the first invalid field and links its error", async ({ page }) => {
    await page.goto("/quote");
    await page.getByRole("button", { name: "Continue" }).click();

    const make = page.locator("#make");
    await expect(make).toBeFocused();
    await expect(make).toHaveAttribute("aria-invalid", "true");
    await expect(make).toHaveAttribute("aria-describedby", "make-error");
    await expect(page.locator("#make-error")).toHaveText("Error: Select the make of your car");

    // Errors clear as soon as the answer is fixed.
    await make.selectOption("Ford");
    await expect(page.locator("#make-error")).toHaveCount(0);
  });

  test("ties group errors to the fieldset and focuses the first control in the group", async ({ page }) => {
    await page.goto("/quote");
    await page.getByRole("button", { name: "Use sample answers" }).click();
    await page.getByRole("link", { name: "Change the main driver" }).click();
    await page.locator("#dateOfBirth-day").fill("31");
    await page.locator("#dateOfBirth-month").fill("2");
    await page.getByRole("button", { name: "Save and return to review" }).click();

    await expect(page.locator("#dateOfBirth-day")).toBeFocused();
    const fieldset = page.getByRole("group", { name: "Date of birth" });
    await expect(fieldset).toHaveAttribute("aria-describedby", "dateOfBirth-hint dateOfBirth-error");
    await expect(page.locator("#dateOfBirth-error")).toContainText("Your date of birth must be a real date");
  });

  test("checks answers against each other", async ({ page }) => {
    await openSampleReview(page);
    await page.getByRole("link", { name: "Change the main driver" }).click();
    await page.locator("#dateOfBirth-year").fill("2005"); // aged 21: at most 4 years licensed
    await page.getByRole("button", { name: "Save and return to review" }).click();

    await expect(page.locator("#yearsLicensed")).toBeFocused();
    await expect(page.locator("#yearsLicensed-error")).toContainText("up to 4 years");
  });

  test("announces each step, focuses its heading and updates the title", async ({ page }) => {
    await page.goto("/quote");
    await page.getByLabel("Registration number").fill("LB21 KTA");
    await page.getByRole("button", { name: "Find car" }).click();
    await expect(page.getByRole("status").filter({ hasText: "We found a 2021 Tesla" })).toBeVisible();
    await page.getByLabel("Social only").check();
    await page.getByLabel("Estimated annual mileage").selectOption("5000");
    await page.getByLabel("Locked garage").check();
    await page.getByRole("button", { name: "Continue" }).click();

    await expect(heading(page, "Main driver")).toBeFocused();
    await expect(liveRegion(page)).toHaveText("Step 2 of 4: Main driver");
    await expect(page).toHaveTitle("Main driver (Step 2 of 4) | Get a quote | Coverly");
    await expect(page.getByRole("navigation", { name: "Quote progress" }).locator('[aria-current="step"]')).toHaveText(
      "Driver",
    );
  });

  test("keeps answers across Back, the browser back button and a refresh", async ({ page }) => {
    await page.goto("/quote");
    await page.getByLabel("Registration number").fill("CV19 RLY");
    await page.getByRole("button", { name: "Find car" }).click();
    await page.getByLabel("Social only").check();
    await page.getByLabel("Estimated annual mileage").selectOption("5000");
    await page.getByLabel("Locked garage").check();
    await page.getByRole("button", { name: "Continue" }).click();

    await page.getByLabel("First name").fill("Priya"); // typed but not submitted
    await page.getByRole("button", { name: "Back" }).click();
    await expect(page.locator("#model")).toHaveValue("Fiesta 1.0 EcoBoost");

    await page.goBack();
    await expect(heading(page, "Main driver")).toBeVisible();
    await expect(page.getByLabel("First name")).toHaveValue("Priya");

    await page.reload();
    await expect(page.getByLabel("First name")).toHaveValue("Priya");
  });

  test("won't skip ahead of unfinished steps", async ({ page }) => {
    await page.goto("/quote?step=review");
    await expect(heading(page, "Your vehicle")).toBeVisible();
    await expect(page).toHaveURL(/\?step=vehicle$/);
  });

  test("edits a section from the review page and returns there", async ({ page }) => {
    await openSampleReview(page);
    await page.getByRole("link", { name: "Change your vehicle" }).click();
    await expect(page).toHaveURL(/step=vehicle&from=review/);
    await page.locator("#model").fill("Fiesta ST");
    await page.getByRole("button", { name: "Save and return to review" }).click();

    await expect(heading(page, "Check your answers")).toBeFocused();
    await expect(page.getByText("2019 Ford Fiesta ST")).toBeVisible();
  });

  test("clears every answer on 'start again'", async ({ page }) => {
    await openSampleReview(page);
    await page.getByRole("button", { name: "Clear my answers and start again" }).click();
    await expect(heading(page, "Your vehicle")).toBeFocused();
    await expect(page.locator("#model")).toHaveValue("");
    await page.reload();
    await expect(page.locator("#model")).toHaveValue("");
  });
});
