# Playwright Automation Framework

A project-agnostic, TypeScript-based Playwright framework. To point it at a
new project, you change **config and Page Objects only** — the config
loader, `BasePage`, fixtures, and `playwright.config.ts` never need to
change.

## Folder structure

```
playwright-framework/
├── config/environments.ts   # Base URLs + credentials per project/environment
├── pages/BasePage.ts        # Shared actions every project needs
├── pages/LoginPage.ts       # Example POM (form-style page)
├── pages/DashboardPage.ts   # Example POM (nav/cards-style page)
├── fixtures/fixtures.ts     # Auto-injects page objects into tests
├── tests/                   # Spec files
├── utils/testData.ts        # Generic helpers (random data, retry wrapper)
├── playwright.config.ts
├── .env.example
├── package.json
└── tsconfig.json
```

## 1. Install dependencies

Requires Node.js 18+.

```bash
npm install
npx playwright install --with-deps
```

`playwright install --with-deps` downloads the Chromium/Firefox/WebKit
binaries the config's browser matrix needs, plus their OS-level
dependencies.

## 2. Configure your environment

Copy the example env file and fill in your project's values:

```bash
cp .env.example .env
```

```env
PROJECT=default
TEST_ENV=staging

STAGING_BASE_URL=https://staging.example.com
STAGING_USERNAME=test.user@example.com
STAGING_PASSWORD=ChangeMe123!
```

- `PROJECT` selects which bundle of environments to use in
  `config/environments.ts` (add a new key there for a new client/project).
- `TEST_ENV` selects `local`, `staging`, or `production` within that
  project.

Playwright automatically loads `.env` if you're using `dotenv` — add this
one line at the top of `playwright.config.ts` if you haven't already:

```ts
import "dotenv/config";
```

(Install it with `npm install -D dotenv` if it's not already a dependency.)

## 3. Run the tests

```bash
npm test                    # run everything, all browsers, current env
npm run test:headed         # same, with a visible browser
npm run test:staging        # force TEST_ENV=staging
npm run test:production     # force TEST_ENV=production
npm run test:chromium       # Chromium only, faster local iteration
npm run test:debug          # Playwright Inspector, step through a test
npm run report              # open the last HTML report
```

Run a single file or test by name:

```bash
npx playwright test tests/login.spec.ts
npx playwright test -g "logs in successfully"
```

## 4. Add a new test file

1. **If the page doesn't have a Page Object yet**, create one in `pages/`,
   extending `BasePage`:

   ```ts
   // pages/SettingsPage.ts
   import { Locator } from "@playwright/test";
   import { BasePage } from "./BasePage";

   export class SettingsPage extends BasePage {
     private get saveButton(): Locator {
       return this.page.getByRole("button", { name: /save/i });
     }

     async goto(): Promise<void> {
       await super.goto("/settings");
     }

     async save(): Promise<void> {
       await this.clickWhenReady(this.saveButton);
     }
   }
   ```

   Prefer locators in this order: `getByRole` → `getByLabel` →
   `getByTestId` → CSS (last resort only).

2. **Register it in `fixtures/fixtures.ts`** so tests get it for free:

   ```ts
   import { SettingsPage } from "../pages/SettingsPage";

   type Fixtures = {
     // ...existing entries
     settingsPage: SettingsPage;
   };

   export const test = base.extend<Fixtures>({
     // ...existing fixtures
     settingsPage: async ({ page }, use) => {
       await use(new SettingsPage(page));
     },
   });
   ```

3. **Write the spec** in `tests/`, importing `test`/`expect` from the
   fixtures file (not from `@playwright/test` directly):

   ```ts
   // tests/settings.spec.ts
   import { test, expect } from "../fixtures/fixtures";

   test("saves settings successfully", async ({ settingsPage }) => {
     await settingsPage.goto();
     await settingsPage.save();
     await expect(settingsPage.page.getByRole("alert")).toBeVisible();
   });
   ```

## 5. Onboarding a brand-new project

1. Add a new key under `projects` in `config/environments.ts` with that
   project's `local`/`staging`/`production` URLs and credentials (or wire
   in a project-specific `.env`).
2. Set `PROJECT=<newProjectKey>` in `.env`.
3. Write fresh Page Objects in `pages/` for that project's screens.
4. Leave `BasePage.ts`, `fixtures.ts`, and `playwright.config.ts` alone.

If step 4 doesn't hold — i.e., you find yourself editing the shared
core for a single project's quirk — that logic almost always belongs in
that project's own Page Object instead.

## CI

Retries and worker count are already CI-aware in `playwright.config.ts`
(`process.env.CI`). A minimal GitHub Actions step:

```yaml
- name: Run Playwright tests
  run: npx playwright test
  env:
    CI: true
    PROJECT: default
    TEST_ENV: staging
    STAGING_USERNAME: ${{ secrets.STAGING_USERNAME }}
    STAGING_PASSWORD: ${{ secrets.STAGING_PASSWORD }}
```

## Troubleshooting

- **"Unknown PROJECT" / "Unknown TEST_ENV" error** — check `.env` matches a
  key defined in `config/environments.ts`.
- **Tests time out on `networkidle`** — some apps (websockets, polling)
  never go fully idle; `BasePage.waitForPageLoad()` already treats this as
  best-effort and won't fail the test because of it.
- **Flaky test on CI only** — check the HTML report's trace viewer
  (`npm run report`) first; `trace: "on-first-retry"` captures a full trace
  automatically once a test retries.
