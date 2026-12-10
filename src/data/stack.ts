import { SITE } from '../site.config';

// ---------------------------------------------------------------------------
// Agent skills
// ---------------------------------------------------------------------------

/** Ids are the skill names, as installed by `pnpm dlx skills add`. */
export const SKILL_IDS = [
  'astro',
  'seo-audit',
  'core-web-vitals',
  'performance',
  'frontend-design',
  'modern-web-guidance',
  'tailwind-design-system',
  'vercel-react-best-practices',
  'typescript-advanced-types',
  'vitest',
  'playwright-best-practices',
  'accessibility',
  'security-audit',
] as const;
export type SkillId = (typeof SKILL_IDS)[number];

export interface Skill {
  /** Card name; the " skill" suffix is dropped on the card face */
  name: string;
  description: string;
  /** GitHub `owner/repo` the skill is installed from */
  source: string;
  /** Who publishes it */
  publisher: string;
  tags: string;
}

const skill = (name: string, source: string, publisher: string, description: string, tags: string): Skill => ({
  name,
  source,
  publisher,
  description,
  tags,
});

export const SKILLS: Record<SkillId, Skill> = {
  astro: skill('Astro skill', 'astrolicious/agent-skills', 'Astrolicious', 'Astro components, content collections, SSR adapters and the CLI.', 'astro ssg content'),
  'seo-audit': skill('SEO audit skill', 'coreyhaines31/marketingskills', 'Corey Haines', 'technical and on-page SEO audits: indexing, canonicals, titles and structured data.', 'seo meta search ranking'),
  'core-web-vitals': skill('Core Web Vitals skill', 'addyosmani/web-quality-skills', 'Addy Osmani', 'finding and fixing LCP, INP and CLS problems with field and lab evidence.', 'seo performance cwv lcp inp cls'),
  performance: skill('Performance skill', 'addyosmani/web-quality-skills', 'Addy Osmani', 'faster loads: images, fonts, scripts, caching and bundle budgets.', 'performance speed web'),
  'frontend-design': skill('Frontend design skill', 'anthropics/skills', 'Anthropic', 'distinctive, production-grade UI with a clear visual direction instead of generic defaults.', 'design ui css'),
  'modern-web-guidance': skill('Modern web skill', 'GoogleChrome/modern-web-guidance', 'Google Chrome', 'current web platform practice: view transitions, container queries, forms, a11y and performance.', 'web css html modern'),
  'tailwind-design-system': skill('Tailwind design system skill', 'wshobson/agents', 'Seth Hobson', 'Tailwind v4 design tokens, component variants and responsive patterns.', 'tailwind css styling design tokens'),
  'vercel-react-best-practices': skill('React best practices skill', 'vercel-labs/agent-skills', 'Vercel', 'React and Next.js performance: data fetching, bundle size and re-renders.', 'react nextjs performance'),
  'typescript-advanced-types': skill('TypeScript types skill', 'wshobson/agents', 'Seth Hobson', 'generics, conditional and mapped types for type-safe APIs.', 'typescript types'),
  vitest: skill('Vitest skill', 'antfu/skills', 'Anthony Fu', 'Vitest config, mocking, coverage, snapshots and fixtures.', 'test testing unit'),
  'playwright-best-practices': skill('Playwright skill', 'currents-dev/playwright-best-practices-skill', 'Currents', 'reliable end-to-end tests: locators, fixtures, flaky-test fixes and CI.', 'test testing e2e browser'),
  accessibility: skill('Accessibility skill', 'addyosmani/web-quality-skills', 'Addy Osmani', 'WCAG 2.2 audits: focus order, contrast, ARIA and screen-reader labels.', 'a11y accessibility wcag'),
  'security-audit': skill('Security audit skill', 'cloudflare/security-audit-skill', 'Cloudflare', 'multi-phase security audits with independently verified, machine-readable findings.', 'security audit vulnerabilities'),
};

/** One-line install with the skills CLI (https://skills.sh) */
export const skillCmd = (id: SkillId): string => `pnpm dlx skills add ${SKILLS[id].source} --skill ${id}`;

/** The skill's page on skills.sh: what it does, its source and its install command */
export const skillDocs = (id: SkillId): string => `https://skills.sh/${SKILLS[id].source.toLowerCase()}/${id}`;

// ---------------------------------------------------------------------------
// Technologies
// ---------------------------------------------------------------------------

export const CATEGORIES = ['Framework', 'Styling', 'State', 'Testing', 'Tooling', 'Skill'] as const;
export type Category = (typeof CATEGORIES)[number];

