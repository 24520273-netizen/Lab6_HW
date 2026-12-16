# AI Failure and Development Audit

## Baseline

Date: 2026-12-16
Commit: 13b32b6

- TypeScript: PASS.
- ESLint: PASS.
- Vitest: 48/48 tests passed.
- Production build: PASS.
- Live integration: not yet verified.

## Observed Issues

| ID | Observation | Status |
|---|---|---|
| A01 | Inherited contract describes AWS S3 instead of the selected Cloudinary architecture. | Addressed in HW1 contract |
| A02 | AWS S3 dependencies remain in the inherited package manifest. | Pending source inspection |
| A03 | npm ci reports 25 vulnerabilities: 15 moderate, 6 high and 4 critical. | Pending investigation |
| A04 | npm ci reports deprecated dependencies. | Pending investigation |
| A05 | npm ci reports install-script approval warnings. | Pending investigation |

These observations are inherited baseline issues.
They are not automatically classified as AI-generated failures.

## Audit Policy

Record actual AI-assisted development failures when observed.
Include reproduction steps, impact, correction and verification.
Do not invent failures or claim unexecuted tests passed.
Do not run npm audit fix --force without reviewing compatibility.

## A06 - AI-Assisted TTL Import Failure

- Phase: Cloudinary TTL GREEN implementation.
- Cause: AI-provided multiline replacement failed to update imports in app.ts.
- Impact: 3 TypeScript TS2304 errors and 7 failed API tests.
- Before correction: 52/59 tests passed.
- Correction: Use a whitespace-tolerant regex to update imports.
- After correction: 59/59 Vitest tests passed.
- Status: Fixed in Vitest verification.

Prevention:
- Use newline-independent replacement patterns.
- Verify modified imports.
- Run TypeScript typecheck before runtime tests.

## A07 - Upload Progress UI Test Failure

- Phase: Upload progress UI verification.
- Commit: 085a9f1.
- Observation: publishPost was not called after fireEvent.click.
- Initial result: 71/72 Vitest tests passed.
- Likely cause: JSDOM file input constraint validation.
- Correction: Assert the Publish button is enabled and dispatch form submission directly.
- Application logic and required file validation remain unchanged.
- Verification: Corrected UI test passed.
- Status: Fixed.

Prevention:
- Account for JSDOM limitations when testing file inputs.
- Use Playwright to verify native browser form submission.
- Do not commit when any required test fails.

## A08 - Realtime Backend Test Promise Error

- Phase: Pusher realtime RED verification.
- Observation: result.publish(...).expect is not a function.
- Cause: AI-generated test called a Supertest method on an async Promise.
- Initial result: 7 failed tests, including 3 invalid backend test failures.
- Correction: Pass expectedStatus into the async publish helper.
- Corrected RED result: 6 failed, 1 passed.
- Final GREEN and regression result: 91/91 Vitest tests passed.
- Status: Fixed.

Prevention:
- Inspect async helper return types.
- Apply Supertest assertions before resolving the Promise.
- Distinguish test implementation errors from expected RED failures.

## A09 - Dependency Security Audit

- Initial production audit: 22 vulnerabilities.
- Firebase upgraded to 13.5.1.
- Firebase Admin upgraded to 14.7.0.
- Zod upgraded to 4.6.7 with record schema migration.
- Mongoose upgraded to 8.24.15.
- Vitest upgraded to 5.1.2.
- Final full audit: 2 critical vulnerabilities.
- Final production audit: 2 critical vulnerabilities.
- Remaining dependency chain: Mongoose 8.24.15 -> MongoDB 6.20.0.
- npm audit recommends Mongoose 9.13.6.
- Mongoose 9 is not adopted because Homework 1 requires Mongoose 8.
- No forced dependency overrides or npm audit fix --force were used.
- Risk mitigation: restrict testing to the local development environment.
- Production deployment is not approved while critical vulnerabilities remain.
- Status: Partially remediated; remaining risk documented.

## A10 - Live Realtime Configuration

- Observation: New posts initially required a manual refresh
  in the receiving browser.
- Diagnosis: Pusher WebSocket connectivity and channel
  occupancy were verified.
- Correction: Restart backend and frontend services.
- Verification: New posts appeared in a separate browser
  session without a manual refresh.
- Exact root cause was not conclusively established.
- Status: Resolved in live verification.

## A11 - Responsive Layout and Bundle Optimization

