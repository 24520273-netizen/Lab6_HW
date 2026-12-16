# Lab 6 - Exercise 1

## Scope

- Exercise 1.1: Replacing Legacy GridFS with Presigned Storage.
- Exercise 1.2: Express 5 Media API and Security.

## Technology Stack

- React 19 and TypeScript Strict.
- Express 5 and Zod.
- Mongoose 8 and MongoDB.
- Firebase Authentication and Firebase Admin.
- Cloudinary Signed Direct Upload.
- AWS S3 Presigned PUT as an alternative provider.
- Vitest, Supertest and Playwright.

## Architecture

1. The authenticated client requests signed upload parameters.
2. Express verifies the Firebase ID token and file metadata.
3. The client uploads the binary directly to Cloudinary.
4. Express verifies ownership, size, format and magic bytes.
5. MongoDB stores only post metadata and the media URL.
6. React displays the published post.

## Setup

Run npm ci using npm.cmd on Windows.

Copy server/.env.example to server/.env.
Copy client/.env.example to client/.env.

Configure Firebase, MongoDB and Cloudinary credentials.
Set STORAGE_MODE=cloudinary in server/.env.

Start the backend:

    npm.cmd run dev:server

Start the frontend in another terminal:

    npm.cmd run dev:client

Open http://127.0.0.1:5173.

## Verification

    npm.cmd run typecheck
    npm.cmd run lint
    npm.cmd test
    npm.cmd run build
    npm.cmd run test:e2e

## Final Results

- TypeScript: PASS.
- ESLint: PASS.
- Vitest: 48/48 PASS.
- Playwright mocked E2E: 1/1 PASS.
- Production build: PASS.

## Live Integration

- Firebase login: verified.
- Firebase Admin connection: verified.
- Cloudinary connection: verified.
- Direct image upload: verified.
- Post creation and feed rendering: verified.
- MongoDB metadata persistence: verified.

## Limitations

AWS S3 and CloudFront live integration were not performed.

Cloudinary was selected as an alternative provider permitted
by the Lab 6 specification.

Application upload tickets expire after 300 seconds.
Native Cloudinary upload signatures remain valid for one hour.

File size is checked before signing and after upload.
Magic-byte validation is not a complete malware scan.

## Documentation

- CONTRACT.md
- RED_PHASE.md
- IMPLEMENTATION_1_1.md
- IMPLEMENTATION_1_2.md
- FINAL_VERIFICATION.md
