import { test, expect } from './fixtures';

const PAGES = [
  { path: '/technologies/', link: 'Technologies', heading: 'Technologies & agent skills' },
  { path: '/stacks/', link: 'Stacks', heading: 'Project stacks' },
  { path: '/setup/', link: 'Setup', heading: 'Terminal & dotfiles' },
  { path: '/study/', link: 'Study list', heading: 'Study list' },
];

test.describe('navigation', () => {
  for (const { path, link, heading } of PAGES) {
    test(`main nav opens ${link} and marks it current`, async ({ page }) => {
      await page.goto('/');
      const nav = page.getByRole('navigation', { name: 'Main' });
      // On phones the nav scrolls sideways; Playwright scrolls the link into view.
      await nav.getByRole('link', { name: link, exact: true }).click();
      await expect(page).toHaveURL(path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
      await expect(nav.getByRole('link', { name: link, exact: true })).toHaveAttribute('aria-current', 'page');
      await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
    });
  }

  test('the logo goes back home', async ({ page }) => {
    await page.goto('/setup/');
    await page.getByRole('link', { name: 'dotstack, home' }).click();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Every tool I build with, in one deck.');
  });

  test('home page section links reach every section', async ({ page }) => {
    await page.goto('/');
    const sections = page.getByRole('region', { name: 'Sections' });
    await sections.getByRole('link', { name: /Project stacks/ }).click();
    await expect(page).toHaveURL('/stacks/');
  });

  test('the skip link moves focus to the main content', async ({ page, browserName, isMobile }) => {
    test.skip(isMobile, 'Keyboard navigation is a desktop concern');
    // Safari only tabs to links when "Press Tab to highlight each item" is on.
    test.skip(browserName === 'webkit', 'WebKit skips links when tabbing by default');
    await page.goto('/technologies/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
  });

  test('unknown URLs show the 404 page with the missing path', async ({ page }) => {
    const res = await page.goto('/does/not/exist/');
    expect(res?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('That card isn’t in the deck.');
    await expect(page.locator('#missing-path')).toHaveText('/does/not/exist/');
    await page.getByRole('link', { name: 'Go to the home page' }).click();
    await expect(page).toHaveURL('/');
  });
});
