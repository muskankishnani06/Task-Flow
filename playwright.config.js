import { defineConfig } from '@playwright/test';

const API_PORT = Number(process.env.E2E_API_PORT || 5060);
const CLIENT_PORT = Number(process.env.E2E_CLIENT_PORT || 5174);
const API_URL = `http://localhost:${API_PORT}`;
const CLIENT_URL = `http://localhost:${CLIENT_PORT}`;

// Uses the installed Google Chrome by default so no browser download is
// needed. Set E2E_BROWSER_CHANNEL=bundled (after `npx playwright install
// chromium`) to use Playwright's bundled Chromium instead.
const browserChannel = process.env.E2E_BROWSER_CHANNEL || 'chrome';
const channelConfig =
  browserChannel === 'bundled' ? {} : { channel: browserChannel };

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.js',
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ],
  outputDir: 'test-results',
  use: {
    baseURL: CLIENT_URL,
    ...channelConfig,
    headless: true,
    viewport: { width: 1366, height: 900 },
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: 'node e2e/start-server.js',
      url: `${API_URL}/api/health`,
      reuseExistingServer: false,
      timeout: 120_000,
      stdout: 'pipe',
      stderr: 'pipe',
    },
    {
      command: `npm --prefix client run dev -- --port ${CLIENT_PORT} --strictPort`,
      url: CLIENT_URL,
      env: {
        VITE_API_PROXY_TARGET: API_URL,
      },
      reuseExistingServer: false,
      timeout: 120_000,
      stdout: 'pipe',
      stderr: 'pipe',
    },
  ],
});
