import { beforeAll, describe, expect, it } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Layout from '../../src/layouts/Layout.astro';
import PageHeader from '../../src/components/PageHeader.astro';
import Footer from '../../src/components/Footer.astro';
import Home from '../../src/pages/index.astro';
import Technologies from '../../src/pages/technologies.astro';
import Stacks from '../../src/pages/stacks.astro';
import Setup from '../../src/pages/setup.astro';
import Study from '../../src/pages/study.astro';
import NotFound from '../../src/pages/404.astro';
import { SKILL_IDS, STACKS, STUDY, TECH, TOOLS } from '../../src/data/stack';
import { buildStackOutput, defaultSelection } from '../../src/lib/stack-output';
import { SITE } from '../../src/site.config';

const ORIGIN = 'https://dotstack.example.com';
let container: AstroContainer;

beforeAll(async () => {
  container = await AstroContainer.create();
});

type Renderable = Parameters<AstroContainer['renderToString']>[0];

const render = (component: Renderable, path = '/', props: Record<string, unknown> = {}) =>
  container.renderToString(component, { request: new Request(ORIGIN + path), props });

/** Decode the few entities Astro escapes, so text can be compared to source data */
const decode = (s: string) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

const count = (html: string, re: RegExp) => [...html.matchAll(re)].length;

const jsonLd = (html: string) => {
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  return m ? (JSON.parse(m[1]!) as Record<string, unknown>[]) : [];
};

describe('Layout', () => {
  it('appends the site name to page titles and links the canonical URL', async () => {
    const html = await render(Layout, '/stacks/', { title: 'Project stacks', description: 'Pick a blueprint.' });
    expect(html).toContain(`<title>Project stacks · ${SITE.name}</title>`);
    expect(html).toContain('<meta name="description" content="Pick a blueprint.">');
    expect(html).toContain(`<link rel="canonical" href="${ORIGIN}/stacks/">`);
    expect(html).toContain(`<meta property="og:url" content="${ORIGIN}/stacks/">`);
    expect(html).not.toContain('name="robots"');
  });

  it('uses the full site title and description on the home page', async () => {
    const html = await render(Layout, '/');
    expect(decode(html)).toContain(`<title>${SITE.title}</title>`);
    expect(decode(html)).toContain(`<meta name="description" content="${SITE.description}">`);
  });

  it('swaps the canonical link for noindex when asked', async () => {
    const html = await render(Layout, '/missing/', { title: 'Page not found', noindex: true });
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(html).not.toContain('rel="canonical"');
  });

  it('always describes the WebSite in JSON-LD and appends page data', async () => {
    const html = await render(Layout, '/', { jsonLd: [{ '@type': 'Thing', name: 'extra' }] });
    expect(jsonLd(html)).toEqual([
      expect.objectContaining({ '@type': 'WebSite', name: SITE.name, url: `${ORIGIN}/` }),
      { '@type': 'Thing', name: 'extra' },
    ]);
  });

  it('applies the saved theme before first paint', async () => {
    const html = await render(Layout);
    expect(html).toContain("localStorage.getItem('dotstack:theme')");
  });
});

describe('PageHeader', () => {
  it('renders the title as the page heading, with an optional lede', async () => {
    const withLede = await render(PageHeader, '/', { title: 'Study list', lede: 'What I learn next.' });
    const without = await render(PageHeader, '/', { title: 'Study list' });
    expect(withLede).toMatch(/<h1[^>]*>Study list<\/h1>/);
    expect(withLede).toContain('What I learn next.');
    expect(without).not.toContain('<p');
  });
});

describe('Footer', () => {
  it('links to the repository on GitHub', async () => {
    const html = await render(Footer);
    expect(html).toContain(`href="https://github.com/${SITE.githubUser}/${SITE.repo}"`);
  });
});

