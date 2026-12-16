import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:5173",
    trace: "retain-on-failure"
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    }
  ],
  webServer: {
    command: "npm.cmd run dev:client -- --strictPort",
    url: "http://127.0.0.1:5173",
    env: {
      VITE_AUTH_MODE: "mock"
    },
    reuseExistingServer: false,
    timeout: 30000
  }
});
