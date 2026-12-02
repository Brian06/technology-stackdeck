import { describe, expect, it } from 'vitest';
import type { APIContext } from 'astro';
import { GET } from '../../src/pages/robots.txt';

describe('robots.txt', () => {
  it('allows everything and points at the sitemap on the configured site', async () => {
    const res = await GET({ site: new URL('https://dotstack.example.com') } as APIContext);
    expect(res.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
    expect(await res.text()).toBe('User-agent: *\nAllow: /\n\nSitemap: https://dotstack.example.com/sitemap-index.xml\n');
  });
});
