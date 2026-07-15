import { test, expect } from "../fixtures/fixtures";

/**
 * tests/dashboard.spec.ts
 *
 * Demonstrates a realistic flow spanning two POMs (Login -> Dashboard),
 * both pulled from the fixture with zero manual instantiation.
 */

test.describe("Dashboard", () => {
  test.beforeEach(async ({ loginPage, credentials }) => {
    await loginPage.goto();
    await loginPage.login(credentials.username, credentials.password);
  });

  test("shows the welcome heading after login", async ({ dashboardPage }) => {
    await dashboardPage.expectLoaded();
  });

  test("navigates to the orders section", async ({ page, dashboardPage }) => {
    await dashboardPage.navigateTo(/orders/i);
    await expect(page).toHaveURL(/orders/i);
  });

  test("logs out successfully", async ({ page, dashboardPage }) => {
    await dashboardPage.logout();
    await expect(page).toHaveURL(/login/i);
  });
});
