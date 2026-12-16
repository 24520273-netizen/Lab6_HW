import { MockLanguageModelV4 } from "ai/test";

import type {
  Patch
} from "../../agent/src/approval.js";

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

export function createDeterministicQaModel(
  getPatch: () => Patch | undefined
) {
  let step = 0;

  function callTool(
    name: string,
    input: unknown
  ) {
    return {
      content: [{
        type: "tool-call" as const,
        toolCallType: "function" as const,
        toolCallId: `qa-${step}`,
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

  return new MockLanguageModelV4({
    doGenerate: async () => {
      step++;

      const input = { path: "index.html" };

      switch (step) {
        case 1:
          return callTool("audit_wcag_route", input);

        case 2:
          return callTool("read_source", input);

        case 3:
          return callTool("propose_patch", input);

        case 4: {
          const patch = getPatch();

          if (!patch) {
            throw new Error("No verified patch");
          }

          return callTool("applyPatch", patch);
        }

        default:
          return {
            content: [{
              type: "text" as const,
              text: "Targeted repair workflow completed."
            }],
            finishReason: {
              unified: "stop" as const,
              raw: undefined
            },
            usage,
            warnings: []
          };
      }
    }
  });
}
