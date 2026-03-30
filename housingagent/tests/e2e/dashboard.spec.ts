import { test, expect } from '@playwright/test';

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.fill('input[type="password"]', 'test-password-123');
    await page.click('button[type="submit"]');
    await expect(page.locator('text=Overview')).toBeVisible({ timeout: 5000 });
  });

  test('displays stats cards after login', async ({ page }) => {
    await expect(page.locator('text=Total Listings')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=New Today')).toBeVisible();
    await expect(page.locator('text=Auto-responded')).toBeVisible();
    await expect(page.locator('text=Active Sources')).toBeVisible();
  });

  test('displays Recent Listings section', async ({ page }) => {
    await expect(page.locator('text=Recent Listings')).toBeVisible();
    await expect(page.locator('text=View All')).toBeVisible();
  });

  test('displays Quick Actions section', async ({ page }) => {
    await expect(page.locator('text=Quick Actions')).toBeVisible();
    await expect(page.locator('text=Search Listings')).toBeVisible();
    await expect(page.locator('text=Set Criteria')).toBeVisible();
    await expect(page.locator('text=Generate Letters')).toBeVisible();
  });

  test('View All button navigates to listings page', async ({ page }) => {
    await page.click('text=View All');
    await expect(page).toHaveURL(/\/listings/);
  });

  test('sidebar navigation links are visible', async ({ page }) => {
    await expect(page.locator('nav >> text=Dashboard')).toBeVisible();
    await expect(page.locator('nav >> text=Listings')).toBeVisible();
    await expect(page.locator('nav >> text=Criteria')).toBeVisible();
    await expect(page.locator('nav >> text=Respond')).toBeVisible();
    await expect(page.locator('nav >> text=Sources')).toBeVisible();
    await expect(page.locator('nav >> text=Profile')).toBeVisible();
    await expect(page.locator('nav >> text=Alerts')).toBeVisible();
    await expect(page.locator('nav >> text=History')).toBeVisible();
  });

  test('clicking Sources navigates correctly', async ({ page }) => {
    await page.click('nav >> text=Sources');
    await expect(page).toHaveURL(/\/sources/);
    await expect(page.locator('text=Sources Manager')).toBeVisible();
  });

  test('clicking Profile navigates correctly', async ({ page }) => {
    await page.click('nav >> text=Profile');
    await expect(page).toHaveURL(/\/profile/);
  });

  test('clicking Criteria navigates correctly', async ({ page }) => {
    await page.click('nav >> text=Criteria');
    await expect(page).toHaveURL(/\/criteria/);
  });

  test('clicking History navigates correctly', async ({ page }) => {
    await page.click('nav >> text=History');
    await expect(page).toHaveURL(/\/history/);
  });
});
