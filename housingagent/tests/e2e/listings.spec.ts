import { test, expect } from '@playwright/test';

test.describe('Listings Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.fill('input[type="password"]', 'test-password-123');
    await page.click('button[type="submit"]');
    await expect(page.locator('text=Overview')).toBeVisible({ timeout: 5000 });
    await page.click('nav >> text=Listings');
    await page.waitForTimeout(1000);
  });

  test('navigates to listings page', async ({ page }) => {
    await expect(page).toHaveURL(/\/listings/);
  });

  test('page renders without errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.waitForTimeout(2000);
    expect(errors).toHaveLength(0);
  });

  test('shows filter controls', async ({ page }) => {
    const filterElements = page.locator('select, input[type="number"], input[type="text"]');
    expect(await filterElements.count()).toBeGreaterThan(0);
  });
});
