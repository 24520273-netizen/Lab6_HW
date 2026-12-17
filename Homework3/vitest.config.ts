import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "node",
    include: [
      "client/tests/**/*.test.{ts,tsx}",
      "server/tests/**/*.test.ts",
      "tests/**/*.test.ts"
    ],
    clearMocks: true,
    restoreMocks: true,
    testTimeout: 10000
  }
});
