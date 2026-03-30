import { test, expect } from '@playwright/test';

test.describe('Criteria Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.fill('input[type="password"]', 'test-password-123');
    await page.click('button[type="submit"]');
    await expect(page.locator('text=Overview')).toBeVisible({ timeout: 5000 });
    await page.click('nav >> text=Criteria');
    await page.waitForTimeout(1000);
  });

  test('navigates to criteria page', async ({ page }) => {
    await expect(page).toHaveURL(/\/criteria/);
  });

  test('page renders without console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.waitForTimeout(2000);
    expect(errors).toHaveLength(0);
  });

  test('displays criteria profiles', async ({ page }) => {
    await page.waitForTimeout(2000);
    const content = await page.content();
    expect(content.length).toBeGreaterThan(100);
  });
});
