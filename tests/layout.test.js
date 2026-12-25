import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { describe, expect, it, vi } from 'vitest';
import { jsonLdIn, renderHtml } from './helpers';
import RootLayout, { metadata, viewport } from '@/layout';
import TravelLayout, { metadata as travelMetadata } from '@/travel/layout';
import robots from '@/robots';
import { comic, comicDark } from '@/data/theme';
import { profile, siteUrl } from '@/data/profile';
import { travelUrl } from '@/data/travel';
import nextConfig from '../next.config.mjs';

describe('root layout', () => {
  it('describes Gurdeep as a Person, without a phone number', async () => {
    const [person] = jsonLdIn(await renderHtml(<RootLayout>page</RootLayout>));
    expect(person).toMatchObject({ '@type': 'Person', name: profile.name, jobTitle: profile.title, url: siteUrl });
    expect(person).not.toHaveProperty('telephone');
  });

  it('only adds the Search Console tag when it is configured', async () => {
    expect(metadata).not.toHaveProperty('verification');
    vi.resetModules();
    vi.stubEnv('GOOGLE_SITE_VERIFICATION', 'token');
    expect((await import('@/layout')).metadata.verification).toEqual({ google: 'token' });
  });

  // The script that runs before first paint. Order: saved choice, then the OS setting, then dark.
  it.each([
    ['saved dark, OS light', 'dark', true, true],
    ['saved light, OS dark', 'light', false, false],
    ['nothing saved, OS light', null, true, false],
    ['nothing saved, OS dark or unset', null, false, true],
    ['storage blocked', 'blocked', true, true],
  ])('theme before first paint: %s', async (_, saved, osLight, expectDark) => {
    const document = await renderHtml(<RootLayout>page</RootLayout>);
    const { window } = new JSDOM('<body></body>', { url: 'https://example.com', runScripts: 'outside-only' });
    window.matchMedia = () => ({ matches: osLight });
    if (saved === 'blocked') {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
    } else if (saved) {
      window.localStorage.setItem('theme', saved);
    }
    window.eval(document.querySelector('body > script').textContent);
    expect(window.document.body.classList.contains('dark-theme')).toBe(expectDark);
  });
});

it('the travel layout adds metadata for its own host and nothing to the page', () => {
  expect(TravelLayout({ children: 'page' })).toBe('page');
  expect(travelMetadata.metadataBase.href).toBe(`${travelUrl}/`);
});

it('robots.txt allows everything and points at the sitemap', () => {
  expect(robots()).toMatchObject({ rules: { allow: '/' }, sitemap: `${siteUrl}/sitemap.xml` });
});

it('sends the security headers on every path', async () => {
  const [{ source, headers }] = await nextConfig.headers();
  const byName = Object.fromEntries(headers.map(({ key, value }) => [key, value]));
  expect(source).toBe('/:path*');
  expect(byName).toMatchObject({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY' });
  expect(byName['Strict-Transport-Security']).toMatch(/max-age=\d{8}/);
  // report-only today; the policy itself has to survive the switch to enforcing
  const csp = byName['Content-Security-Policy'] ?? byName['Content-Security-Policy-Report-Only'];
  for (const directive of ["frame-ancestors 'none'", "base-uri 'self'", "object-src 'none'"]) expect(csp).toContain(directive);
});

// theme.js repeats colours from globals.css because share images can't read CSS variables.
describe('theme.js matches globals.css', () => {
  const css = readFileSync('app/globals.css', 'utf8');
  const block = (selector) => css.slice(css.indexOf(`${selector} {`)).split('}')[0];
  const token = (selector, key) => {
    const name = key.replace(/([A-Z]|\d+)/g, '-$1').toLowerCase();
    return block(selector).match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1].trim().toLowerCase();
  };

  it.each(Object.entries(comic))('%s', (key, value) => {
    expect(token(':root', key)).toBe(value);
  });

  it('dark paper, and both browser theme colours', () => {
    expect(token('body.dark-theme', 'paper')).toBe(comicDark.paper);
    expect(viewport.themeColor.map((entry) => entry.color)).toEqual([comic.paper, comicDark.paper]);
  });
});
