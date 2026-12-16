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
