import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { countries, isInCountry, MAP_HEIGHT, MAP_WIDTH, project } from '@/lib/world';
import { displayName, getState, INDIA_SIZE, projectIndia, stateIdForCoords, states, toSlug } from '@/lib/india';
import { districtCount, getStateMap, hasDistricts } from '@/lib/india-districts';
import { groupByKey } from '@/lib/india-places';

const BENGALURU = [77.5946, 12.9716];
const stateAt = (coords) => states.find((state) => state.id && state.id === stateIdForCoords(coords))?.name;
const named = states.filter((state) => state.id);

// Every slug is a live, indexed URL (/india/<slug>). If this fails, a page moved: add a redirect.
const STATE_SLUGS = [
  'andaman-and-nicobar',
  'andhra-pradesh',
  'arunachal-pradesh',
  'assam',
  'bihar',
  'chandigarh',
  'chhattisgarh',
  'dadra-and-nagar-haveli-and-daman-and-diu',
  'delhi',
  'goa',
  'gujarat',
  'haryana',
  'himachal-pradesh',
  'jammu-and-kashmir',
  'jharkhand',
  'karnataka',
  'kerala',
  'ladakh',
  'lakshadweep',
  'madhya-pradesh',
  'maharashtra',
  'manipur',
  'meghalaya',
  'mizoram',
  'nagaland',
  'odisha',
  'puducherry',
  'punjab',
  'rajasthan',
  'sikkim',
  'tamil-nadu',
  'telangana',
  'tripura',
  'uttar-pradesh',
  'uttarakhand',
  'west-bengal',
];

describe('states', () => {
  it('keeps every published URL', () => {
    expect(named.map((state) => state.slug)).toEqual(STATE_SLUGS);
  });

  it('gives the disputed slivers a shape but no name, slug or page', () => {
    const unnamed = states.filter((state) => !state.id);
    expect(unnamed).toHaveLength(1);
    expect(unnamed[0]).toMatchObject({ name: null, slug: null });
    expect(unnamed[0].d).toMatch(/^M/);
    expect(getState(null)).toBeUndefined();
  });
});

describe('stateIdForCoords', () => {
  it.each([
    ['Bengaluru', BENGALURU, 'Karnataka'],
    ['Leh', [77.5771, 34.1526], 'Ladakh'],
    // The cape itself sits just outside every simplified outline, so this one exercises the
    // nearest-vertex fallback; nearest by centroid would say Kerala.
    ['Kanyakumari', [77.55, 8.078], 'Tamil Nadu'],
  ])('puts %s in the right state', (_, coords, expected) => {
    expect(stateAt(coords)).toBe(expected);
  });

  it.each([
    ['the Bay of Bengal', [88, 15]],
    ['swapped [lat, lng]', [...BENGALURU].reverse()],
  ])('finds no state for %s', (_, coords) => {
    expect(stateIdForCoords(coords)).toBeNull();
  });
});

describe('names and slugs', () => {
  it.each([
    ['JAMMU AND KASHMIR', 'Jammu and Kashmir', 'jammu-and-kashmir'],
    ['ANDAMAN & NICOBAR', 'Andaman & Nicobar', 'andaman-and-nicobar'],
    ['THE NILGIRIS', 'The Nilgiris', 'the-nilgiris'],
    ['DISPUTED (RATLAM & MANDSAUR)', 'Disputed (Ratlam & Mandsaur)', 'disputed-ratlam-and-mandsaur'],
    ['AHMADABAD', 'Ahmedabad', 'ahmedabad'],
    ['BADGAM', 'Budgam', 'budgam'],
    ['SHUPIYAN', 'Shopian', 'shopian'],
    ['PUNCH', 'Poonch', 'poonch'],
    ['BARAMULA', 'Baramulla', 'baramulla'],
  ])('%s → %s → %s', (source, name, slug) => {
    expect(displayName(source)).toBe(name);
    expect(toSlug(name)).toBe(slug);
  });
});

describe('districts', () => {
  it('has exactly one boundary file per state', () => {
    const files = readdirSync('app/lib/districts').filter((file) => file !== 'manifest.json');
    expect(files.sort()).toEqual(named.map((state) => `${state.id}.json`).sort());
  });

  it.each(named.map((state) => [state.name, state.id]))('%s matches the manifest and fits its frame', async (_, id) => {
    const map = await getStateMap(id);
    expect(map.districts).toHaveLength(districtCount(id));
    expect(map.districts.every((district) => district.name && district.d?.startsWith('M'))).toBe(true);
    expect(Math.max(map.width, map.height)).toBeLessThanOrEqual(1002); // 1000, plus rounding up
    expect(['top-left', 'top-right', 'bottom-left', 'bottom-right']).toContain(map.corner);
  });

  it('finds the district a city is in', async () => {
    const map = await getStateMap(stateIdForCoords(BENGALURU));
    const id = map.districtIdForCoords(BENGALURU);
    expect(map.districts.find((district) => district.id === id).name).toMatch(/^Bengaluru/);
    expect(map.districtIdForCoords([88, 15])).toBeNull();
  });

  it('fails loudly for a state that does not exist', async () => {
    expect(hasDistricts('999')).toBe(false);
    expect(() => districtCount('999')).toThrow(/no district data/);
    await expect(getStateMap('999')).rejects.toThrow(/no district data/);
  });
});

describe('world map', () => {
  it('draws every country, each with its own id', () => {
    expect(countries.every((country) => country.d?.startsWith('M'))).toBe(true);
    expect(new Set(countries.map((country) => country.id)).size).toBe(countries.length);
  });

  it('knows which country a point is in', () => {
    expect(isInCountry('356', BENGALURU)).toBe(true);
    expect(isInCountry('356', [...BENGALURU].reverse())).toBe(false);
    expect(isInCountry('999', BENGALURU)).toBe(false);
  });

  // India's official border: Gilgit and Aksai Chin are inside it, on both maps.
  it.each([['Gilgit', [74.3, 35.9]], ['Aksai Chin', [79.5, 35.2]]])('shows %s as India on both maps', (_, coords) => {
    expect(isInCountry('356', coords)).toBe(true);
    expect(stateAt(coords)).toBe('Ladakh');
  });
});

it('projects Bengaluru inside both maps, south of Leh', () => {
  const world = project(BENGALURU);
  const india = projectIndia(BENGALURU);
  expect(world.x > 0 && world.x < MAP_WIDTH && world.y > 0 && world.y < MAP_HEIGHT).toBe(true);
  expect(india.x > 0 && india.x < INDIA_SIZE.width && india.y > 0 && india.y < INDIA_SIZE.height).toBe(true);
  expect(india.y).toBeGreaterThan(projectIndia([77.5771, 34.1526]).y);
});

it('groupByKey collects places, adds up spots and skips places with no key', () => {
  const a = { spots: [1, 2] };
  const b = { spots: [3] };
  const lost = { spots: [4] };
  const grouped = groupByKey([a, b, lost], (place) => (place === lost ? null : 'x'));
  expect([...grouped]).toEqual([['x', { places: [a, b], spots: 3 }]]);
});
