import { test, expect } from '@playwright/test';
import { goTo } from './helpers/places';

test.describe('Learn flow — curriculum navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');

    // Navigate to Learn view
    await goTo(page, 'learn');
    await expect(page.locator('#learn-panel')).toBeVisible();
  });

  test('Learn view shows heading and level cards', async ({ page }) => {
    // Main heading
    await expect(page.getByRole('heading', { level: 1, name: 'Theory library' })).toBeVisible();

    // At least one level card button should be visible (there are 9 levels)
    // Level cards render as buttons with the level title text
    const levelButtons = page.locator('#learn-panel button').filter({ hasText: /Foundations|Expanding|Harmony|Diatonic|Chromaticism|Chromatic|Jazz|Analysis|Ear Training/i });
    await expect(levelButtons.first()).toBeVisible({ timeout: 10_000 });

    // Should have multiple level cards
    const count = await levelButtons.count();
    expect(count).toBeGreaterThanOrEqual(8);
  });

  test('can click into Level 1', async ({ page }) => {
    // Wait for level cards to appear, then click the first one (Level 1)
    const level1 = page.locator('#learn-panel button').filter({ hasText: 'Foundations of Music Literacy' });
    await expect(level1).toBeVisible({ timeout: 10_000 });
    await level1.click();

    // Should now see unit cards within Level 1 detail view
    // Level detail shows unit cards with unit titles
    // Look for "Unit" text that appears in the breadcrumb or unit cards
    await expect(page.getByText(/unit/i).first()).toBeVisible({ timeout: 10_000 });
  });

  test('fresh user gets a Continue entry point into the first module', async ({ page }) => {
    // A fresh user always has a nextUp target (the first module), so the
    // Continue card — not the welcome banner — is the entry point.
    const continueCard = page.getByRole('button', { name: /The Staff and Clefs/ });
    await expect(continueCard).toBeVisible({ timeout: 10_000 });
    await continueCard.click();
    await expect(page.getByRole('heading', { name: 'The Staff and Clefs' })).toBeVisible({
      timeout: 10_000,
    });
  });
});
