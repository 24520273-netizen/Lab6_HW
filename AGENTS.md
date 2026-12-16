# Development Rules

## Scope
- Implement Lab 6 Homework 1 only.
- Do not modify Homework2, Homework3 or Reference repositories.
- Reuse existing verified source whenever possible.

## Workflow
- Contract -> RED -> GREEN -> Refactor.
- Inspect existing source before editing.
- Use atomic Git commits.
- Verify the working tree after each phase.
- Do not fabricate tests, results or evidence.

## Technology
- Windows, PowerShell and npm.cmd.
- React 19 with createRoot.
- TypeScript strict mode.
- Express 5 and Mongoose 8.
- Firebase v10+ modular SDK.
- Zod runtime validation.
- Cloudinary signed direct upload.
- Pusher realtime delta synchronization.

## Prohibited Patterns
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
- Lighthouse Accessibility >= 95.
- Zero browser console warnings and errors.
- Distinguish mocked tests from live integration.
