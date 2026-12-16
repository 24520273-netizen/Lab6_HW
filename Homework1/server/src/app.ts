import express from "express";
import type {
  Request,
  ErrorRequestHandler
} from "express";

import { randomUUID, createHash } from "node:crypto";
import { z } from "zod";

import {
  MAX_FILE_SIZE,
  SIGNED_URL_TTL,
  CLOUDINARY_SIGNATURE_TTL,
  UPLOAD_TICKET_TTL
} from "./media.js";

import type {
  AppDependencies,
  UploadTicket,
  ImageType
} from "./media.js";

import type { CloudinaryPort } from "./cloudinary.js";
import type { PostRecord } from "./media.js";

type RuntimeDependencies = Omit<AppDependencies, "storage"> & {
  storage?: AppDependencies["storage"];
  cloudinary?: CloudinaryPort;
  publishPostCreated?: (post: PostRecord) => Promise<void>;
};

class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
  }
}

const signSchema = z.object({
  contentType: z.enum([
    "image/jpeg",
    "image/png",
    "image/webp"
  ]),
  size: z.number().int().positive().max(MAX_FILE_SIZE)
}).strict();

const postSchema = z.object({
  uploadId: z.string().uuid(),
  mediaUrl: z.string().url().max(2048),
  caption: z.string().trim().max(500)
}).strict();

const extensions: Record<ImageType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
};

function matchesMagicBytes(
  bytes: Uint8Array,
  contentType: ImageType
): boolean {
  const startsWith = (signature: number[]) =>
    signature.every((value, index) => bytes[index] === value);

  switch (contentType) {
    case "image/jpeg":
      return startsWith([255, 216, 255]);

    case "image/png":
      return startsWith([
        137, 80, 78, 71, 13, 10, 26, 10
      ]);

    case "image/webp":
      return (
        bytes.length >= 12 &&
        Buffer.from(bytes.slice(0, 4)).toString("ascii") === "RIFF" &&
        Buffer.from(bytes.slice(8, 12)).toString("ascii") === "WEBP"
      );
  }
}

async function authenticate(
  req: Request,
  deps: RuntimeDependencies
): Promise<string> {
  const authorization = req.get("Authorization");
  const match = authorization?.match(/^Bearer ([^\s]+)$/i);

  if (!match) {
    throw new HttpError(401, "Authentication required");
  }

  try {
    const uid = await deps.verifyToken(match[1]);

    if (!uid) {
      throw new Error("Missing user ID");
    }

    return uid;
  } catch {
    throw new HttpError(401, "Invalid authentication token");
  }
}

