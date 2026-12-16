import "dotenv/config";

import { resolve } from "node:path";

import {
  startHttpTransport
} from "./http.js";

const port = Number(process.env.MCP_PORT ?? 3002);

if (
  !Number.isInteger(port) ||
  port < 1 ||
  port > 65535
) {
  throw new Error("Invalid MCP port");
}

const server = await startHttpTransport(
  resolve(process.cwd(), "demo"),
  port
);

console.error(
  `MCP HTTP server ready at http://127.0.0.1:${port}/mcp`
);

function shutdown() {
  server.close();
  server.closeAllConnections();
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
