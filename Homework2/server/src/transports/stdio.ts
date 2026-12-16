import { resolve } from "node:path";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createServer } from "../server.js";

const demoRoot = resolve(process.cwd(), "demo");

console.error("MCP server ready");

serveStdio(() => createServer(demoRoot));
