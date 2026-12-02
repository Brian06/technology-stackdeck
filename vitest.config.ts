/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// getViteConfig runs tests through Astro's Vite pipeline, so .astro components
// can be rendered with the Container API and imports resolve as they do in the site.
export default getViteConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    restoreMocks: true,
    unstubGlobals: true,
    coverage: {
      provider: 'v8',
      // List every source file, so untested ones count as 0% instead of being skipped.
      include: ['src/**/*.{ts,astro}'],
      reporter: ['text', 'html', 'json-summary'],
      reportsDirectory: 'coverage',
      // The run fails if coverage drops below 80%.
      thresholds: {
        lines: 80,
        statements: 80,
        functions: 80,
        branches: 80,
      },
    },
  },
});
