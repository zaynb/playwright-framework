/**
 * config/environments.ts
 *
 * Single source of truth for "which project / which environment am I testing?"
 *
 * Why this exists:
 * The whole point of a project-agnostic framework is that switching to a new
 * client/project should never mean touching test code. It should mean
 * touching THIS file (or better, just the .env file) and nothing else.
 *
 * Usage:
 *   TEST_ENV=staging PROJECT=projectA npx playwright test
 *   TEST_ENV=production PROJECT=projectB npx playwright test
 */

export type EnvName = "local" | "staging" | "production";

export interface EnvironmentConfig {
  baseURL: string;
  apiURL?: string;
  credentials: {
    username: string;
    password: string;
  };
}

// Each "project" is a named bundle of environments. Add a new project by
// adding a new top-level key here (or, in a real repo, by adding a new
// {project}.env file — see the loader below).
const projects: Record<string, Record<EnvName, EnvironmentConfig>> = {
  default: {
    local: {
      baseURL: "http://localhost:3000",
      apiURL: "http://localhost:3000/api",
      credentials: {
        username: process.env.LOCAL_USERNAME ?? "test.user@example.com",
        password: process.env.LOCAL_PASSWORD ?? "ChangeMe123!",
      },
    },
    staging: {
      baseURL: process.env.STAGING_BASE_URL ?? "https://staging.example.com",
      apiURL: process.env.STAGING_API_URL ?? "https://staging.example.com/api",
      credentials: {
        username: process.env.STAGING_USERNAME ?? "test.user@example.com",
        password: process.env.STAGING_PASSWORD ?? "ChangeMe123!",
      },
    },
    production: {
      baseURL: process.env.PROD_BASE_URL ?? "https://www.example.com",
      apiURL: process.env.PROD_API_URL ?? "https://www.example.com/api",
      credentials: {
        username: process.env.PROD_USERNAME ?? "",
        password: process.env.PROD_PASSWORD ?? "",
      },
    },
  },
};

/**
 * Resolves the active config from two env vars:
 *   PROJECT  - which project bundle to use (defaults to "default")
 *   TEST_ENV - which environment within that project (defaults to "staging")
 *
 * This is the ONLY function test code / playwright.config.ts should call.
 */
export function getEnvironmentConfig(): EnvironmentConfig {
  const projectKey = process.env.PROJECT ?? "default";
  const envKey = (process.env.TEST_ENV as EnvName) ?? "staging";

  const project = projects[projectKey];
  if (!project) {
    throw new Error(
      `Unknown PROJECT "${projectKey}". Add it to config/environments.ts.`
    );
  }

  const envConfig = project[envKey];
  if (!envConfig) {
    throw new Error(
      `Unknown TEST_ENV "${envKey}" for project "${projectKey}". ` +
        `Valid options: local, staging, production.`
    );
  }

  return envConfig;
}
