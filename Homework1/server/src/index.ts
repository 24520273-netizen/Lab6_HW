import {
  S3Client,
  GetBucketVersioningCommand
} from "@aws-sdk/client-s3";

import { createApp } from "./app.js";
import { createPusherPublisher } from "./realtime.js";
import { loadConfig } from "./config.js";
import { createTokenVerifier } from "./auth.js";
import { createS3Storage } from "./storage.js";
import { createCloudinaryProvider } from "./cloudinary.js";
import { createMongoPostStore } from "./post.js";
import { createMongoTicketStore } from "./ticket.js";

import {
  connectDatabase,
  disconnectDatabase
} from "./db.js";

async function main() {
  const config = loadConfig();

  let s3: S3Client | undefined;

  try {
    const verifyToken = createTokenVerifier(
      config.FIREBASE_PROJECT_ID
    );

    const publishPostCreated = createPusherPublisher(config);

    const common = {
      ...(publishPostCreated ? { publishPostCreated } : {}),
      verifyToken,
      posts: createMongoPostStore(),
      tickets: createMongoTicketStore()
    };

    let app: ReturnType<typeof createApp>;

    if (config.STORAGE_MODE === "cloudinary") {
      app = createApp({
        ...common,

        cloudinary: createCloudinaryProvider({
          cloudName: config.CLOUDINARY_CLOUD_NAME,
          apiKey: config.CLOUDINARY_API_KEY,
          apiSecret: config.CLOUDINARY_API_SECRET
        }),

        cdnBaseUrl:
          `https://res.cloudinary.com/${config.CLOUDINARY_CLOUD_NAME}`
      });
    } else {
      s3 = new S3Client({
        region: config.AWS_REGION,
        requestChecksumCalculation: "WHEN_REQUIRED"
      });

      const versioning = await s3.send(
        new GetBucketVersioningCommand({
          Bucket: config.S3_BUCKET
        })
      );

      if (versioning.Status !== "Enabled") {
        throw new Error("S3 versioning must be enabled");
      }

      app = createApp({
        ...common,
        storage: createS3Storage(s3, config.S3_BUCKET),
        cdnBaseUrl: config.CDN_BASE_URL
      });
    }

    await connectDatabase(config.MONGODB_URI);

    const server = app.listen(config.PORT, "127.0.0.1", () => {
      console.info(`Media API listening on port ${config.PORT}`);
      console.info(`Storage provider: ${config.STORAGE_MODE}`);
      console.info("MongoDB: connected");
    });

    function shutdown() {
      server.close(async () => {
        try {
          await disconnectDatabase();
        } finally {
          s3?.destroy();
        }
      });
    }

    server.once("error", () => {
      console.error("HTTP server failed");
      process.exitCode = 1;
      shutdown();
    });

    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);
  } catch (error) {
    s3?.destroy();
    await disconnectDatabase();
    throw error;
  }
}

main().catch(() => {
  console.error(
    "Backend startup failed. Check environment and services."
  );

  process.exitCode = 1;
});
