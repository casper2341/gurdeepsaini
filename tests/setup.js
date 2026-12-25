import { afterEach, beforeEach, vi } from 'vitest';

// Browser APIs jsdom doesn't implement. Skipped for the tests that run in plain Node.
if (typeof window !== 'undefined') {
  const { cleanup } = await import('@testing-library/react');

  beforeEach(() => {
    window.matchMedia = vi.fn(() => ({ matches: false }));
    window.localStorage.clear();
    document.body.className = '';
  });
  afterEach(cleanup);
}