/** Each category is a suit in the deck. Agent skills are the trumps. */
export type Suit = Lowercase<Category>;
export const suitOf = (category: Category): Suit => category.toLowerCase() as Suit;

/** Suit for a stack item, based on its kind */
const KIND_SUIT: Record<string, Suit> = {
  framework: 'framework',
  integration: 'framework',
  styling: 'styling',
  ui: 'styling',
  animation: 'styling',
  state: 'state',
  data: 'state',
  testing: 'testing',
  tooling: 'tooling',
  validation: 'tooling',
  seo: 'tooling',
};
export const suitOfKind = (kind: string): Suit => KIND_SUIT[kind] ?? 'tooling';

/**
 * Brand logos drawn on the card face, from Simple Icons (resolved in Logo.astro so the
 * icon data never reaches client bundles). Brands Simple Icons doesn't carry show their suit glyph.
 */
export const LOGO_IDS = ['astro', 'nextjs', 'react', 'tailwindcss', 'shadcnui', 'tanstack', 'zod', 'biome', 'vitest', 'pnpm'] as const;
export type LogoId = (typeof LOGO_IDS)[number];

export interface Tech {
  name: string;
  category: Category;
  tags: string;
  skills: readonly SkillId[];
  bestFor: string;
  cmd: string;
  /** Main documentation */
  docs: string;
  logo?: LogoId;
}

const CORE_TECH: readonly Tech[] = [
  { name: 'Astro', category: 'Framework', tags: 'seo ssg content static islands', skills: ['astro', 'seo-audit'], bestFor: 'content sites, blogs, docs and landing pages. Ships zero JS by default, so pages are fast and crawlable.', cmd: 'pnpm create astro@latest', docs: 'https://docs.astro.build', logo: 'astro' },
  { name: 'Next.js', category: 'Framework', tags: 'seo ssr react server', skills: ['vercel-react-best-practices', 'seo-audit'], bestFor: 'apps that need SEO and live data: SSR, static regeneration and Server Components.', cmd: 'pnpm create next-app@latest', docs: 'https://nextjs.org/docs', logo: 'nextjs' },
  { name: 'React + Vite', category: 'Framework', tags: 'spa react client dynamic', skills: ['vercel-react-best-practices'], bestFor: 'highly interactive SPAs and dashboards that don’t need server rendering.', cmd: 'pnpm create vite@latest', docs: 'https://vite.dev/guide/', logo: 'react' },
  { name: 'Tailwind CSS', category: 'Styling', tags: 'css styling design tokens', skills: ['tailwind-design-system'], bestFor: 'fast, consistent styling with design tokens right in your markup.', cmd: 'pnpm add tailwindcss', docs: 'https://tailwindcss.com/docs', logo: 'tailwindcss' },
  { name: 'shadcn/ui', category: 'Styling', tags: 'ui components accessible radix', skills: ['frontend-design', 'accessibility'], bestFor: 'accessible components you copy into the repo and fully own.', cmd: 'pnpm dlx shadcn@latest init', docs: 'https://ui.shadcn.com/docs', logo: 'shadcnui' },
  { name: 'Motion', category: 'Styling', tags: 'animation ui', skills: ['frontend-design'], bestFor: 'declarative animations, layout transitions and gestures in React.', cmd: 'pnpm add motion', docs: 'https://motion.dev/docs' },
  { name: 'Zustand', category: 'State', tags: 'state store global client', skills: ['vercel-react-best-practices'], bestFor: 'small global client state with no providers or boilerplate.', cmd: 'pnpm add zustand', docs: 'https://zustand.docs.pmnd.rs/' },
  { name: 'TanStack Query', category: 'State', tags: 'state data fetching cache server api', skills: ['vercel-react-best-practices'], bestFor: 'server state: caching, refetching and pagination for API data.', cmd: 'pnpm add @tanstack/react-query', docs: 'https://tanstack.com/query/latest/docs/framework/react/overview', logo: 'tanstack' },
  { name: 'Zod', category: 'Tooling', tags: 'validation schema forms types', skills: ['typescript-advanced-types'], bestFor: 'typed schemas for forms, env vars and API responses.', cmd: 'pnpm add zod', docs: 'https://zod.dev', logo: 'zod' },
  { name: 'Biome', category: 'Tooling', tags: 'lint format linter formatter', skills: [], bestFor: 'one fast formatter and linter instead of ESLint + Prettier.', cmd: 'pnpm add -D @biomejs/biome', docs: 'https://biomejs.dev/guides/getting-started/', logo: 'biome' },
  { name: 'pnpm', category: 'Tooling', tags: 'package manager npm install node', skills: [], bestFor: 'fast, disk-efficient installs with a strict node_modules and built-in workspaces.', cmd: 'curl -fsSL https://get.pnpm.io/install.sh | sh -', docs: 'https://pnpm.io/installation', logo: 'pnpm' },
  { name: 'fnm', category: 'Tooling', tags: 'node version manager nvm', skills: [], bestFor: 'switching Node versions per project automatically, from .nvmrc or .node-version.', cmd: 'curl -fsSL https://fnm.vercel.app/install | bash', docs: 'https://github.com/Schniz/fnm' },
  { name: 'Vitest', category: 'Testing', tags: 'test testing unit component', skills: ['vitest'], bestFor: 'unit and component tests. Vite-native, fast, Jest-compatible API.', cmd: 'pnpm add -D vitest', docs: 'https://vitest.dev/guide/', logo: 'vitest' },
  { name: 'Playwright', category: 'Testing', tags: 'test testing e2e browser end-to-end', skills: ['playwright-best-practices'], bestFor: 'end-to-end tests across Chromium, Firefox and WebKit, plus visual diffs.', cmd: 'pnpm create playwright@latest', docs: 'https://playwright.dev/docs/intro' },
];

