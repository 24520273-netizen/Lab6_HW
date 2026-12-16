import { resolve } from "node:path";
import { startDemoServer } from "./demo-server.js";

const server = await startDemoServer(
  resolve("demo"),
  5174
);

console.error(
  "Demo ready at http://127.0.0.1:5174"
);

function shutdown() {
  server.close();
  server.closeAllConnections();
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
