import { resolve } from "node:path";
import { readFile } from "node:fs/promises";

import { Client } from "@modelcontextprotocol/client";

import {
  StdioClientTransport
} from "@modelcontextprotocol/client/stdio";

export type DevToolsInspection = {
  protocol: string;
  performance: string;
  network: string;
  requestDetails: string[];
  waterfall: string;
  consoleMessages: string;
  interaction: string;
};

export async function inspectWithDevTools(
  url: string
): Promise<DevToolsInspection> {
  const target = new URL(url);

  if (
    target.protocol !== "http:" ||
    target.hostname !== "127.0.0.1" ||
    target.username ||
    target.password ||
    !target.port
  ) {
    throw new Error("Browser target not allowed");
  }

  const packageRoot = resolve(
    "node_modules/chrome-devtools-mcp"
  );

  const manifest = JSON.parse(
    await readFile(
      resolve(packageRoot, "package.json"),
      "utf8"
    )
  );

  const entry = resolve(
    packageRoot,
    manifest.bin["chrome-devtools-mcp"]
  );

  const client = new Client(
    {
      name: "lab6-devtools-qa",
      version: "1.0.0"
    },
    {
      versionNegotiation: {
        mode: "auto"
      }
    }
  );

  const transport = new StdioClientTransport({
    command: process.execPath,

    args: [
      entry,
      "--headless",
      "--isolated",
      "--no-usage-statistics",
      "--no-performance-crux"
    ],

    cwd: resolve("demo"),
    stderr: "pipe"
  });

  try {
    await client.connect(transport);

    const registered = await client.listTools();

    async function call(
      name: string,
      args: Record<string, unknown> = {}
    ) {
      const schema = registered.tools.find(
        tool => tool.name === name
      );

      if (!schema) {
        throw new Error(
          `DevTools tool unavailable: ${name}`
        );
      }

      const result = await client.callTool({
        name,
        arguments: args
      });

      const text = result.content
        .flatMap(part =>
          part.type === "text" ? [part.text] : []
        )
        .join("\n");

      if (result.isError) {
        throw new Error(`${name}: ${text}`);
      }

      return text;
    }

    await call("new_page", {
      url: target.href
    });

    const pages = await call("list_pages");

    const selected = pages.match(
      /^\s*(\d+):.*\[selected\]/m
    );

    if (!selected) {
      throw new Error("Selected page not found");
    }

    const pageId = Number(selected[1]);

    function pageArgs(
      name: string,
      args: Record<string, unknown> = {}
    ) {
      const schema = registered.tools.find(
        tool => tool.name === name
      );

      return Object.hasOwn(
        schema?.inputSchema.properties ?? {},
        "pageId"
      )
        ? { ...args, pageId }
        : args;
    }

    await call(
      "performance_start_trace",
      pageArgs("performance_start_trace", {
        reload: true,
        autoStop: false
      })
    );

    const snapshot = await call(
      "take_snapshot",
      pageArgs("take_snapshot")
    );

    const button = snapshot.match(
      /uid=([^\s]+)[^\r\n]*button\s+"Run UI Check"/i
    );

    if (!button) {
      throw new Error("Demo button not found");
    }

    await call(
      "click",
      pageArgs("click", {
        uid: button[1]
      })
    );

    const interaction = await call(
      "take_snapshot",
      pageArgs("take_snapshot")
    );

    const performance = await call(
      "performance_stop_trace",
      pageArgs("performance_stop_trace")
    );

    const network = await call(
      "list_network_requests",
      pageArgs("list_network_requests")
    );

    const requestIds = [
      ...network.matchAll(/reqid=(\d+)/g)
    ].map(match => Number(match[1]));

    const requestDetails: string[] = [];

    for (const reqid of [...new Set(requestIds)].slice(0, 10)) {
      const detail = await call(
        "get_network_request",
        pageArgs("get_network_request", {
          reqid
        })
      );

      requestDetails.push(detail);
    }

    const waterfall = await call(
      "evaluate_script",
      pageArgs("evaluate_script", {
        function: `() => [
          ...performance.getEntriesByType("navigation"),
          ...performance.getEntriesByType("resource")
        ].map(entry => ({
          url: entry.name,
          startTime: entry.startTime,
          duration: entry.duration,
          transferSize: entry.transferSize,
          encodedBodySize: entry.encodedBodySize,
          decodedBodySize: entry.decodedBodySize
        }))`
      })
    );

    const consoleMessages = await call(
      "list_console_messages",
      pageArgs("list_console_messages")
    );

    return {
      protocol: client.getProtocolEra() ?? "unknown",
      performance,
      network,
      requestDetails,
      waterfall,
      consoleMessages,
      interaction
    };

  } finally {
    await client.close();
  }
}

