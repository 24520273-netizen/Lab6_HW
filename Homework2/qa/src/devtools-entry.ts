import {
  inspectWithDevTools
} from "./devtools-mcp.js";

const result = await inspectWithDevTools(
  "http://127.0.0.1:5174"
);

console.log("Protocol:", result.protocol);

console.log("\n=== PERFORMANCE ===\n");
console.log(result.performance);

console.log("\n=== NETWORK REQUESTS ===\n");
console.log(result.network);

console.log("\n=== REQUEST DETAILS / HEADERS ===\n");
console.log(result.requestDetails.join("\n\n"));

console.log("\n=== NETWORK WATERFALL ===\n");
console.log(result.waterfall);

console.log("\n=== CONSOLE ===\n");
console.log(result.consoleMessages);

console.log("\n=== UI INTERACTION ===\n");
console.log(result.interaction);
