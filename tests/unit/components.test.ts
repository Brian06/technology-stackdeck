import { beforeAll, describe, expect, it } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Card from '../../src/components/Card.astro';
import Header from '../../src/components/Header.astro';
import { TECH, type Tech } from '../../src/data/stack';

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

describe('Card', () => {
  it('marks the card with its suit and shows the category', async () => {
    const html = await container.renderToString(Card, { props: { tech: tech('Astro') } });
    expect(html).toMatch(/data-suit="framework"/);
    expect(text(html)).toContain('Astro Framework');
    expect(text(html)).toContain('npm create astro@latest');
  });

  it('joins two paired skills with "and"', async () => {
    const html = await container.renderToString(Card, { props: { tech: tech('Astro') } });
    expect(text(html)).toContain('Pairs with SEO and Modern web');
  });

  it('shows a single paired skill on its own', async () => {
    const html = await container.renderToString(Card, { props: { tech: tech('Vitest') } });
    expect(text(html)).toContain('Pairs with Testing');
  });

  it('leaves out the pairs line when there are no paired skills', async () => {
    const html = await container.renderToString(Card, { props: { tech: tech('Zustand') } });
    expect(text(html)).not.toContain('Pairs with');
  });

  it('renders agent skills as trumps without the " skill" suffix', async () => {
    const html = await container.renderToString(Card, { props: { tech: tech('SEO skill') } });
    expect(html).toMatch(/data-suit="skill"/);
    expect(text(html)).toMatch(/^SEO Agent skill/);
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
