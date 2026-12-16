# Exercise 1 - Acceptance Contracts

## Exercise 1.1 - Direct Storage Architecture

- C01: Use AWS S3 Presigned PUT.
- C02: Authenticated client requests a signed upload URL.
- C03: Client sends MIME type and file size as JSON.
- C04: Client uploads binary directly to S3.
- C05: Client submits post metadata as JSON after upload.
- C06: MongoDB stores metadata only, never media binary.
- C07: Verified media is delivered through a CDN URL.
- C08: No GridFS or dead Heroku endpoints.
- C09: README explains why legacy GridFS is replaced.

## Exercise 1.2 - Express API and Security

- C10: Use Express 5 and Mongoose 8.
- C11: Use async/await instead of Mongoose callbacks.
- C12: No deprecated Mongoose connection options.
- C13: Centralized error-handling middleware.
- C14: Express handles rejected async route promises.
- C15: Reject unauthenticated signing requests.
- C16: Allow JPEG, PNG and WebP only.
- C17: Reject invalid or missing file metadata.
- C18: Maximum file size is 5242880 bytes (5 MiB).
- C19: Signed URL expires within 300 seconds.
- C20: Content-Type is included in signed headers.
- C21: Verify actual object size and type after upload.
- C22: Reject mismatched image magic bytes.
- C23: Validate post metadata before database persistence.
- C24: Derive authorUid from verified authentication.
- C25: Post schema contains authorUid, mediaUrl and caption.
- C26: Enable timestamps and suitable compound indexes.
- C27: Reject arbitrary or unverified media URLs.
- C28: Storage credentials remain on the backend.
- C29: Ignore real environment files.
- C30: Provide safe environment templates.
- C31: Prevent another user from finalizing an upload.
- C32: Prevent unverified objects from being published.
- C33: Prevent replacement of verified published content.

## Storage Security Policy

Use a private staging location with unique upload keys.
Bind upload authorization to the authenticated user.
Validate declared MIME type and size before signing.
Enforce actual size and inspect magic bytes after upload.
Only inspect objects after checking their actual size.

Use object versioning and verify a specific version.
Publish that verified version to a separate delivery key.
Client presigned URLs cannot overwrite delivery objects.
Derive or verify the canonical CDN URL on the server.

Presigned PUT metadata validation alone does not prove
that uploaded binary content is safe or correctly sized.

## API Contracts

POST /api/media/sign
- Requires authentication.
- Input: contentType, size.
- Output: uploadId, uploadUrl, requiredHeaders,
  mediaUrl and expiresIn.

PUT signed upload URL
- Binary body goes directly to S3.
- Signed Content-Type must match.

POST /api/posts
- Requires authentication.
- Input: uploadId, mediaUrl, caption.
- Verify ownership and uploaded object before persistence.
- Return created post metadata.

GET /api/posts
- Return feed ordered by createdAt descending.

## Verification

- V01: TypeScript strict typecheck passes.
- V02: ESLint passes.
- V03: Vitest unit and API tests pass.
- V04: Production build passes.
- V05: Playwright E2E tests pass.
- V06: No deprecated dependencies.
- V07: No secrets committed.
- V08: Exercise 0 remains unchanged.
- V09: Git working tree is clean.

## Integration Policy

Use mocked storage, authentication and database adapters
when real services are unavailable.

Test actual SDK signing locally where possible.
Mock PASS does not establish live integration PASS.

Live authentication must verify Firebase ID tokens.
Mock authentication must never enable production access.

## Scope

Exercise 1.1 and 1.2 only.
No Sprint, Homework, Mini Project or other exercise.
No optional avatar proxy upload or Multer dependency.
