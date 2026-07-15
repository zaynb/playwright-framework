import { test, expect } from "../fixtures/fixtures";

/**
 * tests/login.spec.ts
 *
 * Notice: no `new LoginPage(page)`, no manual credential wiring. The
 * fixture handed both to us already, based on the active PROJECT/TEST_ENV.
 * This spec file itself contains zero project-specific config, so it works
 * unchanged regardless of which project the framework is pointed at.
 */

test.describe("Login", () => {
  test("logs in successfully with valid credentials", async ({
    page,
    loginPage,
    credentials,
  }) => {
    await loginPage.goto();
    await loginPage.loginAndExpectSuccess(
      credentials.username,
      credentials.password,
      page
    );
  });

  test("shows an error with invalid credentials", async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login("wrong.user@example.com", "not-the-password");
    await loginPage.expectLoginError(/invalid email or password/i);
  });

  test("navigates to forgot password flow", async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.goToForgotPassword();
    await expect(page).toHaveURL(/forgot-password/i);
  });
});
