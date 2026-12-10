import { beforeAll, describe, expect, it } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Card from '../../src/components/Card.astro';
import Header from '../../src/components/Header.astro';
import { SKILL_IDS, TECH, type Tech } from '../../src/data/stack';

let container: AstroContainer;

beforeAll(async () => {
  container = await AstroContainer.create();
});

const tech = (name: string): Tech => {
  const t = TECH.find((x) => x.name === name);
  if (!t) throw new Error(`No technology "${name}"`);
  return t;
};

/** Text content with tags removed and whitespace collapsed */
const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const count = (html: string, re: RegExp) => [...html.matchAll(re)].length;

describe('Card', () => {
  it('marks the card with its suit and shows the category', async () => {
    const html = await container.renderToString(Card, { props: { tech: tech('Astro') } });
    expect(html).toMatch(/data-suit="framework"/);
    expect(text(html)).toContain('Astro Framework');
    expect(text(html)).toContain('pnpm create astro@latest');
  });

  it('joins two paired skills with "and"', async () => {
    const html = await container.renderToString(Card, { props: { tech: tech('Astro') } });
    expect(text(html)).toContain('Pairs with Astro and SEO audit');
  });

  it('shows a single paired skill on its own', async () => {
    const html = await container.renderToString(Card, { props: { tech: tech('Vitest') } });
    expect(text(html)).toContain('Pairs with Vitest');
  });

  it('leaves out the pairs line when there are no paired skills', async () => {
    const html = await container.renderToString(Card, { props: { tech: tech('Biome') } });
    expect(text(html)).not.toContain('Pairs with');
  });

  it('renders agent skills as trumps without the " skill" suffix', async () => {
    const html = await container.renderToString(Card, { props: { tech: tech('SEO audit skill') } });
    expect(html).toMatch(/data-suit="skill"/);
    expect(text(html)).toMatch(/^SEO audit Agent skill/);
  });

  it('draws the brand logo in the middle of a technology card', async () => {
    const html = await container.renderToString(Card, { props: { tech: tech('Astro') } });
    expect(html).toMatch(/<svg[^>]*data-logo="brand"/);
  });

  it('draws the skill emblem on every skill card', async () => {
    for (const t of TECH.filter((x) => x.category === 'Skill')) {
      const html = await container.renderToString(Card, { props: { tech: t } });
      expect(count(html, /data-logo="skill"/g), t.name).toBe(1);
    }
    expect(TECH.filter((x) => x.category === 'Skill')).toHaveLength(SKILL_IDS.length);
  });

  it('falls back to the suit glyph when a brand has no logo', async () => {
    const html = await container.renderToString(Card, { props: { tech: tech('Zustand') } });
    expect(html).not.toContain('data-logo');
    // two corner pips plus the centre glyph
    expect(count(html, /<svg/g)).toBe(4);
  });

  it('links the docs with an accessible name and shows the install command', async () => {
    const html = await container.renderToString(Card, { props: { tech: tech('React best practices skill') } });
    expect(html).toContain('href="https://skills.sh/vercel-labs/agent-skills/vercel-react-best-practices"');
    expect(html).toContain('aria-label="Docs: React best practices skill"');
    expect(text(html)).toContain('pnpm dlx skills add vercel-labs/agent-skills --skill vercel-react-best-practices');
  });

  it('prints the name down the edge only on the face variant', async () => {
    const face = await container.renderToString(Card, { props: { tech: tech('Biome'), variant: 'face' } });
    const full = await container.renderToString(Card, { props: { tech: tech('Biome') } });
    expect(face).toContain('pc-spine');
    expect(full).not.toContain('pc-spine');
  });
});

describe('Header', () => {
  const currentLinks = async (path: string) => {
    const html = await container.renderToString(Header, {
      request: new Request(`https://dotstack.example.com${path}`),
    });
    return [...html.matchAll(/<a[^>]*aria-current="page"[^>]*>\s*([^<]+?)\s*</g)].map((m) => m[1]);
  };

  it.each([
    ['/technologies/', 'Technologies'],
    ['/stacks/', 'Stacks'],
    ['/study/', 'Study list'],
  ])('marks %s as the current page', async (path, label) => {
    expect(await currentLinks(path)).toEqual([label]);
  });

  it('marks no nav link on the home page', async () => {
    expect(await currentLinks('/')).toEqual([]);
  });
});
