import { test, expect } from './fixtures';

const TOTAL = 8;
const DEFAULT_LEARNED = 2;

test.describe('study list', () => {
  test('ticking a flashcard updates progress, stamps it and remembers it', async ({ page }) => {
    await page.goto('/study/');
    const progress = page.getByRole('progressbar', { name: /learned/ });
    await expect(page.locator('#study-label')).toHaveText(`${DEFAULT_LEARNED} of ${TOTAL} learned`);
    await expect(progress).toHaveAttribute('value', String(DEFAULT_LEARNED));

    const topic = page.getByRole('checkbox', { name: /View Transitions API/ });
    await page.locator('label.flashcard').filter({ has: topic }).click();
    await expect(topic).toBeChecked();
    await expect(page.locator('#study-label')).toHaveText(`${DEFAULT_LEARNED + 1} of ${TOTAL} learned`);
    await expect(page.locator('#study-bar')).toHaveJSProperty('value', DEFAULT_LEARNED + 1);
    await expect(page.locator('label.flashcard').filter({ has: topic }).getByText('Learned')).toBeVisible();

    await page.reload();
    await expect(page.getByRole('checkbox', { name: /View Transitions API/ })).toBeChecked();
    await expect(page.locator('#study-label')).toHaveText(`${DEFAULT_LEARNED + 1} of ${TOTAL} learned`);
  });

  test('the home page shows saved progress', async ({ page }) => {
    await page.goto('/study/');
    await page.locator('label.flashcard').filter({ has: page.getByRole('checkbox', { name: /Astro server islands/ }) }).click();
    await page.goto('/');
    await expect(page.locator('[data-study-meta]')).toHaveText(`${DEFAULT_LEARNED - 1} of ${TOTAL} learned`);
  });

  test('ignores saved progress that no longer matches the list', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('dotstack:study', JSON.stringify([true, true])));
    await page.goto('/study/');
    await expect(page.locator('#study-label')).toHaveText(`${DEFAULT_LEARNED} of ${TOTAL} learned`);
  });
});