describe('Home page', () => {
  it('deals one card from each suit into the hero fan', async () => {
    const html = await render(Home);
    const fan = html.slice(html.indexOf('class="fan'), html.indexOf('sections-title'));
    const suits = [...fan.matchAll(/data-suit="([a-z]+)"/g)].map((m) => m[1]);
    expect(suits).toEqual(['framework', 'styling', 'state', 'testing', 'tooling', 'skill']);
  });

  it('links to every section with its live count', async () => {
    const html = await render(Home);
    const learned = STUDY.filter((s) => s.done).length;
    for (const href of ['/technologies/', '/stacks/', '/setup/', '/study/']) expect(html).toContain(`href="${href}"`);
    expect(html).toContain(`${TECH.length} cards`);
    expect(html).toContain(`${STACKS.length} blueprints`);
    expect(html).toContain(`${TOOLS.length} tools`);
    expect(html).toMatch(new RegExp(`data-study-meta="${STUDY.length}"[^>]*>${learned} of ${STUDY.length} learned`));
  });
});

describe('Technologies page', () => {
  it('renders one searchable card per technology', async () => {
    const html = await render(Technologies, '/technologies/');
    expect(count(html, /<li data-tech/g)).toBe(TECH.length);
    expect(html).toContain('data-search="astro framework seo ssg content static islands"');
  });

  it('offers an "All" filter plus one per category, with counts', async () => {
    const html = decode(await render(Technologies, '/technologies/'));
    expect(count(html, /<button type="button" data-cat=/g)).toBe(7);
    expect(html).toMatch(/data-cat="All" aria-pressed="true"/);
    expect(html).toMatch(new RegExp(`Agent skills <span[^>]*>${SKILL_IDS.length}</span>`));
  });

  it('publishes an ItemList and breadcrumbs in JSON-LD', async () => {
    const [, list, crumbs] = jsonLd(await render(Technologies, '/technologies/'));
    expect(list).toMatchObject({ '@type': 'ItemList', numberOfItems: TECH.length });
    expect(crumbs).toMatchObject({ '@type': 'BreadcrumbList' });
  });
});

describe('Stacks page', () => {
  it('server-renders the default prompt for the first stack', async () => {
    const html = decode(await render(Stacks, '/stacks/'));
    const first = STACKS[0]!;
    expect(html).toContain(buildStackOutput(first, defaultSelection(first), 'prompt'));
  });

  it('shows the first blueprint and hides the others', async () => {
    const html = await render(Stacks, '/stacks/');
    expect(html).toMatch(/value="seo" checked/);
    expect(html).toMatch(/data-stack-panel="seo" class/);
    expect(html).toMatch(/data-stack-panel="dyn" hidden/);
    expect(html).toMatch(/data-stack-panel="ssr" hidden/);
  });

  it('renders a checkbox per item and skill, ticked as in the data', async () => {
    const html = await render(Stacks, '/stacks/');
    const items = STACKS.flatMap((s) => s.tech);
    const skills = STACKS.flatMap((s) => s.skills);
    expect(count(html, /data-tech="/g)).toBe(items.length);
    expect(count(html, /data-skill="/g)).toBe(skills.length);
    expect(count(html, /type="checkbox"[^>]*checked/g)).toBe(
      items.filter((t) => t.on).length + skills.filter((s) => s.on).length,
    );
  });

  it('lets long names break after a slash', async () => {
    const html = await render(Stacks, '/stacks/');
    expect(html).toMatch(/@astrojs<wbr[^>]*>\/sitemap/);
  });
});

describe('Setup page', () => {
  it('lists every tool and the .zshrc', async () => {
    const html = decode(await render(Setup, '/setup/'));
    for (const tool of TOOLS) {
      expect(html).toContain(`>${tool.label}</dt>`);
      expect(html).toContain(tool.docs ? `href="${tool.docs}"` : `>${tool.value}</dd>`);
    }
    expect(html).toContain('eval "$(starship init zsh)"');
  });
});

describe('Study page', () => {
  it('renders a flashcard per topic and a progress bar for the defaults', async () => {
    const html = decode(await render(Study, '/study/'));
    const learned = STUDY.filter((s) => s.done).length;
    expect(count(html, /data-study/g)).toBe(STUDY.length);
    expect(html).toContain(`${learned} of ${STUDY.length} learned`);
    expect(html).toMatch(new RegExp(`<progress id="study-bar" max="${STUDY.length}" value="${learned}"`));
  });
});

describe('404 page', () => {
  it('is not indexed and links back home', async () => {
    const html = await render(NotFound, '/nope/');
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(html).toContain('href="/"');
    expect(html).toContain('id="missing-path"');
  });
});
