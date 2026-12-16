# Homework 1 - Acceptance Contract

## Project

#JusticeForHimassTanVuu Media Social Platform

Full-Stack React 19 + TypeScript Strict Newsfeed,
Stories and Signed Direct Media Upload.

## A. Architecture

- A01: React 19 initialized using createRoot.
- A02: TypeScript strict mode.
- A03: Express 5 and Mongoose 8.
- A04: Async/await and centralized error handling.
- A05: Zod runtime validation for inputs, API responses and realtime events.
- A06: MongoDB stores metadata only.
- A07: No GridFS, legacy Heroku endpoints or prohibited APIs.

## B. Authentication

- B01: Firebase v10+ modular client SDK.
- B02: Verify Firebase Bearer ID tokens on every mutation.
- B03: Missing or invalid tokens return HTTP 401.
- B04: Derive authorUid from verified authentication.
- B05: Mock authentication must never enable production access.
- B06: Credentials remain in appropriate environment variables.

## C. Signed Direct Media Upload

- C01: POST /api/v2/media/sign.
- C02: Signing requires authenticated requests.
- C03: Validate declared MIME type and file size.
- C04: Accept JPEG, PNG and WebP only.
- C05: Maximum file size is 5242880 bytes.
- C06: Generate signed Cloudinary upload parameters on the backend.
- C07: Upload binary directly from browser to Cloudinary.
- C08: Use native browser FormData.
- C09: Do not manually specify multipart boundaries.
- C10: Display actual network upload progress.
- C11: Cloudinary API secret remains on the backend.
- C12: Bind upload tickets to authenticated owners.
- C13: Reject expired or unauthorized upload tickets.
- C14: Verify actual uploaded media metadata before publication.
- C15: Inspect image magic bytes before publication.
- C16: Reject arbitrary or unverified media URLs.
- C17: Prevent replacement of verified published content.
- C18: Handle upload and publication failures.

## D. Cloudinary Expiration Policy

Cloudinary upload signatures are valid for 3600 seconds
from their signed timestamp.

The application retains a separate 300-second upload ticket
to authorize post finalization.

An expired application ticket prevents post creation.
It does not independently revoke the Cloudinary signature.

Expose and document these lifetimes separately.
Do not claim a custom Cloudinary signature expiration
unless verified against the actual provider behavior.

Reference:
https://cloudinary.com/documentation/authentication_signatures

## E. Posts API

- E01: POST /api/v2/posts.
- E02: GET /api/v2/posts.
- E03: Validate post metadata before persistence.
- E04: Post contains authorUid, mediaUrl and caption.
- E05: Enable Mongoose timestamps.
- E06: Index createdAt in descending order.
- E07: Return posts ordered by createdAt descending.
- E08: Preserve stable database _id values.
- E09: Synchronize API paths across server, client and tests.

## F. Social Evidence Feed

- F01: Interactive Social Evidence Feed.
- F02: Incident Stories Carousel.
- F03: EvidencePostCard displays author, timestamp, image and caption.
- F04: EvidencePostCard provides a Verify Evidence button.
- F05: Use semantic buttons.
- F06: Use aria-pressed for toggle controls.
- F07: Provide accessible labels where appropriate.
- F08: Use stable _id keys instead of array indexes.
- F09: Support keyboard interaction.
- F10: Display appropriate loading, empty and error states.
- F11: Follow WCAG 2.2 AA requirements.

## G. Optimistic UI

- G01: Apply optimistic updates before server confirmation.
- G02: Reconcile successful optimistic updates with server results.
- G03: Roll back or clearly mark failed optimistic updates.
- G04: Prevent duplicate posts during reconciliation.
- G05: Preserve unrelated feed items when updating state.

## H. Pusher Realtime

- H01: Backend publishes post deltas after successful persistence.
- H02: Frontend subscribes to Pusher events.
- H03: Validate incoming events with Zod.
- H04: Merge realtime data using stable _id values.
- H05: Deduplicate events and existing posts.
- H06: Do not refetch the entire feed for each event.
- H07: Clean up subscriptions on unmount.
- H08: Keep Pusher server credentials on the backend.
- H09: Realtime delivery failures must not create duplicate posts.

## I. Verification

- I01: TypeScript strict typecheck passes.
- I02: ESLint passes.
- I03: Vitest unit tests pass.
- I04: Vitest integration tests pass.
- I05: Playwright E2E passes.
- I06: Production build passes.
- I07: Lighthouse Accessibility score >= 95.
- I08: Zero browser console warnings and errors.
- I09: Live Firebase authentication verified.
- I10: Live Cloudinary upload verified.
- I11: Live MongoDB persistence verified.
- I12: Live Pusher synchronization verified.
- I13: Mocked and live verification results are distinguished.
- I14: Dependency vulnerabilities reviewed and documented.
- I15: No real secrets committed.
- I16: Git working tree clean.
- I17: Verification evidence collected and documented.

## Scope Restrictions

Homework 1 only.
No Bonus Homework or Mini Project.
No modifications to other homework or reference repositories.
