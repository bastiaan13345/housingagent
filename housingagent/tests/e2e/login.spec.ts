import { test, expect } from '@playwright/test';

test.describe('Login Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('shows login form on first visit', async ({ page }) => {
    await expect(page.locator('text=Groningen Housing')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('shows appropriate message based on setup state', async ({ page }) => {
    const subtitleText = page.locator('p.text-sm.text-gray-500');
    await expect(subtitleText).toBeVisible();

    const text = await subtitleText.textContent();
    expect(
      text?.includes('password to get started') || text?.includes('password to continue')
    ).toBeTruthy();
  });

  test('shows error message for wrong password', async ({ page }) => {
    await page.fill('input[type="password"]', 'completely-wrong-password-xyz');
    await page.click('button[type="submit"]');

    await expect(page.locator('p:has-text("Invalid password")')).toBeVisible({ timeout: 5000 });
  });

  test('successful login redirects to dashboard', async ({ page }) => {
    await page.fill('input[type="password"]', 'test-password-123');
    await page.click('button[type="submit"]');

    await expect(page.locator('text=Overview')).toBeVisible({ timeout: 5000 });
  });

  test('stores JWT token in localStorage after login', async ({ page }) => {
    await page.fill('input[type="password"]', 'test-password-123');
    await page.click('button[type="submit"]');
    await expect(page.locator('text=Overview')).toBeVisible({ timeout: 5000 });

    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).toBeTruthy();
    expect(token!.length).toBeGreaterThan(10);
  });
});
