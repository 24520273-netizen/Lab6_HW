# Lab 6 - Exercise 2

## Overview

Exercise 2.1 - Custom MCP Server v2.
Exercise 2.2 - AI Agent and Browser MCP QA.

## Technology Stack

- TypeScript strict mode
- MCP SDK v2
- MCP specification 2026-07-28
- Zod v4
- AI SDK 7 ToolLoopAgent
- Google Gemini SDK
- Playwright MCP
- Chrome DevTools MCP
- Vitest and Playwright Test

## Installation

npm.cmd ci

npx.cmd playwright install chromium

## Running the Application

Start the demo server:

npm.cmd run demo

Demo URL: http://127.0.0.1:5174

Start the Custom MCP HTTP server:

npm.cmd run mcp:http

MCP endpoint: http://127.0.0.1:3002/mcp

Start the MCP stdio server:

npm.cmd run mcp:stdio

## Browser QA

With the demo server running:

npm.cmd run qa:playwright

npm.cmd run qa:devtools

## Self-Healing Workflow

npm.cmd run qa:heal

The agent inspects accessibility, reads source code,
proposes a repair and requests explicit user approval.

Type APPROVE to apply the patch.
Type DENY to reject the patch.

The workflow operates on a temporary demo copy.
The original demo remains unchanged.

## Gemini Integration

The default workflow uses a deterministic model.

Optional live Gemini mode:

1. Copy .env.example to .env.
2. Configure GEMINI_API_KEY and GEMINI_MODEL.
3. Run npm.cmd run qa:heal -- --gemini

Never commit API keys.

Live Gemini API execution has not been verified.

## Security

- Maximum 20 cumulative agent steps.
- Explicit human approval for file mutations.
- Approval expiration and replay prevention.
- Exact patch and stale source validation.
- Source path allowlist.
- Directory traversal and junction protection.
- Stdio diagnostics sent to stderr.
- HTTP loopback binding and Origin validation.

## Verification

npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run test:e2e

## Documentation

- CONTRACT.md
- docs/SDK_COMPATIBILITY.md
- docs/RED_PHASE.md
- docs/MCP_VERIFICATION.md
- docs/AGENT_VERIFICATION.md
- docs/BROWSER_QA_VERIFICATION.md
- docs/FINAL_VERIFICATION.md

## Known Limitations

- Default agent reasoning uses a deterministic model.
- Live Gemini and external remote MCP are unverified.
- Browser MCP servers negotiate their supported
  protocol versions independently.
- Performance metrics are local lab measurements.
- Self-healing supports a targeted accessibility repair.
- Filesystem protection is intended for a local demo,
  not an operating-system-level sandbox.
