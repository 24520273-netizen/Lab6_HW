import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: [
      "server/tests/**/*.test.ts",
      "agent/tests/**/*.test.ts",
      "qa/tests/**/*.test.ts"
    ],
    clearMocks: true,
    restoreMocks: true,
    testTimeout: 15000,
    hookTimeout: 30000
  }
});
