import {
  describe, it, expect,
  beforeEach, afterEach, vi
} from "vitest";

import { MockLanguageModelV4 } from "ai/test";

import {
  mkdtemp,
  writeFile,
  readFile,
  rm
} from "node:fs/promises";

import { tmpdir } from "node:os";
import { join } from "node:path";

import { createQaAgent } from "../src/qa-agent.js";

const patch = {
  path: "index.html",
  before: '<img src="logo.svg">',
  after: '<img src="logo.svg" alt="Demo logo">'
};

const usage = {
  inputTokens: {
    total: 10,
    noCache: 10,
    cacheRead: undefined,
    cacheWrite: undefined
  },
  outputTokens: {
    total: 10,
    text: 10,
    reasoning: undefined
  }
};

function toolCall(
  name: string,
  input: unknown,
  id: string
) {
  return {
    content: [{
      type: "tool-call" as const,
      toolCallType: "function" as const,
      toolCallId: id,
      toolName: name,
      input: JSON.stringify(input)
    }],
    finishReason: {
      unified: "tool-calls" as const,
      raw: undefined
    },
    usage,
    warnings: []
  };
}

function completed() {
  return {
    content: [{
      type: "text" as const,
      text: "QA completed"
    }],
    finishReason: {
      unified: "stop" as const,
      raw: undefined
    },
    usage,
    warnings: []
  };
}

let root: string;

beforeEach(async () => {
  root = await mkdtemp(
    join(tmpdir(), "lab6-ai-sdk-")
  );

  await writeFile(
    join(root, patch.path),
    patch.before
  );
});

afterEach(async () => {
  await rm(root, {
    recursive: true,
    force: true
  });
});

function readSource() {
  return readFile(
    join(root, patch.path),
    "utf8"
  );
}

function patchModel() {
  let calls = 0;

  return new MockLanguageModelV4({
    doGenerate: async () => {
      calls++;

      return calls === 1
        ? toolCall("applyPatch", patch, "patch-1")
        : completed();
    }
  });
}

describe("AI SDK ToolLoopAgent integration", () => {
  it("limits real SDK execution to 20 steps", async () => {
    let calls = 0;

    const model = new MockLanguageModelV4({
      doGenerate: async () => {
        calls++;

        return toolCall(
          "list_files",
          {},
          `call-${calls}`
        );
      }
    });

    const mcp = vi.fn(async () => ({
      files: ["index.html"]
    }));

    const session = createQaAgent(model, root, mcp);

    const result = await session.run("Inspect demo");

    expect(result.status).toBe("step-limit");
    expect(result.steps).toBe(20);
    expect(calls).toBe(20);
  });

  it("pauses before executing a mutating tool", async () => {
    const session = createQaAgent(
      patchModel(),
      root,
      async () => ({})
    );

    const result = await session.run("Repair image");

    expect(result.status).toBe("awaiting-approval");
    expect(await readSource()).toBe(patch.before);
  });

  it("executes the patch only after approval", async () => {
    const session = createQaAgent(
      patchModel(),
      root,
      async () => ({})
    );

    await session.run("Repair image");

    const result = await session.resume("approve");

    expect(result.status).toBe("completed");
    expect(await readSource()).toBe(patch.after);
    expect(result.steps).toBeLessThanOrEqual(20);
  });

  it("does not modify source after denial", async () => {
    const session = createQaAgent(
      patchModel(),
      root,
      async () => ({})
    );

    await session.run("Repair image");

    const result = await session.resume("deny");

    expect(result.status).toBe("denied");
    expect(await readSource()).toBe(patch.before);

    await expect(
      session.resume("approve")
    ).rejects.toThrow(/approval/i);
  });

  it("preserves the step budget after approval", async () => {
    let calls = 0;

    const model = new MockLanguageModelV4({
      doGenerate: async () => {
        calls++;

        if (calls === 10) {
          return toolCall(
            "applyPatch",
            patch,
            "patch-budget"
          );
        }

        return toolCall(
          "list_files",
          {},
          `call-${calls}`
        );
      }
    });

    const session = createQaAgent(
      model,
      root,
      async () => ({ files: ["index.html"] })
    );

    const paused = await session.run("Repair demo");

    expect(paused.status).toBe("awaiting-approval");
    expect(paused.steps).toBe(10);

    const result = await session.resume("approve");

    expect(result.status).toBe("step-limit");
    expect(result.steps).toBe(20);
    expect(calls).toBe(20);
    expect(await readSource()).toBe(patch.after);
  });
});
