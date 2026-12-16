# Homework 1 - JusticeForHimassTanVuu Media Social Platform

## Technology Stack

- React 19
- TypeScript strict
- Express 5
- Mongoose 8
- Firebase Authentication
- Cloudinary signed direct upload
- Zod
- Pusher realtime (planned)

## Installation

Run the following inside Homework1:

    npm.cmd ci

## Environment Configuration

Use client/.env.example and server/.env.example as templates.

Create local environment files when configuring live services.
Never commit actual secrets.

## Development

Backend:

    npm.cmd run dev:server

Frontend:

    npm.cmd run dev:client

## Verification

    npm.cmd run typecheck
    npm.cmd run lint
    npm.cmd test
    npm.cmd run build
    npm.cmd run test:e2e

## Baseline Results

- TypeScript: PASS
- ESLint: PASS
- Vitest: 48/48 PASS
- Production build: PASS

Baseline commit: 13b32b6.

These results apply to the inherited Exercise 1 implementation,
not the completed Homework 1 requirements.

Live integration and Lighthouse verification remain pending.

## Acceptance Criteria

See CONTRACT.md.

## Historical Documentation

RED_PHASE.md, IMPLEMENTATION_1_1.md,
IMPLEMENTATION_1_2.md and FINAL_VERIFICATION.md
are inherited Exercise 1 records, not Homework 1 evidence.
