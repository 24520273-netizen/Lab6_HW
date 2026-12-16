# Development Rules

## Scope
- Current implementation scope: Lab 6 Homework 2.
- Preserve completed Homework1. Do not modify Homework3 or Reference repositories.
- Reuse existing verified source whenever possible.

## Workflow
- Contract -> RED -> GREEN -> Refactor.
- Inspect existing source before editing.
- Use atomic Git commits.
- Verify the working tree after each phase.
- Do not fabricate tests, results or evidence.

## Technology - Homework 1
- Windows, PowerShell and npm.cmd.
- React 19 with createRoot.
- TypeScript strict mode.
- Express 5 and Mongoose 8.
- Firebase v10+ modular SDK.
- Zod runtime validation.
- Cloudinary signed direct upload.
- Pusher realtime delta synchronization.

## Prohibited Patterns - Homework 1
- ReactDOM.render.
- Firebase v8 namespaced API.
- GridFS and gridfs-stream.
- Dead Heroku endpoints.
- Deprecated Mongoose callbacks.
- Node.js form-data in the browser.
- Manually configured multipart boundaries.
- Array index as React key.
- Hardcoded credentials.
- Committing real environment files.
- Mock authentication in production.

## Quality Gates
- TypeScript typecheck.
- ESLint.
- Vitest unit and integration tests.
- Playwright E2E.
- Production build.
- Homework 1: Lighthouse Accessibility >= 95.
- Zero browser console warnings and errors.
- Distinguish mocked tests from live integration.


## Technology - Homework 2

- MCP Server v2 and Zod v4.
- TypeScript strict mode.
- AI SDK ToolLoopAgent with a maximum of 15 cumulative steps.
- Gemini integration with environment-based credentials.
- Playwright MCP and accessibility snapshots.
- Stdio JSON-RPC transport.

## Security - Homework 2

- Read-only tools may execute automatically.
- Mutating tools require explicit human approval.
- Enforce approval at the execution boundary.
- Reject path traversal and unsafe filesystem links.
- Never expose raw secrets.
- Use synthetic credentials in tests.
- Keep stdout reserved for JSON-RPC.
- Send application diagnostics to stderr.
- Do not bypass approval through direct MCP calls.

## Quality Gates - Homework 2

- Strict tool input and output schemas.
- Secret scanner detection and redaction tests.
- Accessibility audit verification.
- Unified diff validation.
- Approval and rejection tests.
- Agent step limit verification.
- MCP transport security.
- Self-healing QA before and after verification.
- Dependency security audit.
