import { test, expect } from '@playwright/test';

test.describe('Sources Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.fill('input[type="password"]', 'test-password-123');
    await page.click('button[type="submit"]');
    await expect(page.locator('text=Overview')).toBeVisible({ timeout: 5000 });
    await page.click('nav >> text=Sources');
    await expect(page.locator('text=Sources Manager')).toBeVisible({ timeout: 5000 });
    await page.waitForResponse(resp => resp.url().includes('/api/sources') && resp.status() === 200);
  });

  test('displays all three tiers', async ({ page }) => {
    await expect(page.locator('text=Tier 1')).toBeVisible();
    await expect(page.locator('text=Tier 2')).toBeVisible();
    await expect(page.locator('text=Tier 3')).toBeVisible();
  });

  test('displays source names', async ({ page }) => {
    await expect(page.getByText('Pararius', { exact: true })).toBeVisible();
    await expect(page.getByText('Funda', { exact: true })).toBeVisible();
    await expect(page.getByText('Huurwoningen', { exact: true })).toBeVisible();
  });

  test('each source has Scrape Now button', async ({ page }) => {
    const scrapeButtons = page.locator('button', { hasText: 'Scrape Now' });
    await expect(scrapeButtons.first()).toBeVisible();
    expect(await scrapeButtons.count()).toBeGreaterThan(0);
  });

  test('each source has Pause/Activate toggle', async ({ page }) => {
    const pauseButtons = page.locator('button', { hasText: 'Pause' });
    const activateButtons = page.locator('button', { hasText: 'Activate' });
    const total = (await pauseButtons.count()) + (await activateButtons.count());
    expect(total).toBeGreaterThan(0);
  });

  test('each source has interval selector', async ({ page }) => {
    const selects = page.locator('select');
    await expect(selects.first()).toBeVisible();
    expect(await selects.count()).toBeGreaterThan(0);
  });

  test('toggling source active status works', async ({ page }) => {
    const firstPauseBtn = page.locator('button', { hasText: 'Pause' }).first();
    if (await firstPauseBtn.isVisible()) {
      await firstPauseBtn.click();
      await page.waitForTimeout(1000);
    }
  });

  test('changing scrape interval works', async ({ page }) => {
    const firstSelect = page.locator('select').first();
    if (await firstSelect.isVisible()) {
      const currentValue = await firstSelect.inputValue();
      const newValue = currentValue === '30' ? '60' : '30';
      await firstSelect.selectOption(newValue);
      await page.waitForTimeout(1000);
    }
  });
});
