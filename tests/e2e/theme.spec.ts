import { test, expect, html, useTheme, THEMES } from './fixtures';

const THEME_COLOR = { dark: '#1d1f22', light: '#dfe5dc', neon: '#0b0420' } as const;

test.describe('theme switcher', () => {
  test('follows the OS setting on a first visit', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expect(html(page)).toHaveAttribute('data-theme', 'light');

    await page.emulateMedia({ colorScheme: 'dark' });
    await page.reload();
    await expect(html(page)).toHaveAttribute('data-theme', 'dark');
  });

  for (const theme of THEMES) {
    test(`choosing ${theme} applies it and marks the button pressed`, async ({ page }) => {
      await page.goto('/');
      const group = page.getByRole('group', { name: 'Theme' });
      await group.getByRole('button', { name: theme, exact: false }).click();

      await expect(html(page)).toHaveAttribute('data-theme', theme);
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', THEME_COLOR[theme]);
      for (const other of THEMES) {
        await expect(group.getByRole('button', { name: other, exact: false })).toHaveAttribute(
          'aria-pressed',
          String(other === theme),
        );
      }
    });
  }

  test('the choice survives navigation and reloads', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('group', { name: 'Theme' }).getByRole('button', { name: 'Neon' }).click();

    await page.goto('/stacks/');
    await expect(html(page)).toHaveAttribute('data-theme', 'neon');
    await page.reload();
    await expect(html(page)).toHaveAttribute('data-theme', 'neon');
    await expect(page.getByRole('button', { name: 'Neon' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('a saved theme is applied before the page renders (no flash)', async ({ page }) => {
    await useTheme(page, 'neon');
    // Record data-theme as soon as the <body> exists, before any module script runs.
    await page.addInitScript(() => {
      new MutationObserver((_, obs) => {
        if (document.body) {
          (window as unknown as { firstTheme?: string }).firstTheme = document.documentElement.dataset.theme;
          obs.disconnect();
        }
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto('/');
    expect(await page.evaluate(() => (window as unknown as { firstTheme?: string }).firstTheme)).toBe('neon');
  });

  test('neon switches the display face to Tilt Neon', async ({ page }) => {
    await useTheme(page, 'neon');
    await page.goto('/');
    const family = await page.getByRole('heading', { level: 1 }).evaluate((el) => getComputedStyle(el).fontFamily);
    expect(family).toMatch(/Tilt Neon/);
  });
});
