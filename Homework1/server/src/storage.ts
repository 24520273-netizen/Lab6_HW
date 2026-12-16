import {
  S3Client,
  PutObjectCommand,
  HeadObjectCommand,
  GetObjectCommand,
  CopyObjectCommand
} from "@aws-sdk/client-s3";

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import {
  MAX_FILE_SIZE,
  SIGNED_URL_TTL
} from "./media.js";

import type {
  SignInput,
  StoragePort
} from "./media.js";

export async function signS3Put(
  client: S3Client,
  bucket: string,
  input: SignInput
): Promise<string> {
  if (
    !Number.isInteger(input.size) ||
    input.size <= 0 ||
    input.size > MAX_FILE_SIZE
  ) {
    throw new Error("Invalid file size");
  }

  if (
    !Number.isInteger(input.expiresIn) ||
    input.expiresIn <= 0 ||
    input.expiresIn > SIGNED_URL_TTL
  ) {
    throw new Error("Invalid signing lifetime");
  }

  if (!["image/jpeg", "image/png", "image/webp"]
    .includes(input.contentType)) {
    throw new Error("Invalid content type");
  }

  if (!input.key.startsWith("staging/")) {
    throw new Error("Invalid staging key");
  }

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: input.key,
    ContentType: input.contentType,
    ContentLength: input.size
  });

  return getSignedUrl(client, command, {
    expiresIn: input.expiresIn,
    signableHeaders: new Set([
      "content-type",
      "content-length"
    ])
  });
}

export function createS3Storage(
  client: S3Client,
  bucket: string
): StoragePort {
  return {
    signPut(input) {
      return signS3Put(client, bucket, input);
    },

    async inspect(key) {
      const result = await client.send(
        new HeadObjectCommand({
          Bucket: bucket,
          Key: key
        })
      );

      return {
        size: result.ContentLength ?? -1,
        contentType: result.ContentType ?? "",
        versionId: result.VersionId ?? ""
      };
    },

    async readPrefix(key, versionId) {
      const result = await client.send(
        new GetObjectCommand({
          Bucket: bucket,
          Key: key,
          VersionId: versionId,
          Range: "bytes=0-15"
        })
      );

      if (!result.Body) {
        throw new Error("Missing object body");
      }

      return result.Body.transformToByteArray();
    },

    async publish(key, versionId, deliveryKey) {
      if (
        !key.startsWith("staging/") ||
        !deliveryKey.startsWith("media/") ||
        !versionId ||
        versionId === "null"
      ) {
        throw new Error("Invalid publication request");
      }

      const source = await client.send(
        new HeadObjectCommand({
          Bucket: bucket,
          Key: key,
          VersionId: versionId
        })
      );

      const encodedKey = key
        .split("/")
        .map(segment => encodeURIComponent(segment))
        .join("/");

      const copySource =
        `${bucket}/${encodedKey}?versionId=${encodeURIComponent(versionId)}`;

      await client.send(
        new CopyObjectCommand({
          Bucket: bucket,
          Key: deliveryKey,
          CopySource: copySource,
          MetadataDirective: "REPLACE",
          ContentType: source.ContentType,
          CacheControl: "public, max-age=31536000, immutable"
        })
      );
    }
  };
}
