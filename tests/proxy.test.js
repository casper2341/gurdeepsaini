import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// proxy.js reads the environment when it's imported, so each test imports it fresh.
async function run(host, path, env = {}) {
  for (const [key, value] of Object.entries({ NODE_ENV: 'production', ...env })) vi.stubEnv(key, value);
  const { proxy } = await import('../proxy.js');
  const response = proxy(new NextRequest(`https://${host}${path}`, { headers: { host } }));
  const rewrite = response.headers.get('x-middleware-rewrite');
  return {
    status: response.status,
    location: response.headers.get('location'),
    rewrite: rewrite && new URL(rewrite).pathname + new URL(rewrite).search,
    passed: response.headers.get('x-middleware-next') === '1',
  };
}

const TRAVEL = 'travel.gurdeepsaini.com';
const MAIN = 'www.gurdeepsaini.com';

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv('NEXT_PUBLIC_TRAVEL_URL', '');
});

describe('travel host', () => {
  it.each([
    ['/', '/travel'],
    ['/bengaluru?c=lakes', '/travel/bengaluru?c=lakes'],
    ['/india/karnataka', '/travel/india/karnataka'],
    ['/sitemap.xml', '/travel/sitemap.xml'],
    ['/travels', '/travel/travels'], // only looks like the /travel prefix
  ])('rewrites %s to %s', async (path, expected) => {
    expect((await run(TRAVEL, path)).rewrite).toBe(expected);
  });

  it('does not add the prefix twice', async () => {
    expect((await run(TRAVEL, '/travel/bengaluru')).passed).toBe(true);
  });

  it('follows NEXT_PUBLIC_TRAVEL_URL', async () => {
    const env = { NEXT_PUBLIC_TRAVEL_URL: 'https://trips.example.com' };
    expect((await run('trips.example.com', '/', env)).rewrite).toBe('/travel');
  });
});

describe('main host', () => {
  it.each(['/', '/about', '/sitemap.xml', '/travels'])('leaves %s alone', async (path) => {
    expect((await run(MAIN, path)).passed).toBe(true);
  });

  it.each([
    ['/travel', `https://${TRAVEL}/`],
    ['/travel/bengaluru?c=lakes', `https://${TRAVEL}/bengaluru?c=lakes`],
  ])('permanently redirects %s to the travel host', async (path, location) => {
    expect(await run(MAIN, path)).toMatchObject({ status: 308, location });
  });

  it.each(['/travel//evil.com', '/travel///evil.com', '/travel/\\evil.com'])(
    'never redirects %s to another site',
    async (path) => {
      expect(new URL((await run(MAIN, path)).location).host).toBe(TRAVEL);
    },
  );
});

describe('travel.localhost', () => {
  it('serves the travel site in development', async () => {
    expect((await run('travel.localhost:3000', '/', { NODE_ENV: 'development' })).rewrite).toBe('/travel');
  });

  it('is not special in production', async () => {
    expect((await run('travel.localhost:3000', '/')).passed).toBe(true);
  });
});
