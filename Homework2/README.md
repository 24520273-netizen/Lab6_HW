# Lab 6 - Homework 2

## Custom MCP Server and AI QA Agent

A TypeScript-based MCP v2 server integrated with an AI SDK
ToolLoopAgent, Playwright accessibility auditing, secret scanning
and human-approved accessibility repairs.

## MCP Tools

| Tool | Input | Permission |
|---|---|---|
| scan_env_secrets | Empty object | Read-only |
| audit_wcag_route | URL | Read-only |
| propose_a11y_patch | File path | Human approval before application |

The secret scanner uses AST and regex detection with masked findings.
The route auditor checks accessible names, input labels, heading order
and image alternatives using Playwright.

The patch tool returns a unified diff. File mutation is performed
through the trusted QA agent and approval gate.

## Installation

npm.cmd ci

npx.cmd playwright install chromium

Google Chrome must also be available for the browser integrations.

## Running

Start the demo:

npm.cmd run demo

Demo URL: http://127.0.0.1:5174

Start the MCP HTTP server:

npm.cmd run mcp:http

MCP endpoint: http://127.0.0.1:3002/mcp

Start the MCP stdio server:

npm.cmd run mcp:stdio

## Browser QA

npm.cmd run qa:playwright

npm.cmd run qa:devtools

## Self-Healing Workflow

npm.cmd run qa:heal

Workflow:

1. Inspect the accessibility snapshot.
2. Audit the approved route.
3. Generate a targeted unified diff.
4. Request explicit human approval.
5. Apply the approved patch or preserve the original source.
6. Re-audit the route.

Type APPROVE to apply the patch.
Type DENY to reject the patch.

The workflow uses a temporary demo copy.
The original repository demo remains unchanged.

## Gemini Integration

The default workflow uses a deterministic model.

Optional live Gemini mode:

1. Copy .env.example to .env.
2. Configure GEMINI_API_KEY and GEMINI_MODEL.
3. Run npm.cmd run qa:heal -- --gemini

Never commit API keys.

Live Gemini API execution is not included in the verified results below.

## Security

- Maximum 15 cumulative ToolLoopAgent steps.
- Strict Zod v4 input and output schemas.
- Masked secret scanner findings.
- Restricted local audit origin.
- External redirect and subresource blocking.
- Explicit human approval before file mutation.
- Approval expiration and replay prevention.
- Exact patch and stale source validation.
- Source path allowlist and traversal protection.
- Stdio diagnostics sent to stderr.
- HTTP loopback binding and Origin validation.

## Final Verification

| Quality Gate | Result |
|---|---|
| TypeScript strict | PASS |
| ESLint | PASS |
| Vitest | 124/124 PASS |
| Test files | 15/15 PASS |
| Playwright E2E | 2/2 PASS |
| Production build | PASS |
| MCP tool discovery | 3/3 PASS |
| Dependency audit | 0 vulnerabilities |
| Production dependency audit | 0 vulnerabilities |

## Self-Healing Results

| Decision | Status | Steps | Before | After |
|---|---|---:|---:|---:|
| APPROVE | Repaired | 3 | 1 | 0 |
| DENY | Denied | 2 | 1 | 1 |

Both workflows were verified with real browser and MCP integrations
using a deterministic language model.

## Known Limitations

- Secret scanning is heuristic and scoped to the configured demo workspace.
- Accessibility auditing covers selected checks, not full WCAG compliance.
- Automated repair supports the targeted demo image-alt issue.
- Filesystem protection is not an operating-system-level sandbox.
- Live Gemini API verification is separate from deterministic tests.

## Documentation

- CONTRACT.md
- docs/FINAL_VERIFICATION.md
- ../AGENTS.md
- ../AI_FAILURE_AUDIT.md

Reused baseline:
https://github.com/24520273-netizen/Lab6_Ex
