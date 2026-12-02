import { describe, expect, it } from 'vitest';
import { STACKS, SKILLS, type SkillId, type Stack } from '../../src/data/stack';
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
    expect(sel.skills.has('a11y')).toBe(false);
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
    const listed = out.split('\n').filter((l) => l.startsWith('- '));
    expect(listed).toEqual(['- Astro (framework)', '- Biome (tooling)']);
  });

  it('names the selected skills before writing code', () => {
    const out = buildStackOutput(seo, select(['Astro'], ['seo', 'web']), 'prompt');
    expect(out).toContain(`load these skills: ${SKILLS.seo.name}, ${SKILLS.web.name}.`);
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

      Before writing code, load these skills: SEO skill, Modern web skill.

      Steps:
      1. Scaffold the project and install everything above.
      2. Enable TypeScript strict mode and set up lint + format.
      3. Add light and dark theme tokens.
      4. Skip tests for now.
      5. Show me the folder tree and the commands to run it."
    `);
  });
});

describe('buildStackOutput: manual guide', () => {
  it('installs skills first, then scaffolds, then runs', () => {
    const out = buildStackOutput(dyn, select(['React + Vite', 'Zustand'], ['test']), 'guide');
    expect(out).toBe(
      [
        `# 1. Install agent skills\n${SKILLS.test.cmd}`,
        '# 2. Scaffold & install\nnpm create vite@latest my-app -- --template react-ts\nnpm i zustand',
        '# 3. Run it\nnpm run dev',
      ].join('\n\n'),
    );
  });

  it('renumbers the steps when no skill is selected', () => {
    const out = buildStackOutput(dyn, select(['Zustand'], []), 'guide');
    expect(out).not.toContain('Install agent skills');
    expect(out).toMatch(/^# 1\. Scaffold & install\nnpm i zustand\n\n# 2\. Run it\nnpm run dev$/);
  });

  it('uses each selected item’s own install command', () => {
    const sel = defaultSelection(seo);
    const out = buildStackOutput(seo, sel, 'guide');
    for (const item of seo.tech) {
      expect(out.includes(item.cmd)).toBe(sel.tech.has(item.name));
    }
  });
});
