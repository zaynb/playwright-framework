import { Page, Locator, expect } from "@playwright/test";

/**
 * pages/BasePage.ts
 *
 * Every Page Object in every project extends this. It holds ONLY behavior
 * that is truly universal — navigation, waiting, generic assertions. It
 * must never contain project-specific selectors or business logic; the
 * moment it does, it stops being reusable across projects.
 */
export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /** Navigate to a path relative to baseURL and wait for network to settle. */
  async goto(path: string = "/"): Promise<void> {
    await this.page.goto(path);
    await this.waitForPageLoad();
  }

  /** Waits for the page to be fully interactive — not just "loaded". */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState("domcontentloaded");
    await this.page.waitForLoadState("networkidle").catch(() => {
      // networkidle can time out on pages with long-polling / websockets;
      // domcontentloaded above is the real gate, this is best-effort.
    });
  }

  /** Reusable generic wait for an element to be visible before interacting. */
  async waitForVisible(locator: Locator, timeout = 10_000): Promise<void> {
    await locator.waitFor({ state: "visible", timeout });
  }

  /** Type-safe, retry-friendly click wrapper with an explicit wait first. */
  async clickWhenReady(locator: Locator): Promise<void> {
    await this.waitForVisible(locator);
    await locator.click();
  }

  /** Fill a field after ensuring it's visible and enabled. */
  async fillWhenReady(locator: Locator, value: string): Promise<void> {
    await this.waitForVisible(locator);
    await locator.fill(value);
  }

  /** Generic toast/banner/alert assertion many apps share. */
  async expectNotification(text: string | RegExp): Promise<void> {
    const notification = this.page.getByRole("alert").filter({ hasText: text });
    await expect(notification).toBeVisible();
  }

  /** Current page title — useful for smoke-level "did navigation work" checks. */
  async getTitle(): Promise<string> {
    return this.page.title();
  }

  /** Current URL, handy for post-navigation assertions in tests. */
  getURL(): string {
    return this.page.url();
  }

  /** Reload and re-settle — common in flake-management scenarios. */
  async reload(): Promise<void> {
    await this.page.reload();
    await this.waitForPageLoad();
  }
}
