import { SITE } from '../site.config';

// ---------------------------------------------------------------------------
// Agent skills
// ---------------------------------------------------------------------------

export const SKILL_IDS = ['seo', 'web', 'test', 'a11y'] as const;
export type SkillId = (typeof SKILL_IDS)[number];

export interface Skill {
  name: string;
  description: string;
  cmd: string;
  tags: string;
}

export const SKILLS: Record<SkillId, Skill> = {
  seo: {
    name: 'SEO skill',
    description: 'meta tags, Open Graph, sitemap, JSON-LD and Core Web Vitals checks on every page.',
    cmd: `git clone ${SITE.skillRepos.seo} ~/.claude/skills/seo`,
    tags: 'seo meta search',
  },
  web: {
    name: 'Modern web skill',
    description: 'view transitions, container queries, semantic HTML and a11y-first components.',
    cmd: `git clone ${SITE.skillRepos.web} ~/.claude/skills/modern-web`,
    tags: 'web css html modern',
  },
  test: {
    name: 'Testing skill',
    description: 'Vitest + Playwright conventions: what to unit test vs cover end-to-end.',
    cmd: `git clone ${SITE.skillRepos.test} ~/.claude/skills/testing`,
    tags: 'test testing e2e unit',
  },
  a11y: {
    name: 'Accessibility skill',
    description: 'WCAG 2.2 checks: focus order, contrast and screen-reader labels.',
    cmd: `git clone ${SITE.skillRepos.a11y} ~/.claude/skills/a11y`,
    tags: 'a11y accessibility wcag',
  },
};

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

export interface Tech {
  name: string;
  category: Category;
  tags: string;
  skills: readonly SkillId[];
  bestFor: string;
  cmd: string;
}

const CORE_TECH: readonly Tech[] = [
  { name: 'Astro', category: 'Framework', tags: 'seo ssg content static islands', skills: ['seo', 'web'], bestFor: 'content sites, blogs, docs and landing pages. Ships zero JS by default, so pages are fast and crawlable.', cmd: 'npm create astro@latest' },
  { name: 'Next.js', category: 'Framework', tags: 'seo ssr react server', skills: ['seo', 'web'], bestFor: 'apps that need SEO and live data: SSR, static regeneration and Server Components.', cmd: 'npx create-next-app@latest' },
  { name: 'React + Vite', category: 'Framework', tags: 'spa react client dynamic', skills: ['web'], bestFor: 'highly interactive SPAs and dashboards that don’t need server rendering.', cmd: 'npm create vite@latest' },
  { name: 'Tailwind CSS', category: 'Styling', tags: 'css styling design tokens', skills: ['web'], bestFor: 'fast, consistent styling with design tokens right in your markup.', cmd: 'npm i tailwindcss' },
  { name: 'shadcn/ui', category: 'Styling', tags: 'ui components accessible radix', skills: ['a11y'], bestFor: 'accessible components you copy into the repo and fully own.', cmd: 'npx shadcn@latest init' },
  { name: 'Motion', category: 'Styling', tags: 'animation ui', skills: [], bestFor: 'declarative animations, layout transitions and gestures in React.', cmd: 'npm i motion' },
  { name: 'Zustand', category: 'State', tags: 'state store global client', skills: [], bestFor: 'small global client state with no providers or boilerplate.', cmd: 'npm i zustand' },
  { name: 'TanStack Query', category: 'State', tags: 'state data fetching cache server api', skills: [], bestFor: 'server state: caching, refetching and pagination for API data.', cmd: 'npm i @tanstack/react-query' },
  { name: 'Zod', category: 'Tooling', tags: 'validation schema forms types', skills: [], bestFor: 'typed schemas for forms, env vars and API responses.', cmd: 'npm i zod' },
  { name: 'Biome', category: 'Tooling', tags: 'lint format linter formatter', skills: [], bestFor: 'one fast formatter and linter instead of ESLint + Prettier.', cmd: 'npm i -D @biomejs/biome' },
  { name: 'Vitest', category: 'Testing', tags: 'test testing unit component', skills: ['test'], bestFor: 'unit and component tests. Vite-native, fast, Jest-compatible API.', cmd: 'npm i -D vitest' },
  { name: 'Playwright', category: 'Testing', tags: 'test testing e2e browser end-to-end', skills: ['test'], bestFor: 'end-to-end tests across Chromium, Firefox and WebKit, plus visual diffs.', cmd: 'npm init playwright@latest' },
];

