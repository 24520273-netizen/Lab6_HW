import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { MAX_FILE_SIZE } from "../src/media.js";
import type {
  AppDependencies,
  UploadTicket,
  StoragePort
} from "../src/media.js";

function setup() {
  const tickets = new Map<string, UploadTicket>();

  const storage = {
    signPut: vi.fn<StoragePort["signPut"]>()
      .mockResolvedValue("https://storage.example.test/upload"),

    inspect: vi.fn<StoragePort["inspect"]>()
      .mockResolvedValue({
        size: 1024,
        contentType: "image/png",
        versionId: "version-1"
      }),

    readPrefix: vi.fn<StoragePort["readPrefix"]>()
      .mockResolvedValue(Uint8Array.from([
        137, 80, 78, 71, 13, 10, 26, 10
      ])),

    publish: vi.fn<StoragePort["publish"]>()
      .mockResolvedValue(undefined)
  };

  const deps = {
    verifyToken: vi.fn<AppDependencies["verifyToken"]>(
      async token => {
        if (token === "valid-token") return "user-1";
        if (token === "other-token") return "user-2";
        throw new Error("Invalid token");
      }
    ),

    storage,

    tickets: {
      create: vi.fn<AppDependencies["tickets"]["create"]>(
        async ticket => {
          tickets.set(ticket.uploadId, ticket);
        }
      ),

      claim: vi.fn<AppDependencies["tickets"]["claim"]>(
        async (id, uid) => {
          const ticket = tickets.get(id);

          if (
            !ticket ||
            ticket.authorUid !== uid ||
            ticket.expiresAt <= Date.now()
          ) {
            return null;
          }

          tickets.delete(id);
          return ticket;
        }
      )
    },

    posts: {
      create: vi.fn<AppDependencies["posts"]["create"]>(
        async input => ({
          _id: "post-1",
          ...input
        })
      ),

      list: vi.fn<AppDependencies["posts"]["list"]>()
        .mockResolvedValue([])
    },

    cdnBaseUrl: "https://cdn.example.test"
  };

  return {
    app: createApp(deps),
    deps
  };
}

const metadata = {
  contentType: "image/png",
  size: 1024
};

async function sign(app: ReturnType<typeof createApp>) {
  return request(app)
    .post("/api/v2/media/sign")
    .set("Authorization", "Bearer valid-token")
    .send(metadata)
    .expect(200);
}

describe("Exercise 1 - Signing API", () => {
  it("rejects unauthenticated requests", async () => {
    const { app, deps } = setup();

    await request(app)
      .post("/api/v2/media/sign")
      .send(metadata)
      .expect(401);

    expect(deps.storage.signPut).not.toHaveBeenCalled();
  });

  it("rejects invalid authentication tokens", async () => {
    const { app } = setup();

    await request(app)
      .post("/api/v2/media/sign")
      .set("Authorization", "Bearer invalid")
      .send(metadata)
      .expect(401);
  });

  it.each([
    "image/jpeg",
    "image/png",
    "image/webp"
  ])("accepts %s", async contentType => {
    const { app, deps } = setup();

    const response = await request(app)
      .post("/api/v2/media/sign")
      .set("Authorization", "Bearer valid-token")
      .send({ contentType, size: 1024 })
      .expect(200);

    expect(response.body.uploadId).toBeTruthy();
    expect(response.body.uploadUrl).toBeTruthy();

    expect(response.body.requiredHeaders).toMatchObject({
      "Content-Type": contentType
    });

    expect(deps.storage.signPut).toHaveBeenCalledWith(
      expect.objectContaining({
        contentType,
        size: 1024,
        expiresIn: 300
      })
    );
  });

  it.each([
    { contentType: "application/pdf", size: 1024 },
    { contentType: "image/svg+xml", size: 1024 },
    { contentType: "image/png", size: MAX_FILE_SIZE + 1 },
    { contentType: "image/png", size: 0 },
    { contentType: "image/png", size: -1 },
    { contentType: "image/png", size: 1.5 },
    { contentType: "image/png" },
    {}
  ])("rejects invalid metadata: %j", async input => {
    const { app, deps } = setup();

    await request(app)
      .post("/api/v2/media/sign")
      .set("Authorization", "Bearer valid-token")
      .send(input)
      .expect(400);

    expect(deps.storage.signPut).not.toHaveBeenCalled();
  });

  it("limits signing lifetime and separates storage keys", async () => {
    const { app, deps } = setup();
    const response = await sign(app);

    expect(response.body.expiresIn).toBe(300);

    const ticket = deps.tickets.create.mock.calls[0][0];

    expect(ticket.authorUid).toBe("user-1");
    expect(ticket.stagingKey).not.toBe(ticket.deliveryKey);

    expect(ticket.expiresAt - Date.now())
      .toBeLessThanOrEqual(300000);

    expect(ticket.expiresAt).toBeGreaterThan(Date.now());
  });

  it("handles rejected async operations centrally", async () => {
    const { app, deps } = setup();

    deps.storage.signPut.mockRejectedValueOnce(
      new Error("Internal storage failure")
    );

    const response = await request(app)
      .post("/api/v2/media/sign")
      .set("Authorization", "Bearer valid-token")
      .send(metadata)
      .expect(500);

    expect(response.body.error).toBeTruthy();
    expect(response.text).not.toContain("Internal storage failure");
  });
});

