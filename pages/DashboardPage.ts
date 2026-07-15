import { Locator, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

/**
 * pages/DashboardPage.ts
 *
 * A second example POM, deliberately different in shape from LoginPage —
 * shows how to model a page with repeated/list-like elements (nav items,
 * cards) rather than just a form. Same rules apply: getByRole/getByLabel/
 * getByTestId first, CSS as a last resort.
 */
export class DashboardPage extends BasePage {
  private get welcomeHeading(): Locator {
    return this.page.getByRole("heading", { name: /welcome/i });
  }

  private get userMenuButton(): Locator {
    return this.page.getByRole("button", { name: /account menu/i });
  }

  private get logoutLink(): Locator {
    return this.page.getByRole("menuitem", { name: /log out|sign out/i });
  }

  private get navLink(): (name: string | RegExp) => Locator {
    return (name) => this.page.getByRole("link", { name });
  }

  private get summaryCard(): (testId: string) => Locator {
    return (testId) => this.page.getByTestId(testId);
  }

  async goto(): Promise<void> {
    await super.goto("/dashboard");
  }

  async expectLoaded(): Promise<void> {
    await expect(this.welcomeHeading).toBeVisible();
  }

  async navigateTo(sectionName: string | RegExp): Promise<void> {
    await this.clickWhenReady(this.navLink(sectionName));
    await this.waitForPageLoad();
  }

  async logout(): Promise<void> {
    await this.clickWhenReady(this.userMenuButton);
    await this.clickWhenReady(this.logoutLink);
  }

  /** Reads a numeric value off a summary/metric card, e.g. "Active Orders: 12". */
  async getSummaryCardValue(testId: string): Promise<string> {
    const card = this.summaryCard(testId);
    await this.waitForVisible(card);
    return (await card.textContent())?.trim() ?? "";
  }
}