export const TECH: readonly Tech[] = [
  ...CORE_TECH,
  ...SKILL_IDS.map((id): Tech => ({
    name: SKILLS[id].name,
    category: 'Skill',
    tags: `${SKILLS[id].tags} ${id} ${SKILLS[id].publisher} skill agent`.toLowerCase(),
    skills: [],
    bestFor: SKILLS[id].description,
    cmd: skillCmd(id),
    docs: skillDocs(id),
  })),
];

// ---------------------------------------------------------------------------
// Project stacks
// ---------------------------------------------------------------------------

export interface StackItem {
  name: string;
  kind: string;
  cmd: string;
  /** Main documentation */
  docs: string;
  /** Ticked by default */
  on: boolean;
}

export interface StackSkill {
  id: SkillId;
  on: boolean;
}

export interface Stack {
  id: string;
  name: string;
  tagline: string;
  goal: string;
  tech: readonly StackItem[];
  skills: readonly StackSkill[];
}

/** Docs for stack items that aren't cards in the deck */
const EXTRA_DOCS: Record<string, string> = {
  'React islands': 'https://docs.astro.build/en/guides/integrations-guide/react/',
  '@astrojs/sitemap': 'https://docs.astro.build/en/guides/integrations-guide/sitemap/',
};

const docsFor = (name: string): string => {
  const docs = CORE_TECH.find((t) => t.name === name)?.docs ?? EXTRA_DOCS[name];
  if (!docs) throw new Error(`No docs link for stack item "${name}"`);
  return docs;
};

const item = (name: string, kind: string, cmd: string, on = true): StackItem => ({ name, kind, cmd, docs: docsFor(name), on });

/** Skills for a stack: on by default unless listed in `off` */
const skills = (on: readonly SkillId[], off: readonly SkillId[] = []): StackSkill[] => [
  ...on.map((id) => ({ id, on: true })),
  ...off.map((id) => ({ id, on: false })),
];

