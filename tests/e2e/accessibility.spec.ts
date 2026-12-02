import AxeBuilder from '@axe-core/playwright';
import { test, expect, useTheme, THEMES } from './fixtures';

const PAGES = ['/', '/technologies/', '/stacks/', '/setup/', '/study/', '/missing-page/'];

// Runs in the "a11y" project only (see playwright.config.ts).
test.describe('accessibility (axe, WCAG 2.2 AA)', () => {
  for (const theme of THEMES) {
    for (const path of PAGES) {
      test(`${path} in ${theme}`, async ({ page }) => {
        await useTheme(page, theme);
        // Animations would catch the hero fan mid-deal and skew contrast checks.
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(path);
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      });
    }
  }
});
