import "dotenv/config";

import { mkdtemp, cp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { AddressInfo } from "node:net";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

import { startDemoServer } from "./demo-server.js";
import { runSelfHealing } from "./self-healing.js";

import {
  startHttpTransport
} from "../../server/src/transports/http.js";

import {
  connectDeveloperMcp
} from "../../agent/src/mcp-client.js";

import {
  createGeminiClients
} from "../../agent/src/gemini.js";

const live = process.argv.includes("--gemini");

const model = live
  ? createGeminiClients().model
  : undefined;

const root = await mkdtemp(
  join(tmpdir(), "lab6-interactive-")
);

let demo: Awaited<
  ReturnType<typeof startDemoServer>
> | undefined;

let mcp: Awaited<
  ReturnType<typeof startHttpTransport>
> | undefined;

let connection: Awaited<
  ReturnType<typeof connectDeveloperMcp>
> | undefined;

try {
  await cp(resolve("demo"), root, {
    recursive: true
  });

  demo = await startDemoServer(root, 0);


  const demoPort =
    (demo.address() as AddressInfo).port;

  mcp = await startHttpTransport(root, 0, {
    auditOrigin: `http://127.0.0.1:${demoPort}`
  });

  const mcpPort =
    (mcp.address() as AddressInfo).port;

  connection = await connectDeveloperMcp(
    `http://127.0.0.1:${mcpPort}/mcp`
  );

  console.log("=== SELF-HEALING QA ===");

  console.log(
    "Model:", live ? "Live Gemini" : "Deterministic mock"
  );

  console.log("MCP protocol:", connection.protocol);

  const result = await runSelfHealing({
    root,
    url: `http://127.0.0.1:${demoPort}`,
    model,
    mcp: connection.call,

    decide: async request => {
      console.log("\n=== USER APPROVAL REQUIRED ===");
      console.log("File:", request.patch.path);
      console.log("Approval ID:", request.id);

      console.log("\n--- BEFORE ---");
      console.log(request.patch.before);

      console.log("\n--- PROPOSED REPAIR ---");
      console.log(request.patch.after);
      console.log("\n=== UNIFIED DIFF ===");
      console.log(request.patch.diff);

      console.log(
        "\nExpires:", new Date(request.expiresAt).toISOString()
      );

      const rl = createInterface({
        input: stdin,
        output: stdout
      });

      try {
        const answer = await rl.question(
          "\nType APPROVE to apply, or DENY to reject: "
        );

        return answer.trim() === "APPROVE"
          ? "approve"
          : "deny";
      } finally {
        rl.close();
      }
    }
  });

  console.log("\n=== BEFORE SNAPSHOT ===");
  console.log(result.before.snapshot);

  console.log("\n=== AFTER SNAPSHOT ===");
  console.log(result.after.snapshot);

  console.log("\n=== FINAL RESULT ===");
  console.log("Status:", result.status);
  console.log("Agent steps:", result.steps);
  console.log("Violations before:", result.violationsBefore);
  console.log("Violations after:", result.violationsAfter);

  console.log(
    "Original repository demo remains unchanged."
  );

} finally {
  try {
    await connection?.close();
  } finally {
    for (const server of [demo, mcp]) {
      if (!server) continue;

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
}

