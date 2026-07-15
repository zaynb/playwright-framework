/**
 * utils/testData.ts
 *
 * Home for generic, project-agnostic helpers: random data generation,
 * date formatting, retry helpers, API setup/teardown wrappers, etc.
 * Nothing here should know about a specific project's domain model.
 */

export function randomEmail(prefix = "qa"): string {
  const suffix = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  return `${prefix}+${suffix}@example.com`;
}

export function randomString(length = 8): string {
  return Math.random().toString(36).slice(2, 2 + length);
}

/** Simple retry wrapper for flaky async setup steps (e.g. API calls in beforeEach). */
export async function retry<T>(
  fn: () => Promise<T>,
  attempts = 3,
  delayMs = 500
): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < attempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  throw lastError;
}
