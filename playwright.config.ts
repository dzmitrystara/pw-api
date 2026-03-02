import { defineConfig, devices } from '@playwright/test';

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
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    trace: 'retain-on-failure'
  },

  projects: [
    {
      name: 'api-testing',
      testDir: './tests/api-tests',
      dependencies: ['smoke-tests'],
    },
    {
      name: 'smoke-tests',
      // testMatch: 'smoke*'
    },
    {
      name: 'ui-testing',
      testDir: './tests/ui-tests',
      use: {
        defaultBrowserType: 'chromium',
      }
    }
  ],
});