export const STACKS: readonly Stack[] = [
  {
    id: 'seo',
    name: 'Frontend SEO Focus',
    tagline: 'Astro, Tailwind, shadcn/ui',
    goal: 'Static-first content site that ranks: meta tags, Open Graph, sitemap, JSON-LD and near-zero JS.',
    tech: [
      item('Astro', 'framework', 'pnpm create astro@latest my-site'),
      item('React islands', 'integration', 'pnpm astro add react'),
      item('Tailwind CSS', 'styling', 'pnpm astro add tailwind'),
      item('shadcn/ui', 'ui', 'pnpm dlx shadcn@latest init'),
      item('@astrojs/sitemap', 'seo', 'pnpm astro add sitemap'),
      item('Vitest', 'testing', 'pnpm add -D vitest', false),
      item('Playwright', 'testing', 'pnpm create playwright@latest', false),
      item('Biome', 'tooling', 'pnpm add -D @biomejs/biome && pnpm biome init'),
    ],
    skills: skills(
      ['astro', 'seo-audit', 'core-web-vitals', 'tailwind-design-system', 'frontend-design'],
      ['modern-web-guidance', 'performance', 'accessibility', 'vitest', 'playwright-best-practices'],
    ),
  },
  {
    id: 'dyn',
    name: 'Frontend Full Dynamic',
    tagline: 'React, Zustand, TanStack Query',
    goal: 'Client-rendered app with rich interactivity, global state and cached API data.',
    tech: [
      item('React + Vite', 'framework', 'pnpm create vite@latest my-app --template react-ts'),
      item('Tailwind CSS', 'styling', 'pnpm add tailwindcss @tailwindcss/vite'),
      item('shadcn/ui', 'ui', 'pnpm dlx shadcn@latest init'),
      item('Zustand', 'state', 'pnpm add zustand'),
      item('TanStack Query', 'data', 'pnpm add @tanstack/react-query'),
      item('Zod', 'validation', 'pnpm add zod'),
      item('Motion', 'animation', 'pnpm add motion', false),
      item('Vitest', 'testing', 'pnpm add -D vitest'),
      item('Playwright', 'testing', 'pnpm create playwright@latest', false),
    ],
    skills: skills(
      ['vercel-react-best-practices', 'tailwind-design-system', 'frontend-design', 'typescript-advanced-types', 'vitest'],
      ['modern-web-guidance', 'accessibility', 'playwright-best-practices', 'security-audit'],
    ),
  },
  {
    id: 'ssr',
    name: 'SEO Dynamic',
    tagline: 'Next.js, Tailwind, shadcn/ui',
    goal: 'Server-rendered React app with live data that still ranks: Metadata API, sitemap.ts, streaming.',
    tech: [
      item('Next.js', 'framework', 'pnpm create next-app@latest my-app --ts --tailwind --app'),
      item('shadcn/ui', 'ui', 'pnpm dlx shadcn@latest init'),
      item('Zustand', 'state', 'pnpm add zustand'),
      item('Zod', 'validation', 'pnpm add zod'),
      item('TanStack Query', 'data', 'pnpm add @tanstack/react-query', false),
      item('Vitest', 'testing', 'pnpm add -D vitest'),
      item('Playwright', 'testing', 'pnpm create playwright@latest'),
    ],
    skills: skills(
      ['vercel-react-best-practices', 'seo-audit', 'core-web-vitals', 'tailwind-design-system', 'vitest', 'playwright-best-practices'],
      ['typescript-advanced-types', 'performance', 'accessibility', 'security-audit'],
    ),
  },
];

// ---------------------------------------------------------------------------
// Study list & terminal setup
// ---------------------------------------------------------------------------

export interface StudyItem {
  topic: string;
  tag: string;
  /** Done by default (before the visitor changes anything) */
  done: boolean;
}

export const STUDY: readonly StudyItem[] = [
  { topic: 'Astro server islands', tag: 'Astro', done: true },
  { topic: 'React Server Components & Suspense', tag: 'React', done: false },
  { topic: 'Core Web Vitals: LCP, INP, CLS', tag: 'SEO', done: true },
  { topic: 'Structured data with JSON-LD', tag: 'SEO', done: false },
  { topic: 'Zustand slices + persist middleware', tag: 'State', done: false },
  { topic: 'Playwright fixtures & visual comparisons', tag: 'Testing', done: false },
  { topic: 'View Transitions API', tag: 'Web', done: false },
  { topic: 'Container queries & :has()', tag: 'CSS', done: false },
];

export interface Tool {
  label: string;
  value: string;
  /** Main documentation, when the tool has one obvious home */
  docs?: string;
}

export const TOOLS: readonly Tool[] = [
  { label: 'Terminal', value: 'Ghostty', docs: 'https://ghostty.org/docs' },
  { label: 'Shell', value: 'zsh + Starship', docs: 'https://starship.rs/guide/' },
  { label: 'Font', value: 'JetBrains Mono Nerd Font' },
  { label: 'Editor', value: SITE.editor },
  { label: 'Node versions', value: 'fnm', docs: 'https://github.com/Schniz/fnm' },
  { label: 'Packages', value: 'pnpm', docs: 'https://pnpm.io/installation' },
  { label: 'Framework', value: 'Astro', docs: 'https://docs.astro.build' },
  { label: 'Git', value: 'lazygit + delta' },
  { label: 'Search', value: 'fzf, ripgrep, zoxide' },
  { label: 'Files', value: 'eza, bat' },
];

export const ZSHRC = `# one-line install
curl -fsSL ${SITE.dotfilesUrl}/install.sh | sh

eval "$(starship init zsh)"
eval "$(zoxide init zsh)"
eval "$(fnm env --use-on-cd)"
alias ls="eza --icons --group-directories-first"
alias cat="bat"
alias lg="lazygit"`;
