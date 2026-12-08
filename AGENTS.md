# dotstack: agent guide

A static Astro 7 site (Tailwind CSS v4, strict TypeScript, no UI framework) that presents a tech stack as a deck of cards. See `README.md` for the full picture. This file lists the rules any coding agent must follow here.

## Commands

| Command              | Use                                                                 |
| :------------------- | :------------------------------------------------------------------ |
| `pnpm install`       | Install (pnpm only; the lockfile is frozen in CI)                  |
| `pnpm check`         | Type-check `.astro` and `.ts`: 0 errors, 0 warnings                 |
| `pnpm test`          | Unit tests (Vitest)                                                 |
| `pnpm test:coverage` | Unit tests with coverage; fails under 80%                           |
| `pnpm test:e2e`      | Build, then Playwright (chromium, firefox, webkit, mobile, a11y)   |
| `pnpm build`         | Type-check, then build to `dist/`                                   |

Before you call a change done, run `pnpm check`, `pnpm test:coverage` and `pnpm test:e2e`. All three must pass.

- `SKIP_BUILD=1` makes Playwright reuse an existing `dist/`.
- `E2E_PORT` changes the preview port (default 4399), so two runs can go in parallel.

## Code standards

- **Pages are static HTML.** Interactive pieces are small vanilla TS `<script>` modules. Don't add React, Vue or any other UI framework.
- **Strict TypeScript.** No `any`, `@ts-ignore` or unchecked casts. Keep `typescript` on `^6`, because `astro check` doesn't support TS 7.
- **Content** is typed data in `src/data/stack.ts`. **Site placeholders** (URL, names, repos) live in `src/site.config.ts`. Don't hard-code either in components.
- **Logic shared by server and client** goes in `src/lib/` (for example, `stack-output.ts`). Wrap localStorage access in `src/lib/storage.ts`.
- **Styling** is Tailwind v4 utilities in the markup:
  - Don't add `<style>` blocks.
  - Use the tokens from `src/styles/global.css` (`bg-card`, `text-ink-soft`, `rounded-card`, `shadow-card`) instead of raw colors.
  - Use the `neon:` variant for neon-only tweaks.
  - Wrap any animation in `motion-safe:`.
  - Shared card pieces (`.pc`, `.card-back`, `.btn`, `.display`) are component classes in `global.css`. Add one there only when several pages share it, or when utilities can't express it.
- **Accessibility** target is WCAG 2.2 AA in all three themes (dark, light, neon):
  - Native elements first.
  - A visible focus indicator on every control.
  - Targets at least `min-h-11`.
  - Live regions for dynamic results.
- **Test hooks:** e2e tests select by role and label first, then by `id` or `data-*`. Keep the class hooks `flashcard`, `mini` and `fan`, because tests rely on them.

## Tests

- **Unit** (`tests/unit/`, Vitest through Astro's Vite config): data, `src/lib/`, and every component or page rendered with the Container API.
- **End-to-end** (`tests/e2e/`, Playwright against the production build): client behavior, themes, and an axe WCAG 2.2 AA scan of every page in every theme. Import `test` from `./fixtures`; it fails any test whose page logs a console error.
- New behavior needs a test. A bug fix starts with a test that fails.

## Git

- Branches are named `<type>/<issue>-<slug>`. Types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`. Example: `fix/12-theme-flash`. Never commit to `main` directly.
- Commit subjects use imperative sentence case, under 72 characters (`Add share link to stacks`). The body explains why.
- PRs target `main` and link the issue with `Closes #N`. CI (`.github/workflows/ci.yml`) must be green.
- Keep GitHub Actions on release tags of versions that run on Node 24.

## Agent tooling

- `.agents/skills/` holds third-party skills installed from `skills-lock.json`. Don't edit them by hand.
- `.agents/custom/` holds this repo's own skill and agents. See its README.
- Both are symlinked into `.claude/`.

## Astro

### Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

### Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
