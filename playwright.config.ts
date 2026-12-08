import { defineConfig, devices } from '@playwright/test';

// E2E_PORT lets parallel runs (e.g. the review agents) use separate preview servers.
const PORT = Number(process.env.E2E_PORT ?? 4399);
const isCI = !!process.env.CI;

/**
 * End-to-end tests run against the production build (`astro build` + `astro preview`),
 * so they exercise the same static HTML and bundled scripts that get deployed.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    // Behaviour runs in every engine, plus a phone-sized viewport.
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: /accessibility/ },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: /accessibility/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: /accessibility/ },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testIgnore: /accessibility/ },
    // The axe scan checks markup and colour, which are the same in every engine, so it runs once.
    { name: 'a11y', use: { ...devices['Desktop Chrome'] }, testMatch: /accessibility/ },
  ],
  webServer: {
    // CI builds in an earlier step and sets SKIP_BUILD, so only the preview server starts here.
    command: process.env.SKIP_BUILD
      ? `pnpm astro preview --port ${PORT} --ignore-lock`
      : `pnpm astro build && pnpm astro preview --port ${PORT} --ignore-lock`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: !isCI,
    timeout: 120_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
});