describe("Exercise 1 - Post Upload Verification", () => {
  it("publishes only a verified version and stores metadata", async () => {
    const { app, deps } = setup();
    const signed = await sign(app);

    await request(app)
      .post("/api/v2/posts")
      .set("Authorization", "Bearer valid-token")
      .send({
        uploadId: signed.body.uploadId,
        mediaUrl: signed.body.mediaUrl,
        caption: "Hello Lab 6"
      })
      .expect(201);

    const ticket = deps.tickets.create.mock.calls[0][0];

    expect(deps.storage.readPrefix).toHaveBeenCalledWith(
      ticket.stagingKey,
      "version-1"
    );

    expect(deps.storage.publish).toHaveBeenCalledWith(
      ticket.stagingKey,
      "version-1",
      ticket.deliveryKey
    );

    expect(deps.posts.create).toHaveBeenCalledWith({
      authorUid: "user-1",
      mediaUrl: signed.body.mediaUrl,
      caption: "Hello Lab 6"
    });
  });

  it("rejects another user finalizing the upload", async () => {
    const { app, deps } = setup();
    const signed = await sign(app);

    await request(app)
      .post("/api/v2/posts")
      .set("Authorization", "Bearer other-token")
      .send({
        uploadId: signed.body.uploadId,
        mediaUrl: signed.body.mediaUrl,
        caption: "Unauthorized"
      })
      .expect(403);

    expect(deps.posts.create).not.toHaveBeenCalled();
  });

  it("rejects arbitrary media URLs", async () => {
    const { app, deps } = setup();
    const signed = await sign(app);

    await request(app)
      .post("/api/v2/posts")
      .set("Authorization", "Bearer valid-token")
      .send({
        uploadId: signed.body.uploadId,
        mediaUrl: "https://untrusted.example.test/file.png",
        caption: "Invalid URL"
      })
      .expect(400);

    expect(deps.posts.create).not.toHaveBeenCalled();
  });

  it("rejects invalid post metadata", async () => {
    const { app, deps } = setup();

    await request(app)
      .post("/api/v2/posts")
      .set("Authorization", "Bearer valid-token")
      .send({
        caption: 123,
        mediaUrl: "invalid"
      })
      .expect(400);

    expect(deps.posts.create).not.toHaveBeenCalled();
  });

  it("rejects forged image magic bytes", async () => {
    const { app, deps } = setup();
    const signed = await sign(app);

    deps.storage.readPrefix.mockResolvedValueOnce(
      new TextEncoder().encode("Fake image")
    );

    await request(app)
      .post("/api/v2/posts")
      .set("Authorization", "Bearer valid-token")
      .send({
        uploadId: signed.body.uploadId,
        mediaUrl: signed.body.mediaUrl,
        caption: "Fake PNG"
      })
      .expect(422);

    expect(deps.storage.publish).not.toHaveBeenCalled();
    expect(deps.posts.create).not.toHaveBeenCalled();
  });

  it("rejects oversized objects before reading binary", async () => {
    const { app, deps } = setup();
    const signed = await sign(app);

    deps.storage.inspect.mockResolvedValueOnce({
      size: MAX_FILE_SIZE + 1,
      contentType: "image/png",
      versionId: "version-1"
    });

    await request(app)
      .post("/api/v2/posts")
      .set("Authorization", "Bearer valid-token")
      .send({
        uploadId: signed.body.uploadId,
        mediaUrl: signed.body.mediaUrl,
        caption: "Oversized file"
      })
      .expect(422);

    expect(deps.storage.readPrefix).not.toHaveBeenCalled();
    expect(deps.posts.create).not.toHaveBeenCalled();
  });

  it("rejects objects without an immutable version ID", async () => {
    const { app, deps } = setup();
    const signed = await sign(app);

    deps.storage.inspect.mockResolvedValueOnce({
      size: 1024,
      contentType: "image/png",
      versionId: "null"
    });

    await request(app)
      .post("/api/v2/posts")
      .set("Authorization", "Bearer valid-token")
      .send({
        uploadId: signed.body.uploadId,
        mediaUrl: signed.body.mediaUrl,
        caption: "Unversioned file"
      })
      .expect(422);

    expect(deps.storage.publish).not.toHaveBeenCalled();
  });

  it("prevents reuse of a consumed upload ticket", async () => {
    const { app, deps } = setup();
    const signed = await sign(app);

    const body = {
      uploadId: signed.body.uploadId,
      mediaUrl: signed.body.mediaUrl,
      caption: "One upload"
    };

    await request(app)
      .post("/api/v2/posts")
      .set("Authorization", "Bearer valid-token")
      .send(body)
      .expect(201);

    await request(app)
      .post("/api/v2/posts")
      .set("Authorization", "Bearer valid-token")
      .send(body)
      .expect(403);

    expect(deps.storage.publish).toHaveBeenCalledTimes(1);
    expect(deps.posts.create).toHaveBeenCalledTimes(1);
  });
});