export const TECH: readonly Tech[] = [
  ...CORE_TECH,
  ...SKILL_IDS.map((id): Tech => ({
    name: SKILLS[id].name,
    category: 'Skill',
    tags: `${SKILLS[id].tags} skill agent`,
    skills: [],
    bestFor: SKILLS[id].description,
    cmd: SKILLS[id].cmd,
  })),
];

// ---------------------------------------------------------------------------
// Project stacks
// ---------------------------------------------------------------------------

export interface StackItem {
  name: string;
  kind: string;
  cmd: string;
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

const item = (name: string, kind: string, cmd: string, on = true): StackItem => ({ name, kind, cmd, on });

export const STACKS: readonly Stack[] = [
  {
    id: 'seo',
    name: 'Frontend SEO Focus',
    tagline: 'Astro, Tailwind, shadcn/ui',
    goal: 'Static-first content site that ranks: meta tags, Open Graph, sitemap, JSON-LD and near-zero JS.',
    tech: [
      item('Astro', 'framework', 'npm create astro@latest my-site'),
      item('React islands', 'integration', 'npx astro add react'),
      item('Tailwind CSS', 'styling', 'npx astro add tailwind'),
      item('shadcn/ui', 'ui', 'npx shadcn@latest init'),
      item('@astrojs/sitemap', 'seo', 'npx astro add sitemap'),
      item('Vitest', 'testing', 'npm i -D vitest', false),
      item('Playwright', 'testing', 'npm init playwright@latest', false),
      item('Biome', 'tooling', 'npm i -D @biomejs/biome && npx biome init'),
    ],
    skills: [
      { id: 'seo', on: true },
      { id: 'web', on: true },
      { id: 'a11y', on: false },
    ],
  },
  {
    id: 'dyn',
    name: 'Frontend Full Dynamic',
    tagline: 'React, Zustand, TanStack Query',
    goal: 'Client-rendered app with rich interactivity, global state and cached API data.',
    tech: [
      item('React + Vite', 'framework', 'npm create vite@latest my-app -- --template react-ts'),
      item('Tailwind CSS', 'styling', 'npm i tailwindcss @tailwindcss/vite'),
      item('shadcn/ui', 'ui', 'npx shadcn@latest init'),
      item('Zustand', 'state', 'npm i zustand'),
      item('TanStack Query', 'data', 'npm i @tanstack/react-query'),
      item('Zod', 'validation', 'npm i zod'),
      item('Motion', 'animation', 'npm i motion', false),
      item('Vitest', 'testing', 'npm i -D vitest'),
      item('Playwright', 'testing', 'npm init playwright@latest', false),
    ],
    skills: [
      { id: 'web', on: true },
      { id: 'test', on: true },
      { id: 'a11y', on: false },
    ],
  },
  {
    id: 'ssr',
    name: 'SEO Dynamic',
    tagline: 'Next.js, Tailwind, shadcn/ui',
    goal: 'Server-rendered React app with live data that still ranks: Metadata API, sitemap.ts, streaming.',
    tech: [
      item('Next.js', 'framework', 'npx create-next-app@latest my-app --ts --tailwind --app'),
      item('shadcn/ui', 'ui', 'npx shadcn@latest init'),
      item('Zustand', 'state', 'npm i zustand'),
      item('Zod', 'validation', 'npm i zod'),
      item('TanStack Query', 'data', 'npm i @tanstack/react-query', false),
      item('Vitest', 'testing', 'npm i -D vitest'),
      item('Playwright', 'testing', 'npm init playwright@latest'),
    ],
    skills: [
      { id: 'seo', on: true },
      { id: 'web', on: true },
      { id: 'test', on: false },
    ],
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

export const TOOLS: readonly { label: string; value: string }[] = [
  { label: 'Terminal', value: 'Ghostty' },
  { label: 'Shell', value: 'zsh + Starship' },
  { label: 'Font', value: 'JetBrains Mono Nerd Font' },
  { label: 'Editor', value: SITE.editor },
  { label: 'Node', value: 'fnm + pnpm' },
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
