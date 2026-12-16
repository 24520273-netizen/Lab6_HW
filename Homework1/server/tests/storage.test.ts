import { describe, it, expect } from "vitest";
import { S3Client } from "@aws-sdk/client-s3";
import { signS3Put } from "../src/storage.js";

async function generateUrl() {
  const client = new S3Client({
    region: "us-east-1",
    credentials: {
      accessKeyId: "TEST_ACCESS_KEY",
      secretAccessKey: "TEST_SECRET_KEY"
    },
    requestChecksumCalculation: "WHEN_REQUIRED"
  });

  try {
    return new URL(await signS3Put(
      client,
      "lab6-test-bucket",
      {
        key: "staging/test-image.png",
        contentType: "image/png",
        size: 1024,
        expiresIn: 300
      }
    ));
  } finally {
    client.destroy();
  }
}

describe("Exercise 1 - AWS SDK Signing", () => {
  it("generates a signed URL expiring in 300 seconds", async () => {
    const url = await generateUrl();

    expect(url.searchParams.get("X-Amz-Expires"))
      .toBe("300");

    expect(url.searchParams.get("X-Amz-Signature"))
      .toBeTruthy();
  });

  it("cryptographically binds content type and length", async () => {
    const url = await generateUrl();

    const headers = url.searchParams
      .get("X-Amz-SignedHeaders")
      ?.split(";");

    expect(headers).toContain("content-type");
    expect(headers).toContain("content-length");
  });
});
