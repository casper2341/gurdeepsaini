import { existsSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { jsonLdIn, params, renderHtml } from './helpers';
import Home from '@/page';
import NotFound, { metadata as notFoundMetadata } from '@/not-found';
import About, { metadata as aboutMetadata } from '@/about/page';
import Contact, { metadata as contactMetadata } from '@/contact/page';
import Experience, { metadata as experienceMetadata } from '@/experience/page';
import Projects, { metadata as projectsMetadata } from '@/projects/page';
import * as projectRoute from '@/projects/[slug]/page';
import TravelMap from '@/travel/page';
import India, { metadata as indiaMetadata } from '@/travel/india/page';
import * as stateRoute from '@/travel/india/[state]/page';
import * as cityRoute from '@/travel/[slug]/page';
import { experience, featuredProjects, profile, projects, routes, siteUrl, skills, stats } from '@/data/profile';
import { places, travelUrl } from '@/data/travel';
import { states } from '@/lib/india';
import { countries } from '@/lib/world';
import { districtCount } from '@/lib/india-districts';

vi.mock('next/navigation', async (original) => ({ ...(await original()), usePathname: () => '/' }));

const named = states.filter((state) => state.id);
const cities = places.map((place) => place.slug);

const portfolioPages = [
  ['/', () => <Home />],
  ['/about', () => <About />],
  ['/experience', () => <Experience />],
  ['/projects', () => <Projects />],
  ['/contact', () => <Contact />],
  ...featuredProjects.map(({ slug }) => [`/projects/${slug}`, () => projectRoute.default(params({ slug }))]),
];
const travelPages = [
  ['/', () => <TravelMap />],
  ['/india', () => <India />],
  ...cities.map((slug) => [`/${slug}`, () => cityRoute.default(params({ slug }))]),
  ...named.map(({ slug }) => [`/india/${slug}`, () => stateRoute.default(params({ state: slug }))]),
];

// Rules every page has to meet, whatever is on it.
describe.each([
  ['portfolio', portfolioPages],
  ['travel', travelPages],
])('every %s page', (_, pages) => {
  const known = new Set(pages.map(([path]) => path));

  it.each(pages)('%s is well formed', async (path, page) => {
    const document = await renderHtml(await page());

    expect(document.querySelectorAll('h1')).toHaveLength(1);
    expect(document.querySelector('h1').textContent.trim()).not.toBe('');
    expect(document.querySelectorAll('main')).toHaveLength(1);

    const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const link of document.querySelectorAll('a')) {
      const href = link.getAttribute('href');
      const name = link.getAttribute('aria-label') ?? link.textContent.trim();
      expect(name, `link to ${href} has no name`).not.toBe('');
      if (link.target === '_blank') expect(link.rel, href).toContain('noreferrer');
      if (!href.startsWith('/')) {
        expect(href).toMatch(/^(https:\/\/|mailto:)/);
      } else if (!existsSync(`public${href}`) || href === '/') {
        expect(known, `${path} links to a page that doesn't exist: ${href}`).toContain(href.split('#')[0]);
      }
    }
    for (const button of document.querySelectorAll('button')) {
      expect(button.getAttribute('aria-label') ?? button.textContent.trim()).not.toBe('');
    }
    for (const entry of jsonLdIn(document)) expect(entry['@context']).toBe('https://schema.org');
  });
});

it.each(portfolioPages)('%s links to the travel site from the header and the menu', async (_, page) => {
  const document = await renderHtml(await page());
  for (const nav of ['Primary', 'Mobile']) {
    expect(document.querySelector(`nav[aria-label="${nav}"] a[href="${travelUrl}"]`), nav).not.toBeNull();
  }
});

// One file serves both hosts, so a relative link other than '/' would be broken on one of them.
it('the 404 page only has links that work on both sites', async () => {
  const document = await renderHtml(<NotFound />);
  expect(document.querySelectorAll('h1')).toHaveLength(1);
  const hrefs = [...document.querySelectorAll('a')].map((link) => link.getAttribute('href'));
  expect(hrefs.filter((href) => href.startsWith('/')).every((href) => href === '/')).toBe(true);
  expect(hrefs).toEqual(expect.arrayContaining(['/', siteUrl, travelUrl]));
  expect(notFoundMetadata.alternates.canonical).toBeNull();
  expect(notFoundMetadata.robots.index).toBe(false);
});

it('covers every route in the nav', () => {
  const paths = portfolioPages.map(([path]) => path);
  for (const route of routes) expect(paths).toContain(route.href);
});

