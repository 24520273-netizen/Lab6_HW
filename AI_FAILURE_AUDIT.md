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
