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
  },
});