describe('portfolio content', () => {
  it('home: the h1 says who and what, and every stat and featured project is there', async () => {
    const document = await renderHtml(<Home />);
    const label = document.querySelector('h1').getAttribute('aria-label');
    for (const part of [profile.name, profile.role, profile.company]) expect(label).toContain(part);
    for (const stat of stats) expect(document.body.textContent).toContain(stat.value);
    for (const { slug } of featuredProjects) {
      expect(document.querySelector(`a[href="/projects/${slug}"]`)).not.toBeNull();
    }
  });

  it('about: lists every skill', async () => {
    const chips = [...(await renderHtml(<About />)).querySelectorAll('.skill-card .chip')].map((chip) => chip.textContent);
    expect(chips).toEqual(skills.flatMap((group) => group.items));
  });

  it('experience: shows every role, and the Play Store link once', async () => {
    const document = await renderHtml(<Experience />);
    const roles = [...document.querySelectorAll('.timeline-item h3')].map((heading) => heading.textContent);
    expect(roles).toEqual(experience.map((job) => job.role));
    expect(document.querySelectorAll('a[href^="https://play.google.com/"]')).toHaveLength(1);
  });

  it('projects: shows each project once, featured ones first', async () => {
    const titles = [...(await renderHtml(<Projects />)).querySelectorAll('.project-card h3')].map((h) => h.textContent);
    expect(titles).toHaveLength(projects.length);
    expect(titles.slice(0, featuredProjects.length)).toEqual(featuredProjects.map((project) => project.title));
  });

  it('contact: the wrapped email still reads and copies as the whole address', async () => {
    const document = await renderHtml(<Contact />);
    const card = document.querySelector(`.contact-card[href="mailto:${profile.email}"]`);
    expect(card.querySelector('.contact-value').textContent).toBe(profile.email);
    expect(document.querySelector(`.contact-card[href="${profile.resume}"]`).target).toBe('_blank');
  });

  it.each([
    ['/about', aboutMetadata],
    ['/contact', contactMetadata],
    ['/experience', experienceMetadata],
    ['/projects', projectsMetadata],
  ])('%s is its own canonical page', (path, metadata) => {
    expect(metadata.alternates.canonical).toBe(path);
    expect(metadata.title && metadata.description).toBeTruthy();
  });
});

describe('project write-ups', () => {
  it('are generated for exactly the featured projects', () => {
    expect(projectRoute.generateStaticParams()).toEqual(featuredProjects.map(({ slug }) => ({ slug })));
    expect(projectRoute.dynamicParams).toBe(false);
  });

  it.each(featuredProjects.map((project) => [project.slug, project]))('%s', async (slug, project) => {
    const metadata = await projectRoute.generateMetadata(params({ slug }));
    expect(metadata.alternates.canonical).toBe(`/projects/${slug}`);
    expect(metadata.openGraph.title).toContain(project.title);

    const document = await renderHtml(await projectRoute.default(params({ slug })));
    const headings = [...document.querySelectorAll('.writeup h2')].map((heading) => heading.textContent);
    expect(headings.includes('Status')).toBe(Boolean(project.writeup.status));
    const source = jsonLdIn(document).find((entry) => entry['@type'] === 'SoftwareSourceCode');
    expect(source).toMatchObject({ codeRepository: project.href, url: `${siteUrl}/projects/${slug}` });
  });
});

