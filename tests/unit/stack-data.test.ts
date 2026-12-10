import { describe, expect, it } from 'vitest';
import {
  CATEGORIES,
  LOGO_IDS,
  SKILL_IDS,
  SKILLS,
  STACKS,
  STUDY,
  TECH,
  TOOLS,
  skillCmd,
  skillDocs,
  suitOf,
  suitOfKind,
} from '../../src/data/stack';

const duplicates = (values: readonly string[]) => values.filter((v, i) => values.indexOf(v) !== i);

describe('suits', () => {
  it('maps every category to a lowercase suit', () => {
    expect(CATEGORIES.map(suitOf)).toEqual(['framework', 'styling', 'state', 'testing', 'tooling', 'skill']);
  });

  it.each([
    ['framework', 'framework'],
    ['integration', 'framework'],
    ['ui', 'styling'],
    ['animation', 'styling'],
    ['data', 'state'],
    ['validation', 'tooling'],
    ['seo', 'tooling'],
  ])('puts the "%s" kind in the %s suit', (kind, suit) => {
    expect(suitOfKind(kind)).toBe(suit);
  });

  it('falls back to tooling for an unknown kind', () => {
    expect(suitOfKind('something-new')).toBe('tooling');
  });
});

describe('technologies', () => {
  it('has unique names', () => {
    expect(duplicates(TECH.map((t) => t.name))).toEqual([]);
  });

  it('includes one card per agent skill, in the Skill category', () => {
    const skillCards = TECH.filter((t) => t.category === 'Skill');
    expect(skillCards.map((t) => t.name)).toEqual(SKILL_IDS.map((id) => SKILLS[id].name));
  });

  it('only pairs with skills that exist', () => {
    for (const t of TECH) {
      for (const id of t.skills) expect(SKILL_IDS).toContain(id);
    }
  });

  it('gives every card a "best for" line and an install command', () => {
    for (const t of TECH) {
      expect(t.bestFor.trim(), t.name).not.toBe('');
      expect(t.cmd.trim(), t.name).not.toBe('');
    }
  });

  it('links every card to https documentation', () => {
    for (const t of TECH) expect(t.docs, t.name).toMatch(/^https:\/\/[^\s]+$/);
  });

  it('only uses logos that exist, and never on skill cards', () => {
    for (const t of TECH) {
      if (t.logo) expect(LOGO_IDS).toContain(t.logo);
      if (t.category === 'Skill') expect(t.logo, t.name).toBeUndefined();
    }
  });

  it('includes pnpm and fnm as tooling', () => {
    for (const name of ['pnpm', 'fnm']) expect(TECH.find((t) => t.name === name)?.category).toBe('Tooling');
  });

  it('uses pnpm instead of npm or npx in every command', () => {
    const cmds = [...TECH.map((t) => t.cmd), ...STACKS.flatMap((s) => s.tech.map((i) => i.cmd))];
    for (const cmd of cmds) expect(cmd, cmd).not.toMatch(/\b(npm|npx)\b/);
  });

  it('has at least one card in every category', () => {
    for (const c of CATEGORIES) {
      expect(TECH.some((t) => t.category === c), c).toBe(true);
    }
  });
});

describe('agent skills', () => {
  it('installs each skill by name with the skills CLI', () => {
    expect(skillCmd('vercel-react-best-practices')).toBe(
      'pnpm dlx skills add vercel-labs/agent-skills --skill vercel-react-best-practices',
    );
    for (const id of SKILL_IDS) expect(skillCmd(id)).toMatch(new RegExp(`^pnpm dlx skills add [\\w.-]+/[\\w.-]+ --skill ${id}$`));
  });

  it('links each skill to its skills.sh page', () => {
    expect(skillDocs('modern-web-guidance')).toBe('https://skills.sh/googlechrome/modern-web-guidance/modern-web-guidance');
  });

  it('gives each skill card its pnpm command and skills.sh page', () => {
    for (const id of SKILL_IDS) {
      const card = TECH.find((t) => t.name === SKILLS[id].name);
      expect(card).toMatchObject({ cmd: skillCmd(id), docs: skillDocs(id) });
    }
  });
});

describe('project stacks', () => {
  it('has unique ids', () => {
    expect(duplicates(STACKS.map((s) => s.id))).toEqual([]);
  });

  it.each(STACKS.map((s) => [s.name, s] as const))('%s has unique items and valid skills', (_, stack) => {
    expect(duplicates(stack.tech.map((t) => t.name))).toEqual([]);
    expect(duplicates(stack.skills.map((s) => s.id))).toEqual([]);
    for (const s of stack.skills) expect(SKILL_IDS).toContain(s.id);
  });

  it.each(STACKS.map((s) => [s.name, s] as const))('%s links docs for every item', (_, stack) => {
    for (const t of stack.tech) expect(t.docs, t.name).toMatch(/^https:\/\//);
  });

  it('offers framework skills only where the framework is used', () => {
    const has = (id: string, skill: string) => STACKS.find((s) => s.id === id)!.skills.some((s) => s.id === skill);
    expect(has('seo', 'astro')).toBe(true);
    expect(has('seo', 'vercel-react-best-practices')).toBe(false);
    expect(has('dyn', 'astro')).toBe(false);
    expect(has('ssr', 'astro')).toBe(false);
    expect(has('dyn', 'vercel-react-best-practices')).toBe(true);
    expect(has('ssr', 'vercel-react-best-practices')).toBe(true);
  });

  it.each(STACKS.map((s) => [s.name, s] as const))('%s starts with a framework that is on', (_, stack) => {
    expect(stack.tech[0]).toMatchObject({ kind: 'framework', on: true });
  });
});

describe('study list and tools', () => {
  it('has unique study topics', () => {
    expect(duplicates(STUDY.map((s) => s.topic))).toEqual([]);
  });

  it('labels tools in sentence case, not all caps', () => {
    for (const { label } of TOOLS) expect(label).not.toBe(label.toUpperCase());
  });
});
