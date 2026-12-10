import { describe, expect, it } from 'vitest';
import { STACKS, SKILLS, skillCmd, type SkillId, type Stack } from '../../src/data/stack';
import { buildStackOutput, defaultSelection, type Selection } from '../../src/lib/stack-output';

const stackById = (id: string): Stack => {
  const stack = STACKS.find((s) => s.id === id);
  if (!stack) throw new Error(`No stack "${id}"`);
  return stack;
};

const seo = stackById('seo');
const dyn = stackById('dyn');

const select = (tech: string[], skills: SkillId[]): Selection => ({
  tech: new Set(tech),
  skills: new Set(skills),
});

describe('defaultSelection', () => {
  it('ticks only the items marked "on"', () => {
    const sel = defaultSelection(seo);
    expect([...sel.tech]).toEqual(seo.tech.filter((t) => t.on).map((t) => t.name));
    expect([...sel.skills]).toEqual(seo.skills.filter((s) => s.on).map((s) => s.id));
  });

  it('leaves out items that are off by default', () => {
    const sel = defaultSelection(seo);
    expect(sel.tech.has('Vitest')).toBe(false);
    expect(sel.skills.has('accessibility')).toBe(false);
  });
});

describe('buildStackOutput: AI prompt', () => {
  it('opens with the stack name and goal', () => {
    const lines = buildStackOutput(seo, defaultSelection(seo), 'prompt').split('\n');
    expect(lines[0]).toBe(`Set up a new project: ${seo.name}.`);
    expect(lines[1]).toBe(`Goal: ${seo.goal}`);
  });

  it('lists exactly the selected technologies, in stack order, with their kind', () => {
    const out = buildStackOutput(seo, select(['Biome', 'Astro'], []), 'prompt');
    const stackSection = out.slice(out.indexOf('Use exactly this stack'), out.indexOf('\n\nSteps:'));
    const listed = stackSection.split('\n').filter((l) => l.startsWith('- '));
    expect(listed).toEqual(['- Astro (framework)', '- Biome (tooling)']);
  });

  it('names the selected skills before writing code', () => {
    const out = buildStackOutput(seo, select(['Astro'], ['astro', 'seo-audit']), 'prompt');
    expect(out).toContain(`load these skills: ${SKILLS.astro.name}, ${SKILLS['seo-audit'].name}.`);
  });

  it('omits the skills line when no skill is selected', () => {
    const out = buildStackOutput(seo, select(['Astro'], []), 'prompt');
    expect(out).not.toContain('load these skills');
  });

  it('asks for tests only when a testing tool is selected', () => {
    const without = buildStackOutput(seo, select(['Astro'], []), 'prompt');
    const withTests = buildStackOutput(seo, select(['Astro', 'Vitest'], []), 'prompt');
    expect(without).toContain('4. Skip tests for now.');
    expect(withTests).toContain('4. Add one example test per test tool and an npm script for each.');
  });

  it('matches the default prompt for the first stack', () => {
    expect(buildStackOutput(seo, defaultSelection(seo), 'prompt')).toMatchInlineSnapshot(`
      "Set up a new project: Frontend SEO Focus.
      Goal: Static-first content site that ranks: meta tags, Open Graph, sitemap, JSON-LD and near-zero JS.

      Use exactly this stack (latest stable versions):
      - Astro (framework)
      - React islands (integration)
      - Tailwind CSS (styling)
      - shadcn/ui (ui)
      - @astrojs/sitemap (seo)
      - Biome (tooling)

      Before writing code, load these skills: Astro skill, SEO audit skill, Core Web Vitals skill, Tailwind design system skill, Frontend design skill.

      Steps:
      1. Scaffold the project with pnpm and install everything above.
      2. Enable TypeScript strict mode and set up lint + format.
      3. Add light and dark theme tokens.
      4. Skip tests for now.
      5. Show me the folder tree and the commands to run it.

      Check the official docs when unsure:
      - Astro: https://docs.astro.build
      - React islands: https://docs.astro.build/en/guides/integrations-guide/react/
      - Tailwind CSS: https://tailwindcss.com/docs
      - shadcn/ui: https://ui.shadcn.com/docs
      - @astrojs/sitemap: https://docs.astro.build/en/guides/integrations-guide/sitemap/
      - Biome: https://biomejs.dev/guides/getting-started/"
    `);
  });

  it('links the docs of exactly the selected technologies', () => {
    const out = buildStackOutput(seo, select(['Astro'], []), 'prompt');
    expect(out).toMatch(/Check the official docs when unsure:\n- Astro: https:\/\/docs\.astro\.build$/);
  });
});

describe('buildStackOutput: manual guide', () => {
  it('installs skills first, then scaffolds, then runs', () => {
    const out = buildStackOutput(dyn, select(['React + Vite', 'Zustand'], ['vitest']), 'guide');
    expect(out).toBe(
      [
        '# 1. Install agent skills\npnpm dlx skills add antfu/skills --skill vitest',
        '# 2. Scaffold & install\npnpm create vite@latest my-app --template react-ts\npnpm add zustand',
        '# 3. Run it\npnpm dev',
        '# Docs\n# React + Vite: https://vite.dev/guide/\n# Zustand: https://zustand.docs.pmnd.rs/',
      ].join('\n\n'),
    );
  });

  it('renumbers the steps when no skill is selected', () => {
    const out = buildStackOutput(dyn, select(['Zustand'], []), 'guide');
    expect(out).not.toContain('Install agent skills');
    expect(out).toMatch(/^# 1\. Scaffold & install\npnpm add zustand\n\n# 2\. Run it\npnpm dev\n\n# Docs\n/);
  });

  it('installs every selected skill with the skills CLI', () => {
    const out = buildStackOutput(seo, defaultSelection(seo), 'guide');
    for (const s of seo.skills) expect(out.includes(skillCmd(s.id))).toBe(s.on);
  });

  it('keeps the docs block commented, so the guide pastes into a shell', () => {
    const out = buildStackOutput(seo, defaultSelection(seo), 'guide');
    const docs = out.slice(out.indexOf('# Docs'));
    for (const line of docs.split('\n')) expect(line).toMatch(/^# /);
  });

  it('leaves out the docs block when nothing is selected', () => {
    expect(buildStackOutput(seo, select([], []), 'guide')).not.toContain('# Docs');
  });

  it('uses each selected item’s own install command', () => {
    const sel = defaultSelection(seo);
    const out = buildStackOutput(seo, sel, 'guide');
    for (const item of seo.tech) {
      expect(out.includes(item.cmd)).toBe(sel.tech.has(item.name));
    }
  });
});
