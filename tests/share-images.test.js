import { describe, expect, it } from 'vitest';
import { params } from './helpers';
import * as home from '@/opengraph-image';
import * as project from '@/projects/[slug]/opengraph-image';
import * as travel from '@/travel/opengraph-image';
import * as india from '@/travel/india/opengraph-image';
import * as city from '@/travel/[slug]/opengraph-image';
import { featuredProjects } from '@/data/profile';
import { places } from '@/data/travel';

// Draws the real PNGs. Satori throws on CSS it doesn't support, and that is what usually breaks here.
describe('share images', () => {
  it.each([
    ['home', home],
    ['travel map', travel],
    ['India map', india],
    ...featuredProjects.map(({ slug }) => [slug, project, params({ slug })]),
    ...places.map(({ slug }) => [slug, city, params({ slug })]),
  ])('%s is a 1200×630 PNG', async (_, route, props) => {
    const response = await route.default(props);
    const png = Buffer.from(await response.arrayBuffer());
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    expect(route.size).toEqual({ width: 1200, height: 630 });
    expect(route.alt).toBeTruthy();
  });

  it.each([['project', project, featuredProjects], ['city', city, places]])(
    'a %s card exists for each page, and only those',
    async (_, route, list) => {
      expect(route.generateStaticParams()).toEqual(list.map(({ slug }) => ({ slug })));
      expect(route.dynamicParams).toBe(false);
      expect((await route.default(params({ slug: 'nope' }))).status).toBe(404);
    },
  );
});
