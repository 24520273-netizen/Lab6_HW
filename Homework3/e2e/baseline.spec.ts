import { test, expect } from "@playwright/test";

test("dashboard baseline loads without browser errors", async ({ page }) => {
  const errors: string[] = [];

  page.on("pageerror", error => {
    errors.push(error.message);
  });

  page.on("console", message => {
    if (["error", "warning"].includes(message.type())) {
      errors.push(message.text());
    }
  });

  await page.goto("/");

  await expect(page.getByRole("heading", {
    level: 1,
    name: "Man Dan FC Streak Tracker"
  })).toBeVisible();

  await expect(
    page.getByText("Demo data - simulated football results")
  ).toBeVisible();

  expect(errors).toEqual([]);
});
