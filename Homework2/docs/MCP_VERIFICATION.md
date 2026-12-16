# Exercise 2.1 Verification

- Custom MCP Server v2 implemented.
- MCP protocol revision 2026-07-28 verified.
- Four developer tools registered.
- Zod input and output schemas validated.
- Source path allowlist enforced.
- Directory traversal and junction access rejected.
- Runtime tool errors handled.
- Stdio diagnostics separated from stdout.
- HTTP transport bound to 127.0.0.1.
- Invalid Origin rejected with HTTP 403.

## Automated Tests

MCP Server Contracts: 16/16 PASS
HTTP Transport Security: 5/5 PASS
Stdio Transport Security: 3/3 PASS

Total: 24/24 PASS.

## Remaining Scope

Exercise 2.2 agent implementation and browser QA.
