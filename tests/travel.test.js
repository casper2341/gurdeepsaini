import { describe, expect, it } from 'vitest';
import {
  adjacentPlaces,
  categories,
  formatMonth,
  getPlace,
  mapsHref,
  places,
  plural,
  spotsByCategory,
  statusLine,
  travelMetadata,
  validatePlaces,
} from '@/data/travel';

const place = (overrides = {}) => ({
  slug: 'jaipur',
  city: 'Jaipur',
  country: 'India',
  countryId: '356',
  coords: [75.7873, 26.9124],
  status: 'visited',
  since: '2024-11',
  updated: '2026-01-01',
  spots: [],
  ...overrides,
});
const withSpot = (spot, overrides) =>
  place({ spots: [{ name: 'Amber Fort', category: 'landmarks', ...spot }], ...overrides });

describe('validatePlaces', () => {
  it('accepts valid places', () => {
    expect(() => validatePlaces([place(), withSpot({ tags: ['fort'], rating: 5 })])).not.toThrow();
  });

  it.each([
    ['a slug that collides with a route', place({ slug: 'india' }), /reserved route/],
    ['a non-numeric country id', place({ countryId: 'IN' }), /countryId/],
    ['a numeric country id that lost its quotes', place({ countryId: 36 }), /countryId/],
    ['an unknown status', place({ status: 'been' }), /unknown status/],
    ['a missing updated date', place({ updated: undefined }), /'updated' date/],
    ['an impossible updated date', place({ updated: '2026-13-01' }), /'updated' date/],
    ['a misspelled spot field', withSpot({ tag: ['x'] }), /unknown field 'tag'/],
    ['an unknown spot category', withSpot({ category: 'forts' }), /unknown category/],
    ['tags that are not a list', withSpot({ tags: 'rooftop' }), /'tags'/],
    ['tags that are not strings', withSpot({ tags: [1] }), /'tags'/],
  ])('rejects %s', (_, bad, message) => {
    expect(() => validatePlaces([bad])).toThrow(message);
  });

  // The privacy rule: nothing may narrow down where Gurdeep lives now.
  describe.each(['residential', 'stays'])('a %s spot', (category) => {
    it('is rejected in the current home city', () => {
      const home = withSpot({ category }, { status: 'lived' });
      expect(() => validatePlaces([home])).toThrow(/current home city/);
    });

    it('is allowed once moved out, or in a city only visited', () => {
      const left = withSpot({ category }, { status: 'lived', until: '2025-01' });
      expect(() => validatePlaces([left, withSpot({ category })])).not.toThrow();
    });
  });
});

describe('statusLine', () => {
  it.each([
    [{ status: 'lived', since: '2023-02' }, 'Lived here since Feb 2023'],
    [{ status: 'lived', since: '2021-02', until: '2023-01' }, 'Lived here Feb 2021 – Jan 2023'],
    [{ status: 'visited', since: '2024-12' }, 'Visited in Dec 2024'],
    [{ status: 'transit', since: '2024-12' }, 'Passed through in Dec 2024'],
    [{ status: 'wishlist' }, 'On the wishlist'],
  ])('%o → %s', (input, expected) => {
    expect(statusLine(input)).toBe(expected);
  });
});

describe('formatMonth', () => {
  // vitest.config.mjs pins a timezone behind UTC, where a local-time format would say 'Dec 2022'
  it('does not slip a month in timezones behind UTC', () => {
    expect(new Date(2023, 0).getTimezoneOffset()).toBeGreaterThan(0);
    expect(formatMonth('2023-01')).toBe('Jan 2023');
  });
});

describe('spotsByCategory', () => {
  it('follows the order of `categories`, keeps spot order and drops empty groups', () => {
    const groups = spotsByCategory({
      spots: [
        { name: 'Museum', category: 'museums' },
        { name: 'Brewery A', category: 'breweries' },
        { name: 'Brewery B', category: 'breweries' },
      ],
    });
    expect(groups.map((group) => [group.id, group.spots.map((spot) => spot.name)])).toEqual([
      ['breweries', ['Brewery A', 'Brewery B']],
      ['museums', ['Museum']],
    ]);
  });
});

describe('mapsHref', () => {
  it('prefers an exact link', () => {
    expect(mapsHref({ name: 'Toit', mapUrl: 'https://maps.app.goo.gl/x' }, place())).toBe('https://maps.app.goo.gl/x');
  });

  it('otherwise searches for name, area and city, encoded', () => {
    const url = new URL(mapsHref({ name: 'Salt & Pepper', area: 'Amer' }, place()));
    expect(url.searchParams.get('query')).toBe('Salt & Pepper, Amer, Jaipur');
  });

  it('leaves out a missing area', () => {
    const url = new URL(mapsHref({ name: 'Amber Fort', area: null }, place()));
    expect(url.searchParams.get('query')).toBe('Amber Fort, Jaipur');
  });
});

describe('small helpers', () => {
  it('pluralises, including irregular words and zero', () => {
    expect([plural(1, 'spot'), plural(0, 'spot'), plural(2, 'city', 'cities')]).toEqual(['1 spot', '0 spots', '2 cities']);
  });

  it('looks places up by slug', () => {
    expect(getPlace(places[0].slug)).toBe(places[0]);
    expect(getPlace('nope')).toBeUndefined();
  });

  it('has no previous place before the first, and no next after the last', () => {
    expect(adjacentPlaces(places[0].slug).prev).toBeNull();
    expect(adjacentPlaces(places.at(-1).slug).next).toBeNull();
  });

  it('points the canonical and og:url at the same path', () => {
    const metadata = travelMetadata({ title: 'T', description: 'D', path: '/india' });
    expect(metadata.alternates.canonical).toBe('/india');
    expect(metadata.openGraph.url).toBe('/india');
  });
});

it('uses each slug and category id once', () => {
  for (const ids of [places.map((p) => p.slug), categories.map((c) => c.id)]) {
    expect(new Set(ids).size).toBe(ids.length);
  }
});
