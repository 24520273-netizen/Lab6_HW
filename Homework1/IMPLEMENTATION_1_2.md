# Exercise 1.2 - Express Media API and Security

## Implemented Features

- Express 5 asynchronous route handlers.
- Centralized error handling.
- Firebase Admin ID token verification.
- Zod request validation.
- Presigned upload URL generation.
- JPEG, PNG and WebP allowlist.
- Maximum file size of 5 MiB.
- Upload URL expiration of 300 seconds.
- Upload ownership verification.
- Atomic single-use upload tickets.
- Actual object size and MIME verification.
- Image magic bytes verification.
- S3 version-specific publication.
- Mongoose 8 metadata schema.
- Automatic timestamps and compound indexes.
- MongoDB connection management.
- Backend environment validation.
- S3 versioning startup validation.
- Graceful backend shutdown.

## API Endpoints

| Method | Endpoint | Authentication |
| --- | --- | --- |
| GET | /api/health | No |
| POST | /api/media/sign | Required |
| POST | /api/posts | Required |
| GET | /api/posts | No |

## Verification Results

| Test Suite | Result |
| --- | --- |
| Architecture | 6/6 PASS |
| Media API and Security | 23/23 PASS |
| AWS SDK Signing | 2/2 PASS |
| Mongoose Post Schema | 3/3 PASS |
| Direct Upload Client | 4/4 PASS |
| Total Vitest | 38/38 PASS |
| Playwright Chromium | 1/1 PASS |
| TypeScript | PASS |
| ESLint | PASS |
| Backend Build | PASS |
| Client Build | PASS |

Results confirmed by the user.

## Integration Limitations

Live AWS S3, CloudFront, Firebase Authentication
and MongoDB integration remain unverified.

Playwright uses mocked HTTP requests.
Magic bytes verification is not a full malware scan.

## Conclusion

Exercise 1.2 implementation is complete.
All current automated quality gates have passed.
