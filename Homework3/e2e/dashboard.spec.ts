import { test, expect } from "@playwright/test";

test("dashboard displays validated simulated football data", async ({ page }) => {
  const externalRequests: string[] = [];

  page.on("request", request => {
    const url = new URL(request.url());

    if (
      ["http:", "https:"].includes(url.protocol) &&
      url.hostname !== "127.0.0.1"
    ) {
      externalRequests.push(url.hostname);
    }
  });

  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Man Dan FC Streak Tracker"
    })
  ).toBeVisible();

  await expect(
    page.getByText("Demo data - simulated football results")
  ).toBeVisible();

  await expect(
    page.getByText("Demo mode - Pusher not configured")
  ).toBeVisible();

  const streak = page.getByRole("region", {
    name: "Losing streak"
  });

  await expect(
    streak.getByText("3", { exact: true })
  ).toBeVisible();

  const standings = page.getByRole("region", {
    name: "Standings"
  });

  await expect(
    standings.getByText("19 / 20", { exact: true })
  ).toBeVisible();

  await expect(
    standings.getByText("-2", { exact: true })
  ).toBeVisible();

  await expect(
    standings.getByText("Second from bottom")
  ).toBeVisible();

  const history = page.getByRole("table", {
    name: "Match history"
  });

  await expect(
    history.getByRole("row")
  ).toHaveCount(5);

  await expect(
    history.getByRole("row").nth(1)
  ).toContainText("M4");

  await expect(
    page.getByText("We need a better performance next match.")
  ).toBeVisible();

  expect(externalRequests).toEqual([]);
});

for (const width of [320, 390, 768, 1440]) {
  test(`dashboard remains responsive at ${width}px`, async ({ page }) => {
    await page.setViewportSize({
      width,
      height: 900
    });

    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        level: 1
      })
    ).toBeVisible();

    await expect(
      page.getByRole("heading", {
        name: "Losing streak"
      })
    ).toBeVisible();

    await expect(
      page.getByRole("heading", {
        name: "Standings"
      })
    ).toBeVisible();

    await expect(
      page.getByRole("heading", {
        name: "Fan reaction stories"
      })
    ).toBeVisible();

    const dimensions = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth
    }));

    expect(dimensions.document)
      .toBeLessThanOrEqual(dimensions.viewport);
  });
}
