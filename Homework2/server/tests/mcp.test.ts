import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach
} from "vitest";

import {
  mkdtemp,
  writeFile,
  readFile,
  rm
} from "node:fs/promises";

import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  Client,
  StreamableHTTPClientTransport
} from "@modelcontextprotocol/client";

import { createMcpHandler } from "@modelcontextprotocol/server";
import { createServer } from "../src/server.js";

const source = '<img src="logo.svg">';

let root: string;
let client: Client;
let handler: ReturnType<typeof createMcpHandler>;

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "lab6-mcp-"));

  await writeFile(join(root, "index.html"), source);
  await writeFile(join(root, ".env"), "TEST_SECRET=fixture-only");

  handler = createMcpHandler(() => createServer(root));

  client = new Client(
    {
      name: "lab6-test-client",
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

  const transport = new StreamableHTTPClientTransport(
    new URL("http://127.0.0.1/mcp"),
    {
      fetch: (url, init) =>
        handler.fetch(new Request(url, init))
    }
  );

  await client.connect(transport);
});

afterEach(async () => {
  try {
    await client?.close();
  } finally {
    try {
      await handler?.close();
    } finally {
      await rm(root, {
        recursive: true,
        force: true
      });
    }
  }
});

describe("Exercise 2 - MCP Server Contracts", () => {
  it("negotiates the modern MCP protocol", () => {
    expect(client.getProtocolEra()).toBe("modern");
  });

  it("registers four read-only tools with schemas", async () => {
    const result = await client.listTools();

    expect(result.tools.map(tool => tool.name).sort())
      .toEqual([
        "audit_wcag_route",
        "list_files",
        "propose_patch",
        "read_source"
      ]);

    for (const tool of result.tools) {
      expect(tool.description).toBeTruthy();
      expect(tool.inputSchema).toBeDefined();
      expect(tool.outputSchema).toBeDefined();
    }
  });

  it("rejects invalid input through schema validation", async () => {
    const result = await client.callTool({
      name: "read_source",
      arguments: {
        path: 123
      }
    });

    expect(result.isError).toBe(true);

    expect(JSON.stringify(result.content))
      .toMatch(/validation|invalid arguments/i);
  });

  it("lists only approved source files", async () => {
    const result = await client.callTool({
      name: "list_files",
      arguments: {}
    });

    expect(result.isError).not.toBe(true);

    expect(result.structuredContent).toEqual({
      files: ["index.html"]
    });
  });

  it("reads permitted source with structured output", async () => {
    const result = await client.callTool({
      name: "read_source",
      arguments: {
        path: "index.html"
      }
    });

    expect(result.isError).not.toBe(true);

    expect(result.structuredContent).toEqual({
      path: "index.html",
      source
    });
  });

  it.each([
    "../AGENTS.md",
    "../Exercise1/README.md",
    ".env",
    "C:\\Windows\\test.txt",
    "/etc/passwd"
  ])("rejects forbidden path: %s", async path => {
    const result = await client.callTool({
      name: "read_source",
      arguments: { path }
    });

    expect(result.isError).toBe(true);

    expect(JSON.stringify(result.content))
      .toMatch(/denied|not allowed|invalid path|forbidden/i);

    expect(result.structuredContent).toBeUndefined();

    expect(JSON.stringify(result))
      .not.toContain("fixture-only");
  });

  it("returns a tool error for a missing source file", async () => {
    const result = await client.callTool({
      name: "read_source",
      arguments: {
        path: "styles.css"
      }
    });

    expect(result.isError).toBe(true);

    expect(JSON.stringify(result.content))
      .toMatch(/not found|does not exist/i);
  });

  it("detects missing image alt text", async () => {
    const result = await client.callTool({
      name: "audit_wcag_route",
      arguments: {
        path: "index.html"
      }
    });

    expect(result.isError).not.toBe(true);

    expect(result.structuredContent).toMatchObject({
      path: "index.html",
      issues: expect.arrayContaining([
        expect.objectContaining({
          rule: "image-alt",
          message: expect.any(String)
        })
      ])
    });
  });

  it("proposes a repair without changing source", async () => {
    const result = await client.callTool({
      name: "propose_patch",
      arguments: {
        path: "index.html"
      }
    });

    expect(result.isError).not.toBe(true);

    expect(result.structuredContent).toEqual({
      path: "index.html",
      before: source,
      after: '<img src="logo.svg" alt="Demo logo">'
    });

    expect(await readFile(
      join(root, "index.html"),
      "utf8"
    )).toBe(source);
  });

  it("continues serving after an expected tool error", async () => {
    const error = await client.callTool({
      name: "read_source",
      arguments: {
        path: ".env"
      }
    });

    expect(error.isError).toBe(true);

    const valid = await client.callTool({
      name: "read_source",
      arguments: {
        path: "index.html"
      }
    });

    expect(valid.isError).not.toBe(true);
    expect(valid.structuredContent).toEqual({
      path: "index.html",
      source
    });
  });
});

describe("MCP nested path security", () => {
  it("reads an approved nested asset", async () => {
    const { mkdir } = await import("node:fs/promises");

    await mkdir(join(root, "assets"));

    await writeFile(
      join(root, "assets", "logo.svg"),
      "<svg></svg>"
    );

    const result = await client.callTool({
      name: "read_source",
      arguments: { path: "assets/logo.svg" }
    });

    expect(result.isError).not.toBe(true);

    expect(result.structuredContent).toEqual({
      path: "assets/logo.svg",
      source: "<svg></svg>"
    });
  });

  it("rejects junctions escaping the demo root", async () => {
    const { symlink } = await import("node:fs/promises");

    const outside = await mkdtemp(
      join(tmpdir(), "lab6-outside-")
    );

    try {
      await writeFile(
        join(outside, "logo.svg"),
        "PRIVATE_FIXTURE"
      );

      await symlink(
        outside,
        join(root, "assets"),
        process.platform === "win32" ? "junction" : "dir"
      );

      const result = await client.callTool({
        name: "read_source",
        arguments: {
          path: "assets/logo.svg"
        }
      });

      expect(result.isError).toBe(true);

      expect(JSON.stringify(result.content))
        .toMatch(/denied|forbidden|escape|invalid|not allowed/i);

      expect(JSON.stringify(result))
        .not.toContain("PRIVATE_FIXTURE");
    } finally {
      await rm(join(root, "assets"), { force: true });
      await rm(outside, {
        recursive: true,
        force: true
      });
    }
  });
});
