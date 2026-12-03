import { test, expect } from './fixtures';

const TOTAL = 16;

test.describe('technologies', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/technologies/');
  });

  const cards = (page: import('@playwright/test').Page) => page.locator('[data-tech]:visible');
  const filters = (page: import('@playwright/test').Page) => page.getByRole('group', { name: 'Filter by suit' });

  test('shows every card to start with', async ({ page }) => {
    await expect(cards(page)).toHaveCount(TOTAL);
    await expect(filters(page).getByRole('button', { name: /^All/ })).toHaveAttribute('aria-pressed', 'true');
  });

  test('filters by suit and announces the result count', async ({ page }) => {
    await filters(page).getByRole('button', { name: /^Testing/ }).click();
    await expect(cards(page)).toHaveCount(2);
    await expect(page.getByRole('heading', { name: 'Vitest' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Playwright' })).toBeVisible();
    await expect(page.locator('#tech-status')).toHaveText('2 results');
    await expect(page).toHaveURL(/[?&]cat=Testing/);

    await filters(page).getByRole('button', { name: /^Agent skills/ }).click();
    await expect(cards(page)).toHaveCount(4);
    await expect(filters(page).getByRole('button', { name: /^Testing/ })).toHaveAttribute('aria-pressed', 'false');
  });

  test('search matches names and tags', async ({ page }) => {
    const search = page.getByRole('searchbox', { name: 'Search technologies and skills' });
    await search.fill('e2e');
    await expect(cards(page)).toHaveCount(2);
    await expect(page.getByRole('heading', { name: 'Playwright' })).toBeVisible();
    await expect(page.locator('#tech-status')).toHaveText('2 results');
    await expect(page).toHaveURL(/[?&]q=e2e/);
  });

  test('search and suit filters combine', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Search technologies and skills' }).fill('test');
    await filters(page).getByRole('button', { name: /^Agent skills/ }).click();
    await expect(cards(page)).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'Testing', exact: true })).toBeVisible();
  });

  test('shows a way forward when nothing matches', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Search technologies and skills' }).fill('cobol');
    await expect(cards(page)).toHaveCount(0);
    const empty = page.locator('#tech-empty');
    await expect(empty).toBeVisible();
    await expect(empty).toContainText('No cards match “cobol”');
    await expect(page.locator('#tech-status')).toHaveText('0 results');

    await page.getByRole('searchbox', { name: 'Search technologies and skills' }).fill('');
    await expect(empty).toBeHidden();
    await expect(cards(page)).toHaveCount(TOTAL);
  });

  test('restores filters from a shared URL', async ({ page }) => {
    await page.goto('/technologies/?cat=State&q=query');
    await expect(page.getByRole('searchbox', { name: 'Search technologies and skills' })).toHaveValue('query');
    await expect(filters(page).getByRole('button', { name: /^State/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(cards(page)).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'TanStack Query' })).toBeVisible();
  });
});
