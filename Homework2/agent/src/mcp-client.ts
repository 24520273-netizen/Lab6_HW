import {
  Client,
  StreamableHTTPClientTransport
} from "@modelcontextprotocol/client";

import {
  emptyInputSchema,
  pathInputSchema,
  listOutputSchema,
  sourceOutputSchema,
  auditOutputSchema,
  patchOutputSchema
} from "../../server/src/tools/schemas.js";

import type { McpCaller } from "./qa-agent.js";

const contracts = {
  list_files: {
    input: emptyInputSchema,
    output: listOutputSchema
  },
  read_source: {
    input: pathInputSchema,
    output: sourceOutputSchema
  },
  audit_wcag_route: {
    input: pathInputSchema,
    output: auditOutputSchema
  },
  propose_patch: {
    input: pathInputSchema,
    output: patchOutputSchema
  }
};

export async function connectDeveloperMcp(
  endpoint: string
) {
  const url = new URL(endpoint);

  const localHttp =
    url.protocol === "http:" &&
    ["127.0.0.1", "localhost", "[::1]"]
      .includes(url.hostname);

  if (
    (!localHttp && url.protocol !== "https:") ||
    url.username ||
    url.password
  ) {
    throw new Error("MCP endpoint not allowed");
  }

  const client = new Client(
    {
      name: "lab6-qa-agent",
      version: "1.0.0"
    },
    {
      versionNegotiation: {
        mode: {
          pin: "2026-07-28"
        }
      }
    }
  );

  try {
    await client.connect(
      new StreamableHTTPClientTransport(url)
    );
  } catch (error) {
    await client.close();
    throw error;
  }

  const call: McpCaller = async (name, args) => {
    if (!Object.hasOwn(contracts, name)) {
      throw new Error("MCP tool not allowed");
    }

    const contract =
      contracts[name as keyof typeof contracts];

    const input = contract.input.parse(args);

    const result = await client.callTool({
      name,
      arguments: input
    });

    if (result.isError) {
      throw new Error("MCP tool execution failed");
    }

    return contract.output.parse(
      result.structuredContent
    );
  };

  return {
    call,
    protocol: client.getProtocolEra(),
    close: () => client.close()
  };
}
