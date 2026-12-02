import { test as base, expect, type Page } from '@playwright/test';

export const THEMES = ['dark', 'light', 'neon'] as const;
export type Theme = (typeof THEMES)[number];

/**
 * Every test fails if the page logs a console error or throws, so broken
 * client scripts can't pass silently. Browser noise from navigating mid-request
 * is allowed (see isNavigationNoise).
 */
/** Browser noise caused by navigating mid-request, not by the site. */
const isNavigationNoise = (text: string, origin: string) =>
  // The 404 page's own 404 response.
  /Failed to load resource.*404/.test(text) ||
  // Firefox: a font download cancelled by a navigation (NS_BINDING_ABORTED).
  /downloadable font: download failed.*status=2152398850/.test(text) ||
  // WebKit on Linux: Astro's hover prefetch (a fetch() in Safari) cancelled by the click's
  // navigation, reported as an "access control" failure. It can arrive as a console error
  // or an unhandled rejection. Only same-origin URLs pass, so real CORS errors still fail.
  (text.includes(origin) && /due to access control checks\.?\s*$/.test(text));

export const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page, baseURL }, use) => {
      const origin = new URL(baseURL!).host;
      const errors: string[] = [];
      const record = (text: string) => {
        if (!isNavigationNoise(text, origin)) errors.push(text);
      };
      page.on('pageerror', (e) => record(e.message));
      page.on('console', (msg) => {
        if (msg.type() === 'error') record(msg.text());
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