- Observation: Horizontal overflow on mobile screens.
- Observation: Largest JavaScript chunk exceeded 500 kB.
- Correction: Responsive CSS constraints and manual chunk splitting.
- Largest chunk before: approximately 566.18 kB.
- Largest chunk after: 222.29 kB.
- Verification: Production build passed and mobile layout improved.
- Status: Fixed.

## A12 - Playwright Port Conflict

- Observation: Playwright could not start because port 5173
  was already occupied by the development frontend.
- Correction: Stop the existing frontend before running E2E.
- Status: Environment conflict identified; final rerun evidence required.

## A13 - Browser Console Warnings

- Firebase OAuth warning caused by an unauthorized local domain.
- Correction: Add 127.0.0.1 to Firebase authorized domains.
- A WebSocket cleanup warning remained in development.
- Likely cause: React StrictMode effect cleanup.
- Verification: No warnings observed in production preview.
- React StrictMode was retained.

## Final Verification Update

Date: 2026-12-16

- TypeScript: PASS.
- ESLint: PASS.
- Vitest: 96/96 PASS across 16 test files.
- Production build: PASS.
- Lighthouse Accessibility: 100/100.
- Firebase live authentication: PASS.
- Cloudinary live upload: PASS.
- MongoDB live persistence: PASS.
- Pusher live synchronization: PASS.
- Production browser console: No warnings observed.

## Baseline Issue Resolution Update

- A01: Addressed.
- A02: AWS S3 dependencies removed.
- A03: Partially remediated; see A09.
- A04 and A05: Not independently reverified.

Residual dependency risks remain documented.
Production deployment is not approved.

## Final E2E Resolution

- A12: Resolved.
- Playwright E2E: 1/1 PASS.
- Evidence collected against commit 917db0c.
- No application source or test assertions were modified.
- See Homework1/evidence/INDEX.md for verification details.

# Homework 2 Development Audit

## Exercise 2 Baseline

Date: 2026-12-16

- TypeScript: PASS.
- ESLint: PASS.
- Vitest: 65/65 PASS across 11 test files.
- Production build: PASS.
- Real stdio integration: PASS.
- Real Playwright MCP integration: PASS.
- Real Chrome DevTools MCP integration: PASS.
- Existing self-healing approval and denial tests: PASS.

## HW2-A01 - Inherited Dependency Vulnerabilities

- Full npm audit: 3 vulnerabilities.
- Severity: 1 moderate and 2 critical.
- Affected dependencies: @vitest/mocker and tinypool.
- Inherited Vitest version: 3.2.7.
- Production dependency audit: 0 vulnerabilities.
- Recommended upgrade: Vitest 5.1.2.
- Deprecated dependencies and install-script warnings observed.
- Status: Pending controlled upgrade and regression verification.

These are inherited baseline observations,
not newly introduced AI implementation failures.

## HW2-A01 - Remediation Update

- Vitest upgraded from 3.2.7 to 5.1.2.
- Full dependency audit: 0 vulnerabilities.
- Production dependency audit: 0 vulnerabilities.
- TypeScript: PASS.
- ESLint: PASS.
- Vitest: 65/65 PASS.
- Playwright E2E: 2/2 PASS.
- Production build: PASS.
- No application source or test assertions modified.
- No forced audit remediation used.
- Status: Resolved.

## HW2-A02 - MCP Tool Discovery Regression

- Phase: Secret scanner GREEN implementation.
- Observation: 3 transport tests failed.
- Cause: AI-assisted implementation added a fifth MCP tool,
  but inherited HTTP and stdio tests still expected four tools.
- Correction: Assert the exact names of all five registered tools.
- Transport security assertions were preserved.
- Verification: All MCP and transport tests passed.
- Status: Fixed.

## HW2-A03 - Secret Scanner Truncation

- Observation: AST and regex detectors returned 200 findings
  without reporting that additional findings were omitted.
- Initial security test result: 5/7 PASS.
- Correction: Detect one additional finding internally while
  preserving the maximum output size of 200 findings.
- Verification: 7/7 scanner security tests passed.
- Full regression: 80/80 Vitest tests passed.
- TypeScript, ESLint and build: PASS.
- Status: Fixed.

## HW2-A04 - Duplicate Import During Agent Migration

- Observation: Vitest could not collect QA Agent tests.
- Error: createAccessibilityProposal was declared twice.
- Cause: Duplicate import insertion during AI-assisted test migration.
- Correction: Removed the duplicated import.
- Verification: TypeScript passed and all 7 QA Agent tests passed after implementation.
- Final regression: 124/124 Vitest tests and 2/2 Playwright E2E tests passed.
- Status: Resolved.
