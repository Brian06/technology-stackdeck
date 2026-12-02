import { describe, expect, it } from 'vitest';
import {
  CATEGORIES,
  SKILL_IDS,
  SKILLS,
  STACKS,
  STUDY,
  TECH,
  TOOLS,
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

  it('has at least one card in every category', () => {
    for (const c of CATEGORIES) {
      expect(TECH.some((t) => t.category === c), c).toBe(true);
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
