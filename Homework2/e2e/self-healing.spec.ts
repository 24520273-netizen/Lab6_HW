import { test, expect } from "@playwright/test";

import {
  mkdtemp, cp, rm, readFile
} from "node:fs/promises";

import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import type { AddressInfo } from "node:net";

import {
  startDemoServer
} from "../qa/src/demo-server.js";

import {
  startHttpTransport
} from "../server/src/transports/http.js";

import {
  connectDeveloperMcp
} from "../agent/src/mcp-client.js";

import {
  runSelfHealing
} from "../qa/src/self-healing.js";

for (const decision of ["approve", "deny"] as const) {
  test(`Self-healing workflow: ${decision}`, async ({ page }) => {
    test.setTimeout(180000);

    const root = await mkdtemp(
      join(tmpdir(), "lab6-e2e-")
    );

    await cp(resolve("demo"), root, {
      recursive: true
    });

    const file = join(root, "index.html");
    const original = await readFile(file, "utf8");

    const demo = await startDemoServer(root, 0);
    

    const demoPort =
      (demo.address() as AddressInfo).port;

    const mcp = await startHttpTransport(root, 0, {
      auditOrigin: `http://127.0.0.1:${demoPort}`
    });

    const mcpPort =
      (mcp.address() as AddressInfo).port;

    const url = `http://127.0.0.1:${demoPort}`;

    const connection = await connectDeveloperMcp(
      `http://127.0.0.1:${mcpPort}/mcp`
    );

    const errors: string[] = [];

    page.on("pageerror", error => {
      errors.push(error.message);
    });

    try {
      await page.goto(url);

      await expect(
        page.getByRole("heading", {
          name: "AI-Powered Web QA"
        })
      ).toBeVisible();

      expect(
        await page.locator("img").getAttribute("alt")
      ).toBeNull();

      await expect(
        page.getByRole("img", { name: "Demo logo" })
      ).toHaveCount(0);

      const result = await runSelfHealing({
        root,
        url,
        mcp: connection.call,

        decide: async request => {
          expect(request.patch.before).toBe(original);

          expect(await readFile(file, "utf8"))
            .toBe(original);

          return decision;
        }
      });

      expect(result.steps).toBeLessThanOrEqual(15);

      await page.reload();

      if (decision === "approve") {
        expect(result.status).toBe("repaired");
          expect(result.violationsBefore).toBe(1);
          expect(result.violationsAfter).toBe(0);

        await expect(
          page.getByRole("img", { name: "Demo logo" })
        ).toBeVisible();

        await expect(page.locator("img"))
          .toHaveAttribute("alt", "Demo logo");

      } else {
        expect(result.status).toBe("denied");
          expect(result.violationsBefore).toBe(1);
          expect(result.violationsAfter).toBe(1);

        expect(await readFile(file, "utf8"))
          .toBe(original);

        expect(
          await page.locator("img").getAttribute("alt")
        ).toBeNull();
      }

      await page.getByRole("button", {
        name: "Run UI Check"
      }).click();

      await expect(page.getByRole("status"))
        .toHaveText("UI interaction completed.");

      expect(errors).toEqual([]);

    } finally {
      await connection.close();

      for (const server of [demo, mcp]) {
        await new Promise<void>(resolve => {
          server.close(() => resolve());
          server.closeAllConnections();
        });
      }

      await rm(root, {
        recursive: true,
        force: true
      });
    }
  });
}

