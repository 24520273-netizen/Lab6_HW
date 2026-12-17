# Homework 3 - Man Dan FC Streak Tracker

## Project Scope

Man Dan FC Crisis and Table Tracker with real-time updates,
automated CI/CD and Sentry Real User Monitoring.

Football results must be identified as simulated data.
Do not associate Man Dan FC with a real football club.

## A. Architecture Contracts

- C01: React 19 with createRoot.
- C02: TypeScript strict mode.
- C03: Zod runtime validation.
- C04: Stable React keys.
- C05: Reducer-based predictable state management.
- C06: Responsive and semantic dashboard.
- C07: Reuse compatible modules from previous labs.
- C08: No unrelated authentication or media upload features.

## B. Losing-Streak Contracts

- C09: Empty match history returns zero.
- C10: One completed loss returns one.
- C11: Consecutive completed losses increase the streak.
- C12: A completed win resets the streak.
- C13: A completed draw resets the streak.
- C14: Upcoming matches do not affect the streak.
- C15: Postponed matches do not affect the streak.
- C16: Duplicate match identifiers are not counted twice.
- C17: Match ordering is determined chronologically.
- C18: Incoming match updates recalculate the streak.
- C19: Invalid match records are rejected through Zod.
- C20: Match corrections update existing records.

## C. Standings Contracts

- C21: Display current position.
- C22: Display previous position.
- C23: Calculate position delta.
- C24: Display total number of teams.
- C25: Detect second-from-bottom using totalTeams - 1.
- C26: Reject invalid standings positions.
- C27: Update standings from validated incoming events.
- C28: Distinguish improved, unchanged and worsened positions.

## D. Fan Reaction Contracts

- C29: Display simulated post-match fan reactions.
- C30: Associate reactions with stable identifiers.
- C31: Prevent duplicate reactions.
- C32: Update reaction feed without unnecessary full reloads.
- C33: Render reaction content safely as text.

## E. Real-Time Contracts

- C34: Reuse Pusher subscription architecture.
- C35: Validate incoming events with Zod.
- C36: Apply incremental state updates.
- C37: Deduplicate events by stable identifiers.
- C38: Clean up subscriptions on unmount.
- C39: Reject malformed event payloads.
- C40: Keep Pusher Secret outside frontend code.
- C41: Clearly distinguish simulated and live realtime modes.
- C42: Handle missing Pusher configuration safely.
- C43: Verify live Pusher integration separately from mock tests.

## F. Sentry Observability Contracts

- C44: Integrate @sentry/react.
- C45: Configure DSN through VITE_SENTRY_DSN.
- C46: Enable compatible browser tracing integration.
- C47: Capture runtime errors.
- C48: Monitor LCP, INP and CLS through supported SDK APIs.
- C49: LCP target below 2500 milliseconds.
- C50: INP target below 200 milliseconds.
- C51: CLS target below 0.1, without a time unit.
- C52: Application works without a configured DSN.
- C53: Do not send secrets or unnecessary personal data.
- C54: Verify actual telemetry in the Sentry Dashboard.
- C55: Observe matchday update performance.

## G. Accessibility Contracts

- C56: Target WCAG 2.2 AA.
- C57: Lighthouse Accessibility score at least 95.
- C58: Semantic HTML and heading hierarchy.
- C59: Accessible names and associated labels.
- C60: Keyboard navigation and visible focus.
- C61: Appropriate contrast and responsive layout.
- C62: No unexpected browser console errors or warnings.

## H. CI/CD Contracts

- C63: Root workflow at .github/workflows/ci.yml.
- C64: Trigger on push and pull_request.
- C65: Use compatible Node.js version.
- C66: Install dependencies using the lockfile.
- C67: Execute TypeScript strict checks.
- C68: Execute ESLint.
- C69: Execute Vitest unit and integration tests.
- C70: Execute headless Playwright E2E tests.
- C71: Execute production build.
- C72: Do not bypass quality gate failures.
- C73: Verify an actual successful GitHub Actions run.
- C74: Preserve existing Homework1 and Homework2 source.

## I. Deployment and Documentation Contracts

- C75: Provide a working public deployment URL.
- C76: Provide an architecture README.
- C77: Provide .env.example without credentials.
- C78: Preserve and update root AGENTS.md.
- C79: Record actual AI failures in AI_FAILURE_AUDIT.md.
- C80: Save actual Lighthouse and test evidence.
- C81: Document verified CI/CD and deployment results.
- C82: Document residual risks and unverified integrations.
- C83: Final Git working tree must be clean.

## Verification Workflow

Contract -> RED -> GREEN -> Refactor.

Every implementation must be supported by relevant tests.
Mock results must not be reported as live integration.
Performance targets must not be reported as achieved without measurement.
Lighthouse scores alone do not establish full WCAG compliance.

## Out of Scope

- Bonus Homework 1-4.
- Mini Project S3T Pulse.
- Real football data without a verified source.
- Unrelated authentication, payment and media upload features.
