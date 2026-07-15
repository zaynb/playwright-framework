import { test as base } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { DashboardPage } from "../pages/DashboardPage";
import { getEnvironmentConfig } from "../config/environments";

/**
 * fixtures/fixtures.ts
 *
 * Extends Playwright's base `test` so every spec file gets page objects
 * (and shared test data) already instantiated — no `new LoginPage(page)`
 * boilerplate scattered across test files.
 *
 * To add a new Page Object to the framework:
 *   1. Create pages/SomethingPage.ts extending BasePage.
 *   2. Add a matching key to the Fixtures type below.
 *   3. Add the corresponding `async ({ page }, use) => ...` block.
 * That's it — every test importing `test` from this file now has it.
 */

type Fixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  credentials: { username: string; password: string };
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  dashboardPage: async ({ page }, use) => {
    const dashboardPage = new DashboardPage(page);
    await use(dashboardPage);
  },

  // Example of a non-page fixture: environment-aware test data, so specs
  // never hardcode credentials and stay valid across projects/environments.
  credentials: async ({}, use) => {
    const env = getEnvironmentConfig();
    await use(env.credentials);
  },
});

export { expect } from "@playwright/test";
