import { defineConfig, devices } from "@playwright/test";
import { getEnvironmentConfig } from "./config/environments";

/**
 * playwright.config.ts
 *
 * "Config-first" means: nothing about WHICH app we're testing lives inside
 * this file. It only reads from config/environments.ts (which itself reads
 * from process.env). To point the whole framework at a new project, you
 * change env vars / environments.ts — never this file.
 */

const env = getEnvironmentConfig();
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./tests",

  // --- Flake management -----------------------------------------------
  // Local runs: fail fast so devs get signal immediately.
  // CI runs: retry twice, since transient network/env flake is common there
  // and burns less time than re-triggering a whole pipeline.
  retries: isCI ? 2 : 0,

  // --- Parallel execution -----------------------------------------------
  // Fully parallel test files. Workers scale down on CI to a fixed number
  // for predictable resource usage; locally, let Playwright use most cores.
  fullyParallel: true,
  workers: isCI ? 4 : undefined,

  // Prevents accidental .only commits from silently skipping suites on CI.
  forbidOnly: isCI,

  reporter: [
    ["html", { open: "never" }],
    ["list"],
    ...(isCI ? [["github"] as const] : []),
  ],

  use: {
    // Dynamic URL — this is the crux of "swap the URL to swap the project."
    baseURL: env.baseURL,

    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",

    actionTimeout: 10_000,
    navigationTimeout: 30_000,
  },

  // --- Multi-environment / multi-browser matrix -------------------------
  // Environment is handled via PROJECT/TEST_ENV env vars (see
  // config/environments.ts). Playwright "projects" below are for BROWSER
  // matrix, not app environment — the two are separate concerns.
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
  ],

  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
});
