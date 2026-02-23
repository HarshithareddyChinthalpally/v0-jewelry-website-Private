import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  globalSetup: require.resolve("./e2e/global-setup"),
  timeout: 45_000,        // generous per-test timeout for slow local backend
  expect: { timeout: 10_000 },
  fullyParallel: false,   // sequential within files
  workers: 1,             // single worker — avoids overloading local backend
  retries: 1,
  reporter: [["list"], ["html", { outputFolder: "playwright-report", open: "never" }]],

  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile",
      use: { ...devices["iPhone 14"] },
    },
  ],

  // Start Next.js dev server pointing to LOCAL backend
  webServer: {
    command:
      "NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1 NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1 npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 60_000,
    cwd: "/Users/abhi/v0-jewelry-website",
  },
});
