# SDK Compatibility

## Registry Versions

Verified using npm view on 2026-12-13.

| Package | Selected Version |
| --- | --- |
| @modelcontextprotocol/server | 2.5.0 |
| @modelcontextprotocol/client | 2.5.0 |
| @modelcontextprotocol/node | 2.1.2 |
| zod | 4.6.7 |
| ai | 7.1.5 |
| @ai-sdk/google | 4.0.139 |
| @google/genai | 3.9.0 |
| @playwright/mcp | 0.0.87 |
| chrome-devtools-mcp | 1.16.0 |
| typescript | 5.9.3 |
| vitest | 3.2.7 |
| @playwright/test | 1.66.0 |

## Architecture Decisions

- MCP v2 server and client remain the primary implementation.
- Use serveStdio and createMcpHandler for modern MCP.
- Use zod/v4 schemas.
- Use AI SDK 7 ToolLoopAgent.
- Use isStepCount(20) and explicit toolApproval.
- Google GenAI declares an MCP SDK v1 peer dependency.
- Any compatibility adapter must preserve the v2 server.
- TypeScript and Vitest reuse Exercise1 versions.
- Final compatibility requires installation and typecheck.

## Official References

https://ts.sdk.modelcontextprotocol.io/v2/
https://ts.sdk.modelcontextprotocol.io/v2/serving/stdio
https://ts.sdk.modelcontextprotocol.io/v2/migration/support-2026-07-28
https://vercel.com/blog/ai-sdk-7
https://googleapis.github.io/js-genai/
https://github.com/microsoft/playwright-mcp
https://github.com/ChromeDevTools/chrome-devtools-mcp
