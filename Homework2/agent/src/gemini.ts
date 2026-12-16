import {
  createGoogleGenerativeAI
} from "@ai-sdk/google";

import {
  GoogleGenAI,
  FunctionCallingConfigMode
} from "@google/genai";

import {
  emptyInputSchema
} from "../../server/src/tools/schemas.js";

import type { McpCaller } from "./qa-agent.js";

export function createGeminiClients(
  env = process.env
) {
  const apiKey = env.GEMINI_API_KEY?.trim();
  const modelId = env.GEMINI_MODEL?.trim();

  if (!apiKey || !modelId) {
    throw new Error(
      "GEMINI_API_KEY and GEMINI_MODEL are required"
    );
  }

  const provider =
    createGoogleGenerativeAI({ apiKey });

  return {
    model: provider(modelId),
    native: new GoogleGenAI({ apiKey }),
    modelId
  };
}

export async function dispatchGeminiCall(
  call: {
    name?: string;
    args?: unknown;
  },
  mcp: McpCaller
) {
  if (call.name !== "list_files") {
    throw new Error("Gemini tool not allowed");
  }

  const args = emptyInputSchema.parse(
    call.args ?? {}
  );

  return mcp("list_files", args);
}

export async function runNativeGeminiProbe(
  native: GoogleGenAI,
  modelId: string,
  mcp: McpCaller
) {
  const response = await native.models.generateContent({
    model: modelId,
    contents: "Call list_files to inspect the demo.",
    config: {
      automaticFunctionCalling: {
        disable: true
      },
      tools: [{
        functionDeclarations: [{
          name: "list_files",
          description: "List approved demo files.",
          parametersJsonSchema: {
            type: "object",
            properties: {},
            additionalProperties: false
          }
        }]
      }],
      toolConfig: {
        functionCallingConfig: {
          mode: FunctionCallingConfigMode.ANY,
          allowedFunctionNames: ["list_files"]
        }
      }
    }
  });

  const calls = response.functionCalls ?? [];

  if (calls.length !== 1) {
    throw new Error("Expected one read-only tool call");
  }

  return dispatchGeminiCall(calls[0], mcp);
}
