# ~/dotstack

My favorite stack, ready to install: technologies and agent skills, project blueprints with a copyable AI prompt or manual guide, my terminal setup, and a study list.

Built with **Astro 7**, **Tailwind CSS v4** and strict **TypeScript**. No UI framework: every page is static HTML, and the small interactive pieces are vanilla TS modules (a few KB per page).

## Commands

| Command          | Action                                     |
| :--------------- | :----------------------------------------- |
| `pnpm install`   | Install dependencies                       |
| `pnpm dev`       | Dev server at `localhost:4321`             |
| `pnpm check`     | Type-check `.astro` and `.ts` files        |
| `pnpm test`      | Run the unit tests once (Vitest)           |
| `pnpm test:watch` | Run the unit tests in watch mode         |
| `pnpm test:coverage` | Run the unit tests with coverage (fails below 80%) |
| `pnpm test:e2e`  | Build, then run the Playwright end-to-end tests |
| `pnpm test:e2e:ui` | Open the Playwright UI to run and debug them |
| `pnpm build`     | Type-check, then build to `./dist/`        |
| `pnpm preview`   | Preview the production build               |

## Personalise it

Every placeholder lives in **`src/site.config.ts`**: production URL, name, GitHub user, dotfiles URL and editor. Set `url` before deploying, since canonical URLs, Open Graph tags, `robots.txt` and the sitemap all use it.

Content (technologies, stacks, study list, tools, `.zshrc`) is typed data in **`src/data/stack.ts`**.

