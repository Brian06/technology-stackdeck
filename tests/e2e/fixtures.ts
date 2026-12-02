import { test as base, expect, type Page } from '@playwright/test';

export const THEMES = ['dark', 'light', 'neon'] as const;
export type Theme = (typeof THEMES)[number];

/**
 * Every test fails if the page logs a console error or throws, so broken
 * client scripts can't pass silently. Two kinds of noise are allowed: the 404
 * page's own 404 response, and fonts whose download a navigation cancelled.
 */
export const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (msg) => {
        if (msg.type() !== 'error') return;
        if (/Failed to load resource.*404/.test(msg.text())) return;
        // Firefox reports fonts whose download was cancelled by a navigation (NS_BINDING_ABORTED).
        if (/downloadable font: download failed.*status=2152398850/.test(msg.text())) return;
        errors.push(msg.text());
      });
      await use(errors);
      expect(errors, 'console errors or uncaught exceptions').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** Start every page in the given theme, as if the visitor picked it earlier. */
export async function useTheme(page: Page, theme: Theme) {
  await page.addInitScript((t) => localStorage.setItem('dotstack:theme', t), theme);
}

export const html = (page: Page) => page.locator('html');