describe('travel content', () => {
  it('draws the world, with India as a link and a pin per place', async () => {
    const document = await renderHtml(<TravelMap />);
    expect(document.querySelectorAll('path.country')).toHaveLength(countries.length);
    expect(document.querySelector('.map-region').getAttribute('href')).toBe('/india');
    expect([...document.querySelectorAll('.map-pin')].map((pin) => pin.getAttribute('href'))).toEqual(cities.map((slug) => `/${slug}`));
    // everything on the map also exists as a plain link
    for (const slug of cities) expect(document.querySelector(`#places a[href="/${slug}"]`)).not.toBeNull();
  });

  it('draws India with all 36 states linked, on the map and in the list', async () => {
    const document = await renderHtml(<India />);
    const expected = named.map((state) => `/india/${state.slug}`);
    const hrefs = (selector) => [...document.querySelectorAll(selector)].map((link) => link.getAttribute('href'));
    expect(expected).toHaveLength(36);
    expect(hrefs('.map-region')).toEqual(expected);
    expect(hrefs('#states a')).toEqual(expected);
    expect(indiaMetadata.alternates.canonical).toBe('/india');
  });

  it.each(named.map((state) => [state.slug, state]))('/india/%s draws and lists every district', async (slug, state) => {
    const document = await renderHtml(await stateRoute.default(params({ state: slug })));
    expect(document.querySelectorAll('path.district')).toHaveLength(districtCount(state.id));
    expect(document.querySelectorAll('#districts li')).toHaveLength(districtCount(state.id));
    const metadata = await stateRoute.generateMetadata(params({ state: slug }));
    expect(metadata.alternates.canonical).toBe(`/india/${slug}`);
    expect(metadata.description).toContain(`${districtCount(state.id)} district`);
    // no opengraph-image.js beside this page, so it has to name one or be shared without a picture
    expect(metadata.openGraph.images).toMatchObject([{ url: '/india/opengraph-image', width: 1200, height: 630 }]);
  });

  it('marks Karnataka and its district as visited, with the city guide linked', async () => {
    const document = await renderHtml(await stateRoute.default(params({ state: 'karnataka' })));
    // "contains" rather than "is exactly", so adding another Karnataka city doesn't break this
    const visited = [...document.querySelectorAll('path.district.is-visited')].map((path) => path.dataset.title);
    expect(visited).toContain('Bengaluru Urban');
    expect(visited.length).toBeLessThan(document.querySelectorAll('path.district').length);
    expect([...document.querySelectorAll('#districts .is-visited')].map((item) => item.textContent).sort()).toEqual(visited.sort());
    expect([...document.querySelectorAll('#cities a')].map((link) => link.getAttribute('href'))).toContain('/bengaluru');
  });

  it('gives a city page its spots, breadcrumb and structured data', async () => {
    const [place] = places;
    const document = await renderHtml(await cityRoute.default(params({ slug: place.slug })));
    expect(document.querySelectorAll('.spot-card')).toHaveLength(place.spots.length);
    const [breadcrumb, list] = jsonLdIn(document);
    expect(breadcrumb.itemListElement.at(-1).item).toBe(`${travelUrl}/${place.slug}`);
    expect(list.numberOfItems).toBe(place.spots.length);
    expect(list.itemListElement).toHaveLength(place.spots.length);
    expect((await cityRoute.generateMetadata(params({ slug: place.slug }))).alternates.canonical).toBe(`/${place.slug}`);
  });

  it('generates exactly the known cities and states', () => {
    expect(cityRoute.generateStaticParams()).toEqual(cities.map((slug) => ({ slug })));
    expect(stateRoute.generateStaticParams()).toEqual(named.map(({ slug }) => ({ state: slug })));
    expect([cityRoute.dynamicParams, stateRoute.dynamicParams]).toEqual([false, false]);
  });
});

it.each([
  ['project', projectRoute, { slug: 'nope' }],
  ['city', cityRoute, { slug: 'nope' }],
  ['state', stateRoute, { state: 'nope' }],
])('an unknown %s is a 404', async (_, route, values) => {
  await expect(route.default(params(values))).rejects.toMatchObject({ digest: expect.stringContaining('404') });
  expect(await route.generateMetadata(params(values))).toEqual({});
});

// The live data has one city, so the cases that need more get made-up places.
describe('with other places', () => {
  const make = (overrides) => ({ country: 'India', countryId: '356', status: 'visited', updated: '2026-01-01', spots: [], ...overrides });
  const jaipur = make({ slug: 'jaipur', city: 'Jaipur', coords: [75.7873, 26.9124], status: 'wishlist' });
  const mumbai = make({ slug: 'mumbai', city: 'Mumbai', coords: [72.8777, 19.076] });

  async function withPlaces(list) {
    vi.resetModules();
    vi.doMock('@/data/travel', async (original) => ({
      ...(await original()),
      places: list,
      getPlace: (slug) => list.find((place) => place.slug === slug),
      adjacentPlaces: () => ({ prev: jaipur, next: mumbai }),
    }));
  }
  beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}));
  afterEach(() => {
    vi.doUnmock('@/data/travel');
    vi.resetModules();
  });

  it('a wishlist city gets a pin, but its state does not count as visited', async () => {
    await withPlaces([jaipur, mumbai]);
    const { default: Page } = await import('@/travel/india/page');
    const document = await renderHtml(<Page />);
    expect(document.querySelectorAll('.map-pin')).toHaveLength(2);
    expect([...document.querySelectorAll('#visited h3')].map((heading) => heading.textContent)).toEqual(['Maharashtra']);
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('a city without spots says so, and links to its neighbours', async () => {
    await withPlaces([mumbai]);
    const { default: page } = await import('@/travel/[slug]/page');
    const document = await renderHtml(await page(params({ slug: 'mumbai' })));
    expect(document.querySelector('.city-body').textContent).toBe('No spots written up for Mumbai yet.');
    expect([...document.querySelectorAll('.city-steps a')].map((link) => link.getAttribute('href'))).toEqual(['/jaipur', '/mumbai']);
  });

  it('warns when a city has its coordinates the wrong way round', async () => {
    await withPlaces([{ ...mumbai, coords: [...mumbai.coords].reverse() }]);
    await import('@/components/travel/world-map');
    await import('@/lib/india-places');
    expect(console.warn).toHaveBeenCalledTimes(2);
    expect(console.warn.mock.calls.flat().join()).toMatch(/not inside country 356.*not inside or near any state/s);
  });
});
