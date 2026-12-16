# Lab 6 - Exercise 2 Contract

## Scope

- Exercise 2.1: Custom MCP Server v2.
- Exercise 2.2: Bounded AI Agent and MCP QA workflow.
- Preserve Exercise0 and Exercise1.
- Do not implement Exercise3, Sprint or Homework.

## Exercise 2.1 - MCP Server

C01. Use MCP protocol revision 2026-07-28.
C02. Use @modelcontextprotocol/server v2 and zod/v4.
C03. Enable TypeScript strict mode.
C04. Register tools with registerTool.
C05. Define descriptions, input and output schemas.
C06. Return validated structuredContent on success.
C07. Return isError and text content on expected tool errors.
C08. Invalid inputs must not crash the server.
C09. Use serveStdio with modern protocol support.
C10. Stdout must contain only valid JSON-RPC frames.
C11. Application logs must use stderr.
C12. HTTP transport must bind to 127.0.0.1.
C13. Reject invalid Origin headers with HTTP 403.

## Developer Tools

- list_files: List permitted demo source files.
- read_source: Read permitted source code.
- audit_wcag_route: Inspect basic accessibility issues.
- propose_patch: Return a targeted repair proposal.

C14. Developer MCP tools must be read-only.
C15. Reject absolute paths and directory traversal.
C16. Reject symlinks and junctions escaping the allowed root.
C17. Restrict source access to approved demo files.
C18. Never expose environment variables or credentials.

## Exercise 2.2 - AI Agent

C19. Use ToolLoopAgent with AI SDK 7.
C20. Configure stopWhen: isStepCount(20).
C21. Enforce a maximum of 20 cumulative agent steps,
     including approval continuation.
C22. Stop on completion, denial, cancellation or step limit.
C23. Configure applyPatch with user-approval.
C24. Never execute mutations before explicit approval.
C25. Bind approval to the exact proposed patch and file.
C26. Reject expired, replayed or modified approvals.
C27. Revalidate paths and source content before writing.
C28. Denied approval must leave source code unchanged.

## Gemini Integration

C29. Support Gemini through @ai-sdk/google.
C30. Integrate @google/genai through a compatible adapter
     when required by MCP client compatibility.
C31. Keep the custom server on MCP SDK v2.
C32. Support remote Streamable HTTP MCP connections.
C33. Keep API keys in server-side environment variables.
C34. Use deterministic mocks when live keys are unavailable.

## Browser QA

C35. Integrate @playwright/mcp.
C36. Retrieve browser_snapshot accessibility snapshots.
C37. Inspect accessible labels and UI layout.
C38. Integrate chrome-devtools-mcp.
C39. Inspect console errors and network requests.
C40. Inspect CORS headers and payload sizes.
C41. Collect LCP and INP when measurable.
C42. Report unavailable metrics without fabricating values.
C43. Use an isolated browser and local demo application.

## Self-Healing Workflow

1. Inspect the demo application.
2. Detect an accessibility or UI problem.
3. Read the relevant source file through MCP.
4. Diagnose the root cause.
5. Propose a targeted patch.
6. Request explicit user approval.
7. Apply only the approved patch.
8. Repeat the QA checks.

C44. Do not modify Exercise0 or Exercise1.
C45. Verify the actual repair after applying a patch.
C46. Browser tools must not bypass file approval gates.

## Verification

- Vitest unit and integration tests.
- MCP protocol and transport integration tests.
- Agent termination and approval tests.
- Real browser MCP integration where available.
- Playwright E2E tests for the demo application.
- TypeScript typecheck using tsc --noEmit.
- ESLint and production build.
- Distinguish mocked from live integration results.
- Record actual RED phase failures before implementation.
- Never weaken tests or fabricate verification results.
