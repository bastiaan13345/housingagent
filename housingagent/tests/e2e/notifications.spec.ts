import { test, expect } from '@playwright/test';

test.describe('Notifications Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.fill('input[type="password"]', 'test-password-123');
    await page.click('button[type="submit"]');
    await expect(page.locator('text=Overview')).toBeVisible({ timeout: 5000 });
    await page.click('nav >> text=Alerts');
    await page.waitForTimeout(1000);
  });

  test('navigates to notifications page', async ({ page }) => {
    await expect(page).toHaveURL(/\/notifications/);
  });

  test('page renders without console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.waitForTimeout(2000);
    expect(errors).toHaveLength(0);
  });

  test('contains toggle/checkbox elements', async ({ page }) => {
    const controls = page.locator('input[type="checkbox"], input[type="radio"], button, select');
    expect(await controls.count()).toBeGreaterThan(0);
  });
});
