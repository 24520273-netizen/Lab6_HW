# Exercise 1.1 - Direct Storage Architecture

## Implemented

- AWS S3 Presigned PUT using AWS SDK v3.
- Signed Content-Type and Content-Length.
- Maximum signing lifetime of 300 seconds.
- Maximum image size of 5 MiB.
- Version-specific object verification and publication.
- React 19 direct upload interface.
- Firebase modular authentication.
- Development-only mock authentication.
- Backend and frontend environment templates.

## Verification

- TypeScript strict: PASS.
- ESLint: PASS.
- Client production build: PASS.
- AWS SDK Signing: 2/2 PASS.
- Direct Upload Client: 4/4 PASS.
- Total Vitest: 11 passed, 27 failed.
- Playwright mocked E2E: PASS (user confirmed).

Remaining Vitest failures belong to Exercise 1.2.

## Limitations

Live AWS S3, CloudFront, Firebase and MongoDB
integration has not been verified.
