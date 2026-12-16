import { test, expect } from "@playwright/test";

test("Direct upload sends binary to storage and metadata to API", async ({ page }) => {
  const calls: string[] = [];
  const errors: string[] = [];

  const image = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRuoAAAAASUVORK5CYII=",
    "base64"
  );

  page.on("pageerror", error => {
    errors.push(error.message);
  });

  page.on("console", message => {
    if (["error", "warning"].includes(message.type())) {
      errors.push(message.text());
    }
  });

  await page.route("**/api/v2/media/sign", async route => {
    calls.push("sign");

    expect(route.request().method()).toBe("POST");

    expect(route.request().postDataJSON()).toEqual({
      contentType: "image/png",
      size: image.length
    });

    await route.fulfill({
      json: {
        uploadId: "upload-1",
        uploadUrl: "http://127.0.0.1:5173/mock-storage/upload",
        mediaUrl: "https://cdn.example.test/image.png",
        requiredHeaders: {
          "Content-Type": "image/png"
        },
        expiresIn: 300
      }
    });
  });

  await page.route("**/mock-storage/upload", async route => {
    calls.push("upload");

    expect(route.request().method()).toBe("PUT");
    expect(route.request().postDataBuffer()).toEqual(image);

    expect(route.request().headers()["content-type"])
      .toBe("image/png");

    await route.fulfill({ status: 200 });
  });

  await page.route("**/api/v2/posts", async route => {
    if (route.request().method() === "GET") {
      await route.fulfill({ json: [] });
      return;
    }

    calls.push("create-post");

    expect(route.request().method()).toBe("POST");

    expect(route.request().postDataJSON()).toEqual({
      uploadId: "upload-1",
      mediaUrl: "https://cdn.example.test/image.png",
      caption: "Exercise 1 E2E"
    });

    await route.fulfill({
      status: 201,
      json: {
        _id: "post-1",
        authorUid: "mock-user",
        createdAt: "2026-12-16T04:00:00.000Z",
        updatedAt: "2026-12-16T04:00:00.000Z",
        mediaUrl: "https://cdn.example.test/image.png",
        caption: "Exercise 1 E2E"
      }
    });
  });

  await page.route("https://cdn.example.test/image.png", route =>
    route.fulfill({
      status: 200,
      contentType: "image/png",
      body: image
    })
  );

  await page.goto("/");

  await expect(page.getByText("Mock authentication mode"))
    .toBeVisible({ timeout: 5000 });

  await page.getByLabel("Image", { exact: true }).setInputFiles({
    name: "image.png",
    mimeType: "image/png",
    buffer: image
  });

  await page.getByLabel("Caption").fill("Exercise 1 E2E");

  await page.getByRole("button", { name: "Publish" }).click();

  await expect(
    page.getByText("Post published successfully.", { exact: true })
  ).toBeVisible();

  await expect(
    page.locator("article").getByText("Exercise 1 E2E", { exact: true })
  )
    .toBeVisible();

  expect(calls).toEqual([
    "sign",
    "upload",
    "create-post"
  ]);

  expect(errors).toEqual([]);
});

