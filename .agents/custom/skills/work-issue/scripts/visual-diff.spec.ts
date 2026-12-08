import { readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { expect, test } from '@playwright/test';

/** Every page in the build, found from dist/, plus a missing URL for the 404 page. */
function pages(dir: string): string[] {
  const found: string[] = [];
  const walk = (d: string) => {
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      const full = join(d, entry.name);
      if (entry.isDirectory() && !entry.name.startsWith('_')) walk(full);
      else if (entry.name === 'index.html') found.push(`/${relative(dir, d).split(sep).join('/')}/`.replace('//', '/'));
    }
  };
  walk(dir);
  return [...found.sort(), '/visual-diff-missing-page/'];
}

const THEMES = ['dark', 'light', 'neon'] as const;
const PAGES = pages(join(process.env.VQA_ROOT ?? process.cwd(), 'dist'));

for (const theme of THEMES) {
  for (const path of PAGES) {
    test(`${theme} ${path}`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('dotstack:theme', t), theme);
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      await expect(page).toHaveScreenshot(`${theme}${path.replaceAll('/', '_')}.png`, { fullPage: true });
    });
  }
}
