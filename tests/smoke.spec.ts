import { test, expect } from '@playwright/test';

/**
 * Smoke tests for the home page.
 *
 * Intentionally kept identical across all NNY frontend projects so any
 * site's home page is verified the same way: it loads, it renders real
 * content, and it throws no console errors. Sites differ in structure
 * (some have no <nav> at all), so assertions stick to what every page
 * must have: a 200 response, a <title>, a visible <h1>, and body text.
 */
test.describe('smoke — home page', () => {
  let consoleErrors: string[] = [];

  test.beforeEach(({ page }) => {
    consoleErrors = [];
    page.on('console', (msg) => {
      // Network-level failures (e.g. a 404 for a font or image) also
      // surface here; those are out of scope for a smoke test.
      if (msg.type() === 'error' && !msg.text().includes('Failed to load resource')) {
        consoleErrors.push(msg.text());
      }
    });
  });

  test('loads with HTTP 200', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
  });

  test('has a non-empty <title>', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/.+/);
  });

  test('renders a primary heading', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1').first()).toBeVisible();
  });

  test('is not a blank page', async ({ page }) => {
    await page.goto('/');
    const text = (await page.locator('body').innerText()).trim();
    expect(text.length).toBeGreaterThan(10);
  });

  test('throws no console errors on load', async ({ page }) => {
    await page.goto('/');
    expect(consoleErrors).toEqual([]);
  });
});
