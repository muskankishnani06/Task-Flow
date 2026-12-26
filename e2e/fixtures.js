import { test as base, expect } from '@playwright/test';

export { expect };

// Expected network responses that Chromium logs as console errors while the
// tests deliberately exercise them (bad credentials -> 401, validation -> 400,
// duplicate account -> 409, missing task -> 404).
const EXPECTED_RESOURCE_ERROR =
  /^Failed to load resource: the server responded with a status of (400|401|404|409)\b/;

/**
 * Every spec imports this `test` so each one fails if the page throws an
 * uncaught error or logs an unexpected console error.
 */
export const test = base.extend({
  page: async ({ page }, use, testInfo) => {
    const errors = [];

    page.on('pageerror', (error) => {
      errors.push(`Uncaught page error: ${error.message}`);
    });

    page.on('console', (message) => {
      if (message.type() !== 'error') {
        return;
      }

      const text = message.text();

      if (EXPECTED_RESOURCE_ERROR.test(text)) {
        return;
      }

      errors.push(`console.error: ${text}`);
    });

    await use(page);

    if (errors.length > 0) {
      await testInfo.attach('browser-console-errors.txt', {
        body: errors.join('\n'),
        contentType: 'text/plain',
      });
    }

    expect(errors, 'the page should not log unexpected errors').toEqual([]);
  },
});
