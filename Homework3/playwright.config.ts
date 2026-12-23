import { defineConfig, devices } from "@playwright/test";

const npm = process.platform === "win32"
  ? "npm.cmd"
  : "npm";

export default defineConfig({
  testDir: "./e2e",

  reporter: "list",

  use: {
    trace: "retain-on-failure"
  },

  projects: [
    {
      name: "chromium",
      testIgnore: "**/realtime.spec.ts",

      use: {
        ...devices["Desktop Chrome"],
        baseURL: "http://127.0.0.1:5173"
      }
    },

    {
      name: "chromium-realtime",
      testMatch: "**/realtime.spec.ts",

      use: {
        ...devices["Desktop Chrome"],
        baseURL: "http://127.0.0.1:5175"
      }
    }
  ],

  webServer: [
    {
      command: `${npm} run dev -- --port 5173 --strictPort`,
      url: "http://127.0.0.1:5173",

      env: {
        VITE_PUSHER_KEY: " ",
        VITE_PUSHER_CLUSTER: " ",
        VITE_SENTRY_DSN: " "
      },

      reuseExistingServer: false,
      timeout: 30000
    },

    {
      command: `${npm} run dev -- --port 5175 --strictPort`,
      url: "http://127.0.0.1:5175",

      env: {
        VITE_PUSHER_KEY: "e2e-public-key",
        VITE_PUSHER_CLUSTER: "mt1",
        VITE_SENTRY_DSN: " "
      },

      reuseExistingServer: false,
      timeout: 30000
    }
  ]
});
