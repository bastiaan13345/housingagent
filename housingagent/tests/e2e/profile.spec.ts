import { test, expect } from '@playwright/test';

test.describe('Profile Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.fill('input[type="password"]', 'test-password-123');
    await page.click('button[type="submit"]');
    await expect(page.locator('text=Overview')).toBeVisible({ timeout: 5000 });
    await page.click('nav >> text=Profile');
    await page.waitForTimeout(1000);
  });

  test('navigates to profile page', async ({ page }) => {
    await expect(page).toHaveURL(/\/profile/);
  });

  test('page renders without console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.waitForTimeout(2000);
    expect(errors).toHaveLength(0);
  });

  test('contains form elements', async ({ page }) => {
    const inputs = page.locator('input, select, textarea');
    expect(await inputs.count()).toBeGreaterThan(0);
  });
});
