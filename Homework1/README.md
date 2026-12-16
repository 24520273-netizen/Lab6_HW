# Homework 1 - JusticeForHimassTanVuu Media Social Platform

## Technology Stack

- React 19 and strict TypeScript
- Express 5 and Mongoose 8
- Firebase Authentication
- Cloudinary signed direct upload
- Zod runtime validation
- Pusher realtime synchronization
- Vitest and Playwright

## Implemented Features

- Social Evidence Feed
- Incident Stories Carousel
- Evidence verification controls
- Firebase authentication and protected mutations
- Signed direct media upload
- JPEG, PNG and WebP validation with a 5 MiB limit
- Actual upload progress
- Optimistic publication and rollback
- Realtime delta synchronization and ID deduplication
- Realtime subscription cleanup
- Responsive mobile layout
- Accessible controls and keyboard focus indicators

## Installation

    npm.cmd ci

## Environment Configuration

Use client/.env.example and server/.env.example as templates.

Configure Firebase, Cloudinary, MongoDB and Pusher.
Never commit actual credentials or service account files.

## Development

Backend:

    npm.cmd run dev:server

Frontend:

    npm.cmd run dev:client

Application: http://127.0.0.1:5173

## Production Build

    npm.cmd run build
    npm.cmd exec -- vite preview --host 127.0.0.1 --port 4173

## Verification Commands

    npm.cmd run typecheck
    npm.cmd run lint
    npm.cmd test
    npm.cmd run build
    npm.cmd run test:e2e

## Verification Results

| Check | Result |
|---|---|
| TypeScript | PASS |
| ESLint | PASS |
| Vitest | 96/96 PASS |
| Test files | 16/16 PASS |
| Production build | PASS |
| Lighthouse Accessibility | 100/100 |
| Firebase live authentication | PASS |
| Cloudinary live upload | PASS |
| MongoDB live persistence | PASS |
| Pusher live synchronization | PASS |
| Production browser console | No warnings observed |

Live realtime synchronization was verified using two browser
sessions without manually refreshing the receiving client.

## Build Optimization

The largest JavaScript chunk was reduced from approximately
566.18 kB to 222.29 kB through dependency chunk splitting.

## Known Limitations

- Two critical dependency vulnerabilities remain in the
  Mongoose 8 / MongoDB driver dependency chain.
- Mongoose 9 is excluded by the homework requirements.
- Production deployment is not approved.
- Zod produces upstream Rollup annotation warnings.
- React StrictMode may produce an initial WebSocket cleanup
  warning in development.
- Lighthouse does not establish complete WCAG 2.2 AA compliance.

See ../AI_FAILURE_AUDIT.md for details.

## Acceptance Criteria

See CONTRACT.md.

## Historical Documentation

RED_PHASE.md, IMPLEMENTATION_1_1.md,
IMPLEMENTATION_1_2.md and FINAL_VERIFICATION.md
are inherited Exercise 1 records, not Homework 1 evidence.

## Final Evidence Verification

- Playwright E2E: 1/1 PASS (mocked services).
- Lighthouse Accessibility: 100/100.
- Mobile 320px and 390px: no horizontal overflow.
- Production signed-out console: 0 warnings and 0 errors.
- Keyboard navigation: verified.

See evidence/INDEX.md for verification scope,
original results and missing live screenshots.
