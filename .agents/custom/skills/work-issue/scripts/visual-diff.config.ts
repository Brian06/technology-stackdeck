import { defineConfig, devices } from '@playwright/test';

/**
 * Visual diff harness used by the qa-tester agent (see visual-diff.sh).
 *
 * VQA_ROOT  checkout whose `dist/` is served (the base worktree, then the branch)
 * VQA_OUT   folder for snapshots and results, outside the repo
 * VQA_PORT  preview port (default 4398, so it never clashes with the e2e port 4399)
 *
 * threshold 0: any colour change counts. The default (0.2) ignores subtle token tweaks.
 */
const root = process.env.VQA_ROOT ?? process.cwd();
const out = process.env.VQA_OUT ?? '/tmp/visual-diff';
const port = Number(process.env.VQA_PORT ?? 4398);

export default defineConfig({
  testDir: '.',
  testMatch: /visual-diff\.spec\.ts/,
  outputDir: `${out}/results`,
  snapshotPathTemplate: `${out}/baseline/{projectName}/{arg}{ext}`,
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${port}` },
  expect: { toHaveScreenshot: { maxDiffPixels: 0, threshold: 0, animations: 'disabled', caret: 'hide' } },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `pnpm astro preview --port ${port} --ignore-lock`,
    cwd: root,
    url: `http://localhost:${port}/`,
    reuseExistingServer: false,
  },
});
