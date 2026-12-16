import {
  inspectWithPlaywright
} from "./playwright-mcp.js";

const result = await inspectWithPlaywright(
  "http://127.0.0.1:5174"
);

console.log("Protocol:", result.protocol);
console.log("Layout boxes:", result.includesLayoutBoxes);
console.log("\nAccessibility Snapshot:\n");
console.log(result.snapshot);