- **Technologies:** each card has a `docs` link, an install `cmd` and an optional `logo` (a `LogoId`). Logos come from [Simple Icons](https://simpleicons.org) (CC0) and are mapped in `Logo.astro`. They are resolved at build time, so no icon data reaches the browser. They print in the card's suit ink, not in brand colors. Brands Simple Icons doesn't carry (Motion, Zustand, Playwright, fnm) show their suit glyph.
- **Agent skills:** add a skill to `SKILL_IDS` and `SKILLS`, using its installed name as the id and its GitHub `owner/repo` as `source`. The install command (`pnpm dlx skills add <source> --skill <id>`) and the docs link (its [skills.sh](https://skills.sh) page) are derived from those. Every skill card shares one emblem.
- **Stacks:** each item gets its docs link from the matching card, or from `EXTRA_DOCS` for items that aren't cards. The prompt lists the docs. The manual guide installs the skills with `pnpm dlx skills add`, and its docs block is commented out so it still pastes into a shell. Only offer a skill in a stack that uses its framework: no React skill on the Astro stack.

## Structure

```text
src/
├── site.config.ts        # placeholders + nav
├── data/stack.ts         # typed content
├── lib/
│   ├── stack-output.ts   # prompt/guide generator (shared by server + client)
│   └── storage.ts        # safe localStorage helpers
├── components/           # Card, Logo, Suit, Header, ThemeSwitcher, Footer, PageHeader
├── layouts/Layout.astro  # <head>: SEO meta, OG/Twitter, JSON-LD, fonts, theme init
├── styles/global.css     # theme tokens (dark / light / neon) → Tailwind @theme
└── pages/                # /, /technologies, /stacks, /setup, /study, 404, robots.txt
```

## Styling

Styles are Tailwind CSS v4 utilities written in the markup. Components have no `<style>` blocks.

- **Tokens:** colours, fonts, the card radius, the card shadow and the `deal` animation are CSS variables in `src/styles/global.css`, exposed to Tailwind through `@theme` (`bg-card`, `text-ink-soft`, `font-display`, `rounded-card`, `shadow-card`, `animate-deal`).
- **Themes:** dark and light share one token set through `light-dark()`. Neon overrides the tokens under `[data-theme='neon']`. For a one-off neon tweak, use the custom `neon:` variant, e.g. `neon:text-[3rem]`.
- **Shared component classes:** a few pieces stay in `@layer components` in `global.css`: `.display`, `.pc` (the card), `.suit-ink`, `.card-back`, `.code-panel`, `.btn` and the `.flashcard` paper. They are shared across pages, or use layered backgrounds and the neon foil, which read badly as utilities. Utilities in the markup override them.
- **Long class lists:** split them with `class:list` into commented groups, or keep them in a constant in the frontmatter when an element repeats (`CHIP`, `MODE_BTN`).
- **Hooks:** `flashcard`, `mini` and `fan` are kept as class names because the tests select on them.

## Unit tests

Unit tests live in `tests/unit/` and run with Vitest through Astro's Vite config (`vitest.config.ts`), so `.astro` components render with the Container API.

- `stack-output.test.ts`: the AI prompt and install-guide generator
- `storage.test.ts`: localStorage helpers, including blocked or missing storage
- `stack-data.test.ts`: content integrity (unique names, valid skill ids, docs links, logos, pnpm commands, skills per stack, suit mapping)
- `components.test.ts`: `Card` (logo, skill emblem, docs link) and `Header` rendering
- `robots.test.ts`: the `robots.txt` endpoint
- `pages.test.ts`: every page, the layout, page header and footer, rendered on the server

Coverage counts every `.ts` and `.astro` file in `src/` and must stay at 80% or more. It measures server-rendered code only: the small client `<script>` blocks (filters, card flips, copy, theme switching) run in the browser and are left to end-to-end tests.

## End-to-end tests

End-to-end tests live in `tests/e2e/` and run with Playwright against the production build (`astro build` + `astro preview` on port 4399; set `E2E_PORT` to change it, and `SKIP_BUILD=1` to reuse an existing `dist/`). Run `pnpm exec playwright install` once to download the browsers.

- **Projects:** behaviour tests run in Chromium, Firefox, WebKit and a Pixel 7 viewport. The axe accessibility scan (WCAG 2.2 AA, every page in every theme) runs once in its own `a11y` project.
- **Specs:** `navigation`, `theme`, `technologies`, `stacks`, `study` and `accessibility`.
- **Console errors fail tests:** an automatic fixture in `fixtures.ts` fails any test whose page logs a console error or throws.

## CI

`.github/workflows/ci.yml` runs on every pull request and on pushes to `main`, as two parallel jobs:

- **Type-check and unit tests:** `pnpm check` and `pnpm test:coverage`, with a coverage table in the run summary and the HTML report as an artifact.
- **End-to-end tests:** builds the site and runs Playwright. Browsers are cached per Playwright version. The HTML report is uploaded on every run, and traces and screenshots are uploaded when a test fails.

## Agent workflow

The project rules for coding agents are in `AGENTS.md`. `CLAUDE.md` imports them and adds the Claude Code specifics.

In Claude Code, `/work-issue <number>` takes a GitHub issue all the way to a draft PR:

1. Creates a `<type>/<N>-<slug>` branch.
2. Implements the change with tests.
3. Runs four read-only reviewer agents in parallel: code review; QA (every test suite, functional checks, and a visual diff of every page × theme × viewport against `main`); accessibility (WCAG 2.2 AA); and security.
4. Fixes what they find.
5. Opens a draft PR that closes the issue.

The skill and agents live in `.agents/custom/` (see its README) and are symlinked into `.claude/`. Third-party skills installed from `skills-lock.json` are in `.agents/skills/`.

## Notes

- **Design:** the stack is a deck of cards. Each category is a suit (glyphs in `Suit.astro`) and agent skills are the trumps. Stacks are hands where a face-down card is left out, and the study list is a set of flashcards. Type is Big Shoulders Display, Atkinson Hyperlegible Next and JetBrains Mono, with Tilt Neon for the neon theme.
- **Themes:** `data-theme` on `<html>`, set by an inline script before first paint (no flash) and saved to localStorage. Defaults to the OS preference.
- **SEO:** one route per section, each with its own title, description and canonical; sitemap; `robots.txt`; Open Graph image at `public/og.png`; JSON-LD (`WebSite`, plus `ItemList` and `BreadcrumbList` on /technologies).
- **Performance:** fonts are self-hosted through the Astro Fonts API, latin subset only, with metric-matched fallbacks; above-the-fold fonts are preloaded. Page changes use cross-document View Transitions in CSS (no router JS). Links are prefetched on hover.
- **Accessibility:** skip link, `aria-current` nav, `aria-pressed` toggles, a native radio group for stacks, live regions for search results and copy status, and a `prefers-reduced-motion` setting that turns animations off.
- `astro check` requires TypeScript 6 (it doesn't support TS 7 yet), so `typescript` is pinned to `^6`.
