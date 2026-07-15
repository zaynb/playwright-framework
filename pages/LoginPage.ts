import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

/**
 * pages/LoginPage.ts
 *
 * This is the ONLY layer that should change meaningfully between projects.
 * When you plug this framework into a new project, you rewrite files like
 * this one (project-specific POMs) — BasePage and the config layer stay
 * untouched.
 *
 * Locator strategy, in priority order:
 *   1. getByRole    - mirrors how users/assistive tech perceive the page
 *   2. getByLabel   - great for form fields
 *   3. getByTestId  - stable escape hatch when semantics aren't enough
 *   4. CSS selector - last resort only, and isolated here if ever needed
 */
export class LoginPage extends BasePage {
  // Locators are declared as getters so they're always evaluated against
  // the CURRENT page state rather than captured once and going stale.
  private get emailInput(): Locator {
    return this.page.getByLabel(/email/i);
  }

  private get passwordInput(): Locator {
    return this.page.getByLabel(/password/i);
  }

  private get submitButton(): Locator {
    return this.page.getByRole("button", { name: /log in|sign in/i });
  }

  private get errorMessage(): Locator {
    return this.page.getByTestId("login-error");
  }

  private get forgotPasswordLink(): Locator {
    return this.page.getByRole("link", { name: /forgot password/i });
  }

  async goto(): Promise<void> {
    await super.goto("/login");
  }

  async login(email: string, password: string): Promise<void> {
    await this.fillWhenReady(this.emailInput, email);
    await this.fillWhenReady(this.passwordInput, password);
    await this.clickWhenReady(this.submitButton);
  }

  async expectLoginError(message: string | RegExp): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toHaveText(message);
  }

  async goToForgotPassword(): Promise<void> {
    await this.clickWhenReady(this.forgotPasswordLink);
  }

  /** Composite action: login and assert we've landed on an authenticated page. */
  async loginAndExpectSuccess(email: string, password: string, page: Page): Promise<void> {
    await this.login(email, password);
    await expect(page).toHaveURL(/dashboard|home/i);
  }
}
