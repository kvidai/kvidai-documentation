import { defineConfig, devices } from '@playwright/test';
import { getTestServerConfig } from './tests/test-server-config.mjs';

const { port, baseURL } = getTestServerConfig(process.env);

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: 1,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [['list'], ['./tests/startup-status-reporter.mjs'], ['html', { open: 'never' }]],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    // baseURL: 'http://localhost:3000',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  /* Build the actual static site before serving it; an explicit BASE_URL uses an already managed server. */
  webServer: process.env.BASE_URL ? undefined : {
    command: process.env.KVIDAI_DOCS_PREBUILT === 'true'
      ? `pnpm exec docusaurus serve --host 127.0.0.1 --port ${port} --dir "\${KVIDAI_DOCS_BUILD_DIR:-build}"`
      : `pnpm exec docusaurus build && pnpm exec docusaurus serve --host 127.0.0.1 --port ${port}`,
    url: baseURL,
    timeout: 120_000,
    reuseExistingServer: false,
    stdout: 'pipe',
    stderr: 'pipe',
  },
});
