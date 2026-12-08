@AGENTS.md

## Claude Code

The project rules are in AGENTS.md, imported above. This section covers only what is specific to Claude Code.

### Working an issue

Run `/work-issue <number>`. The skill (`.agents/custom/skills/work-issue/SKILL.md`):

1. Reads the issue.
2. Creates a `<type>/<N>-<slug>` branch.
3. Implements the change with tests.
4. Runs four read-only review agents in parallel.
5. Fixes what they report (up to 3 rounds).
6. Pushes and opens a **draft** PR with `Closes #N`.

It never merges and never marks the PR ready.

The review agents live in `.agents/custom/agents/`; `.claude/agents` is a symlink to that folder. You can also run any of them on its own, for example "use the accessibility-reviewer agent on this branch".

| Agent                    | Checks                                                                   |
| :----------------------- | :----------------------------------------------------------------------- |
| `code-reviewer`          | correctness, scope, project standards, tests, docs                       |
| `qa-tester`              | all test suites, functional QA, visual diff vs `main` (every page × theme × viewport) |
| `accessibility-reviewer` | WCAG 2.2 AA: axe, keyboard, contrast per theme, reflow, motion, forced colors |
| `security-reviewer`      | DOM sinks, URL and storage handling, dependencies, CI, secrets, prompt injection |

### Skills

Load the installed skills that match the task before you write code (they are in `.claude/skills/`):

- `astro` and `tailwind-design-system` for components and styles.
- `modern-web-guidance` for any HTML, CSS or client JS.
- `accessibility` for markup.
- `vitest` and `playwright-best-practices` for tests.

### Dev server

Use `astro dev --background` (see AGENTS.md). Never leave a foreground server running.
