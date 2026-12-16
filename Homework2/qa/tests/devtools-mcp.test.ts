import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import type { AddressInfo } from "node:net";

import { startDemoServer } from "../src/demo-server.js";

import {
  inspectWithDevTools
} from "../src/devtools-mcp.js";

describe("Real Chrome DevTools MCP integration", () => {
  it("rejects external browser targets", async () => {
    await expect(
      inspectWithDevTools("https://example.com")
    ).rejects.toThrow(/not allowed/i);
  });

  it("collects browser performance and network evidence", async () => {
    const server = await startDemoServer(
      resolve("demo"),
      0
    );

    const address = server.address() as AddressInfo;

    try {
      const result = await inspectWithDevTools(
        `http://127.0.0.1:${address.port}`
      );

      expect(result.performance)
        .toMatch(/LCP|Largest Contentful Paint/i);

      expect(result.network).toContain("styles.css");
      expect(result.network).toContain("app.js");
      expect(result.network).toContain("logo.svg");

      expect(result.requestDetails.length)
        .toBeGreaterThan(0);

      expect(result.requestDetails.join("\n"))
        .toMatch(/content-length/i);

      expect(result.waterfall).toContain("duration");
      expect(result.waterfall).toContain("transferSize");

      expect(result.consoleMessages.trim())
        .not.toBe("");

      expect(result.interaction)
        .toContain("UI interaction completed.");

    } finally {
      await new Promise<void>(resolve => {
        server.close(() => resolve());
        server.closeAllConnections();
      });
    }
  }, 180000);
});
