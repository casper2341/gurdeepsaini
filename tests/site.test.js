import { existsSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { featuredProjects, getProject, profile, projects, routes, siteUrl } from '@/data/profile';
import { places, travelUrl } from '@/data/travel';
import { states } from '@/lib/india';
import sitemap from '@/sitemap';
import travelSitemap from '@/travel/sitemap';
import { GET as travelRobots } from '@/travel/robots.txt/route';
import nextConfig from '../next.config.mjs';

describe('yearsOfExperience', () => {
  afterEach(() => vi.useRealTimers());

  it.each([
    ['2026-01-15', 2],
    ['2026-02-15', 3],
  ])('on %s is %i', async (today, years) => {
    vi.useFakeTimers({ now: new Date(today), toFake: ['Date'] });
    vi.resetModules();
    expect((await import('@/data/profile')).yearsOfExperience).toBe(years);
  });
});

describe('profile data', () => {
  it('serves the resume it links to, and still redirects the old URL there', async () => {
    expect(existsSync(`public${profile.resume}`)).toBe(true);
    expect(await nextConfig.redirects()).toContainEqual({
      source: '/resume.pdf',
      destination: profile.resume,
      permanent: true,
    });
  });

  it('lists each project once, all linking to GitHub', () => {
    expect(new Set(projects.map((project) => project.href)).size).toBe(projects.length);
    for (const project of projects) expect(project.href).toMatch(/^https:\/\/github\.com\/casper2341\//);
  });

  it('finds write-ups by slug, and only for featured projects', () => {
    for (const project of featuredProjects) expect(getProject(project.slug)).toBe(project);
    expect(getProject(undefined)).toBeUndefined();
  });

  // Kept out on purpose; see the comments in profile.js.
  it('never carries a phone number', () => {
    expect(Object.keys(profile).filter((key) => /phone|mobile/i.test(key))).toEqual([]);
  });
});

describe('sitemaps', () => {
  it('lists every page and write-up', () => {
    expect(sitemap().map((entry) => entry.url)).toEqual([
      ...routes.map((route) => siteUrl + (route.href === '/' ? '' : route.href)),
      ...featuredProjects.map((project) => `${siteUrl}/projects/${project.slug}`),
    ]);
  });

  it('lists every city and state on the travel host', () => {
    expect(travelSitemap().map((entry) => entry.url).sort()).toEqual(
      [
        travelUrl,
        `${travelUrl}/india`,
        ...places.map((place) => `${travelUrl}/${place.slug}`),
        ...states.filter((state) => state.id).map((state) => `${travelUrl}/india/${state.slug}`),
      ].sort(),
    );
  });

  it('gives every URL a real date, never the build time', () => {
    for (const { url, lastModified } of [...sitemap(), ...travelSitemap()]) {
      expect(lastModified.toISOString(), url).toMatch(/T00:00:00\.000Z$/);
    }
  });

  it('is advertised by the travel robots.txt', async () => {
    expect(await travelRobots().text()).toContain(`Sitemap: ${travelUrl}/sitemap.xml`);
  });
});