export function createApp(deps: RuntimeDependencies) {
  const app = express();

  async function broadcastPost(post: PostRecord) {
    try {
      await deps.publishPostCreated?.(post);
    } catch {
      console.error("Realtime post delivery failed");
    }
  }

  app.disable("x-powered-by");

  app.use(express.json({
    limit: "16kb",
    strict: true
  }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // Request a signed upload URL.
  app.post("/api/v2/media/sign", async (req, res) => {
    const authorUid = await authenticate(req, deps);
    const { contentType, size } = signSchema.parse(req.body);

    const uploadId = randomUUID();

    const ownerKey = createHash("sha256")
      .update(authorUid)
      .digest("hex");

    if (deps.cloudinary) {
      const publicId =
        `lab6-exercise1/${ownerKey}/${uploadId}`;

      const signed = deps.cloudinary.sign(
        publicId,
        contentType
      );

      await deps.tickets.create({
        uploadId,
        authorUid,
        stagingKey: publicId,
        deliveryKey: publicId,
        mediaUrl: `urn:cloudinary:${publicId}`,
        contentType,
        size,
        expiresAt: Date.now() + UPLOAD_TICKET_TTL * 1000
      });

      res.status(200).json({
        uploadId,
        ...signed,
        signatureExpiresIn: CLOUDINARY_SIGNATURE_TTL,
        ticketExpiresIn: UPLOAD_TICKET_TTL
      });

      return;
    }

    if (!deps.storage) {
      throw new HttpError(500, "Storage is not configured");
    }

    const extension = extensions[contentType];

    const stagingKey =
      `staging/${ownerKey}/${uploadId}.${extension}`;

    const deliveryKey =
      `media/${ownerKey}/${uploadId}.${extension}`;

    const cdnBaseUrl = deps.cdnBaseUrl.replace(/\/+$/, "");

    const mediaUrl = `${cdnBaseUrl}/${deliveryKey}`;

    const ticket: UploadTicket = {
      uploadId,
      authorUid,
      stagingKey,
      deliveryKey,
      mediaUrl,
      contentType,
      size,
      expiresAt: Date.now() + SIGNED_URL_TTL * 1000
    };

    const uploadUrl = await deps.storage.signPut({
      key: stagingKey,
      contentType,
      size,
      expiresIn: SIGNED_URL_TTL
    });

    await deps.tickets.create(ticket);

    res.status(200).json({
      uploadId,
      uploadUrl,
      mediaUrl,
      requiredHeaders: {
        "Content-Type": contentType
      },
      expiresIn: SIGNED_URL_TTL
    });
  });

  // Verify uploaded media and create a post.
  app.post("/api/v2/posts", async (req, res) => {
    const authorUid = await authenticate(req, deps);
    if (deps.cloudinary) {
      const input = z.object({
        uploadId: z.string().uuid(),
        caption: z.string().trim().max(500)
      }).strict().parse(req.body);

      const ticket = await deps.tickets.claim(
        input.uploadId,
        authorUid
      );

      if (!ticket) {
        throw new HttpError(
          403,
          "Invalid, expired or consumed upload ticket"
        );
      }

      const image = await deps.cloudinary.verify(ticket);

      if (
        !image ||
        !matchesMagicBytes(image.prefix, ticket.contentType)
      ) {
        throw new HttpError(422, "Invalid uploaded image");
      }

      const post = await deps.posts.create({
        authorUid,
        mediaUrl: image.mediaUrl,
        caption: input.caption
      });

      await broadcastPost(post);
      res.status(201).json(post);
      return;
    }

    if (!deps.storage) {
      throw new HttpError(500, "Storage is not configured");
    }

    const input = postSchema.parse(req.body);

    const ticket = await deps.tickets.claim(
      input.uploadId,
      authorUid
    );

    if (!ticket) {
      throw new HttpError(
        403,
        "Invalid, expired or consumed upload ticket"
      );
    }

    if (ticket.mediaUrl !== input.mediaUrl) {
      throw new HttpError(400, "Invalid media URL");
    }

    const object = await deps.storage.inspect(
      ticket.stagingKey
    );

    if (
      !Number.isInteger(object.size) ||
      object.size <= 0 ||
      object.size > MAX_FILE_SIZE ||
      object.size !== ticket.size ||
      object.contentType !== ticket.contentType
    ) {
      throw new HttpError(
        422,
        "Uploaded object metadata is invalid"
      );
    }

    if (
      !object.versionId ||
      object.versionId === "null"
    ) {
      throw new HttpError(
        422,
        "Storage versioning is required"
      );
    }

    const bytes = await deps.storage.readPrefix(
      ticket.stagingKey,
      object.versionId
    );

    if (!matchesMagicBytes(bytes, ticket.contentType)) {
      throw new HttpError(
        422,
        "Invalid image signature"
      );
    }

    await deps.storage.publish(
      ticket.stagingKey,
      object.versionId,
      ticket.deliveryKey
    );

    const post = await deps.posts.create({
      authorUid,
      mediaUrl: ticket.mediaUrl,
      caption: input.caption
    });

    await broadcastPost(post);
    res.status(201).json(post);
  });

  // Return feed metadata.
  app.get("/api/v2/posts", async (_req, res) => {
    const posts = await deps.posts.list();
    res.json(posts);
  });

  app.use((_req, res) => {
    res.status(404).json({
      error: "Route not found"
    });
  });

  // Centralized error handling.
  const errorHandler: ErrorRequestHandler = (
    error: unknown,
    _req,
    res,
    next
  ) => {
    if (res.headersSent) {
      next(error);
      return;
    }

    if (error instanceof HttpError) {
      res.status(error.status).json({
        error: error.message
      });
      return;
    }

    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: "Invalid request metadata"
      });
      return;
    }

    if (typeof error === "object" && error !== null) {
      const details = error as {
        type?: string;
        name?: string;
        $metadata?: {
          httpStatusCode?: number;
        };
      };

      if (details.type === "entity.too.large") {
        res.status(413).json({
          error: "Request body is too large"
        });
        return;
      }

      if (details.type === "entity.parse.failed") {
        res.status(400).json({
          error: "Malformed JSON"
        });
        return;
      }

      if (
        details.name === "NoSuchKey" ||
        details.name === "NotFound" ||
        details.$metadata?.httpStatusCode === 404
      ) {
        res.status(422).json({
          error: "Uploaded media was not found"
        });
        return;
      }
    }

    res.status(500).json({
      error: "Internal server error"
    });
  };

  app.use(errorHandler);

  return app;
}

