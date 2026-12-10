import { test, expect } from './fixtures';

import { SKILL_IDS, TECH } from '../../src/data/stack';

const TOTAL = TECH.length;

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
    await expect(cards(page)).toHaveCount(SKILL_IDS.length);
    await expect(filters(page).getByRole('button', { name: /^Testing/ })).toHaveAttribute('aria-pressed', 'false');
  });

  test('search matches names and tags', async ({ page }) => {
    const search = page.getByRole('searchbox', { name: 'Search technologies and skills' });
    await search.fill('e2e');
    await expect(cards(page)).toHaveCount(2);
    // The Playwright card and the Playwright skill
    await expect(page.getByRole('heading', { name: 'Playwright', exact: true })).toHaveCount(2);
    await expect(page.locator('#tech-status')).toHaveText('2 results');
    await expect(page).toHaveURL(/[?&]q=e2e/);
  });

  test('search and suit filters combine', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Search technologies and skills' }).fill('test');
    await filters(page).getByRole('button', { name: /^Agent skills/ }).click();
    await expect(cards(page)).toHaveCount(2);
    await expect(page.getByRole('heading', { name: 'Vitest', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Playwright', exact: true })).toBeVisible();
  });

  test('every card links its docs and shows how to install it', async ({ page }) => {
    const astro = cards(page).filter({ has: page.getByRole('heading', { name: 'Astro', exact: true }) }).first();
    await expect(astro.getByRole('link', { name: 'Docs: Astro' })).toHaveAttribute('href', 'https://docs.astro.build');
    await expect(astro).toContainText('pnpm create astro@latest');

    await page.getByRole('searchbox', { name: 'Search technologies and skills' }).fill('vercel');
    const skill = cards(page);
    await expect(skill).toHaveCount(1);
    await expect(skill.getByRole('link', { name: 'Docs: React best practices skill' })).toHaveAttribute(
      'href',
      'https://skills.sh/vercel-labs/agent-skills/vercel-react-best-practices',
    );
    await expect(skill).toContainText('pnpm dlx skills add vercel-labs/agent-skills --skill vercel-react-best-practices');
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
