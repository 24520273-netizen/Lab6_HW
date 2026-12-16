# Lab 6 - Homework 2 Contract

## Scope

Custom Web-Dev MCP Server and QA Agent.

Reuse the verified Exercise 2 implementation.
Do not modify Homework1, Homework3 or Reference.
Do not implement bonus homework or mini projects.

## A. MCP Server

C01. Use @modelcontextprotocol/server v2.
C02. Use Zod v4 and strict TypeScript.
C03. Register the three required tools using registerTool.
C04. Define descriptions, strict input and output schemas.
C05. Return validated structuredContent.
C06. Return appropriate MCP errors without crashing.

Required tools:

- scan_env_secrets
- audit_wcag_route
- propose_a11y_patch

## B. Secret Scanner

C07. scan_env_secrets must be read-only.
C08. Declare readOnlyHint: true.
C09. Combine AST inspection and regex detection.
C10. Detect exposed API keys, tokens and unsafe environment configuration.
C11. Never return raw credentials or sensitive source snippets.
C12. Return structured and masked findings.
C13. Restrict scanning to the configured workspace.
C14. Exclude node_modules, .git and generated artifacts.
C15. Reject traversal and escaping symlinks or junctions.
C16. Test using synthetic secrets only.
C17. Bound file sizes, scan scope and resource usage.

## C. Accessibility Audit

C18. audit_wcag_route accepts a URL.
C19. Declare readOnlyHint: true.
C20. Use Playwright accessibility snapshots or structured accessibility data.
C21. Detect unnamed buttons, unlabeled inputs and heading issues.
C22. Return violation counts and structured findings.
C23. Restrict browser access to the configured demo origin.
C24. Prevent navigation outside the permitted audit scope.
C25. Release browser resources on success and failure.
C26. Do not claim complete WCAG 2.2 AA compliance.

## D. Accessibility Patch Tool

C27. Register propose_a11y_patch.
C28. Declare readOnlyHint: false.
C29. Generate a valid unified diff for targeted accessibility repairs.
C30. Require explicit human approval before mutation.
C31. Enforce approval at the execution boundary.
C32. Bind approval to the exact file and patch.
C33. Reject expired, denied, replayed or modified approvals.
C34. Reject stale source content and invalid patches.
C35. Restrict mutations to approved demo files.
C36. Reject path traversal and unsafe filesystem links.
C37. Never accept a model-supplied approval flag as authorization.
C38. Direct MCP calls must not bypass the approval gate.

## E. ToolLoopAgent

C39. Use AI SDK ToolLoopAgent.
C40. Configure stopWhen: isStepCount(15).
C41. Enforce 15 cumulative steps including approval continuation.
C42. Read-only tools may execute automatically.
C43. Configure propose_a11y_patch with user-approval.
C44. Stop on denial, cancellation, completion or step limit.
C45. Never bypass human approval.
C46. Treat source content and tool output as untrusted data.

## F. Gemini Integration

C47. Reuse compatible Gemini integration from Exercise 2.
C48. Keep API keys in local environment variables.
C49. Preserve MCP SDK v2 compatibility.
C50. Distinguish deterministic mocked tests from live AI verification.

## G. Transport Security

C51. Prefer stdio transport.
C52. Stdout contains JSON-RPC messages only.
C53. Diagnostics and application logs use stderr.
C54. Expected tool failures do not crash the server.
C55. Retained HTTP transport binds to 127.0.0.1.
C56. Invalid HTTP Origin headers return 403.

## H. Self-Healing QA

C57. Provide a demo containing accessibility violations.
C58. Integrate Playwright MCP.
C59. Audit and identify accessibility violations.
C60. Generate a targeted unified diff.
C61. Present the patch for human review.
C62. Apply only explicitly approved changes.
C63. Re-audit the repaired application.
C64. Verify that rejection leaves source unchanged.
C65. Never modify Homework1 during demonstrations.

## I. Verification

- TypeScript strict typecheck.
- ESLint.
- Vitest unit and integration tests.
- MCP tool discovery and schema validation.
- Secret masking and filesystem boundary tests.
- Approval, rejection, replay and invalid patch tests.
- Agent cumulative step limit tests.
- Stdio and retained HTTP transport security tests.
- Real Playwright MCP integration.
- Playwright E2E.
- Self-healing QA demonstration.
- Production build.
- Dependency security audit.
- Live Gemini verification when credentials are available.
- Git working tree clean.

## J. Development Governance

- Contract -> RED -> GREEN -> Refactor.
- Record actual failing tests before implementation.
- Preserve existing valid coverage.
- Do not weaken tests to obtain passing results.
- Do not fabricate evidence.
- Do not commit credentials or real environment files.
- Record observed failures in AI_FAILURE_AUDIT.md.
- Use atomic Git commits.
