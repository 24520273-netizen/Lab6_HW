import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

function read(path: string): string {
  const fullPath = resolve(process.cwd(), path);

  expect(
    existsSync(fullPath),
    `Missing file: ${path}`
  ).toBe(true);

  return readFileSync(fullPath, "utf8").replace(/^\uFEFF/, "");
}

describe("Exercise 1 - Architecture Contracts", () => {
  it("uses Express 5 and Mongoose 8", () => {
    const pkg = JSON.parse(read("package.json"));

    expect(pkg.dependencies.express).toMatch(/^5\./);
    expect(pkg.dependencies.mongoose).toMatch(/^8\./);
  });

  it("enables TypeScript strict mode", () => {
    const config = JSON.parse(read("tsconfig.json"));

    expect(config.compilerOptions.strict).toBe(true);
  });

  it("does not depend on legacy GridFS packages", () => {
    const pkg = JSON.parse(read("package.json"));

    const dependencies = {
      ...pkg.dependencies,
      ...pkg.devDependencies
    };

    expect(dependencies).not.toHaveProperty("gridfs-stream");
    expect(dependencies).not.toHaveProperty("multer-gridfs-storage");
  });

  it("uses AWS S3 Presigned PUT architecture", () => {
    const source = read("server/src/storage.ts");

    expect(source).toContain("PutObjectCommand");
    expect(source).toContain("getSignedUrl");
    expect(source).toContain("ContentType");
  });

  it("does not use deprecated Mongoose connection options", () => {
    const source = read("server/src/db.ts");

    expect(source).toContain("mongoose.connect");
    expect(source).not.toContain("useNewUrlParser");
    expect(source).not.toContain("useUnifiedTopology");
  });

  it("keeps storage configuration on the backend", () => {
    const backend = read("server/.env.example");
    const frontend = read("client/.env.example");

    expect(backend).toContain("AWS_REGION=");
    expect(backend).toContain("AWS_ACCESS_KEY_ID=");
    expect(backend).toContain("AWS_SECRET_ACCESS_KEY=");
    expect(backend).toContain("S3_BUCKET=");
    expect(backend).toContain("CDN_BASE_URL=");

    expect(frontend).not.toMatch(
      /AWS_ACCESS_KEY_ID|AWS_SECRET_ACCESS_KEY|PRIVATE_KEY/
    );
  });
});
