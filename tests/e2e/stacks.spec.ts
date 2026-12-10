import { test, expect } from './fixtures';
import type { Locator, Page } from '@playwright/test';

const output = (page: Page) => page.locator('#stack-output');

/** A card in the hand is a label around a hidden checkbox; people click the card. */
const card = (page: Page, name: string): { box: Locator; face: Locator } => {
  const panel = page.locator('[data-stack-panel]:visible');
  const box = panel.getByRole('checkbox', { name });
  return { box, face: panel.locator('label.mini').filter({ has: page.getByRole('checkbox', { name }) }) };
};

test.describe('project stacks', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/stacks/');
  });

  test('starts with the first blueprint and its default prompt', async ({ page }) => {
    await expect(page.getByRole('radio', { name: /Frontend SEO Focus/ })).toBeChecked();
    await expect(output(page)).toContainText('Set up a new project: Frontend SEO Focus.');
    await expect(output(page)).toContainText('- Astro (framework)');
    await expect(output(page)).not.toContainText('- Vitest');
  });

  test('turning a card face down leaves it out of the prompt', async ({ page }) => {
    const astro = card(page, 'Astro framework');
    await astro.face.click();
    await expect(astro.box).not.toBeChecked();
    await expect(output(page)).not.toContainText('- Astro (framework)');

    await astro.face.click();
    await expect(astro.box).toBeChecked();
    await expect(output(page)).toContainText('- Astro (framework)');
  });

  test('turning a testing card face up adds the test step', async ({ page }) => {
    await expect(output(page)).toContainText('4. Skip tests for now.');
    await card(page, 'Vitest testing').face.click();
    await expect(output(page)).toContainText('- Vitest (testing)');
    await expect(output(page)).toContainText('4. Add one example test per test tool');
  });

  test('cards toggle from the keyboard', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard input is a desktop concern');
    const biome = card(page, 'Biome tooling');
    await biome.box.focus();
    await page.keyboard.press('Space');
    await expect(biome.box).not.toBeChecked();
    await expect(output(page)).not.toContainText('- Biome');
  });

  test('each blueprint offers only the skills that fit its framework', async ({ page }) => {
    const panel = page.locator('[data-stack-panel]:visible');
    await expect(panel.getByRole('checkbox', { name: /^Astro agent skill/ })).toBeChecked();
    await expect(panel.getByRole('checkbox', { name: /React best practices/ })).toHaveCount(0);

    await page.getByText('Frontend Full Dynamic').click();
    await expect(panel.getByRole('checkbox', { name: /React best practices/ })).toBeChecked();
    await expect(panel.getByRole('checkbox', { name: /^Astro agent skill/ })).toHaveCount(0);
  });

  test('switching blueprints shows that hand and its prompt', async ({ page }) => {
    await page.getByText('Frontend Full Dynamic').click();
    await expect(page.getByRole('radio', { name: /Frontend Full Dynamic/ })).toBeChecked();
    await expect(page.locator('[data-stack-panel="dyn"]')).toBeVisible();
    await expect(page.locator('[data-stack-panel="seo"]')).toBeHidden();
    await expect(output(page)).toContainText('Set up a new project: Frontend Full Dynamic.');
    await expect(output(page)).toContainText('- Zustand (state)');
  });

  test('the manual guide lists install commands and renames the copy button', async ({ page }) => {
    const group = page.getByRole('group', { name: 'Output format' });
    await group.getByRole('button', { name: 'Manual guide' }).click();
    await expect(group.getByRole('button', { name: 'Manual guide' })).toHaveAttribute('aria-pressed', 'true');
    await expect(group.getByRole('button', { name: 'AI prompt' })).toHaveAttribute('aria-pressed', 'false');
    await expect(output(page)).toContainText('# 1. Install agent skills');
    await expect(output(page)).toContainText('pnpm dlx skills add astrolicious/agent-skills --skill astro');
    await expect(output(page)).toContainText('pnpm create astro@latest my-site');
    await expect(output(page)).toContainText('# Astro: https://docs.astro.build');
    await expect(page.getByRole('button', { name: 'Copy guide' })).toBeVisible();
  });

  test('copies the prompt to the clipboard', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'Clipboard permissions can only be granted in Chromium');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.getByRole('button', { name: 'Copy prompt' }).click();
    await expect(page.getByRole('button', { name: 'Copied ✓' })).toBeVisible();
    await expect(page.locator('#copy-status')).toHaveText('Copied to clipboard');
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toBe(await output(page).textContent());
    // The label resets after a moment.
    await expect(page.getByRole('button', { name: 'Copy prompt' })).toBeVisible();
  });

  test('explains what to do when copying fails', async ({ page }) => {
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: () => Promise.reject(new Error('blocked')) },
      });
    });
    await page.getByRole('button', { name: 'Copy prompt' }).click();
    await expect(page.getByRole('button', { name: 'Copy failed' })).toBeVisible();
    await expect(page.locator('#copy-status')).toHaveText('Could not copy. Select the text and copy it manually.');
  });
});
