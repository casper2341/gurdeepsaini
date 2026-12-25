import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Run in a timezone behind UTC, whatever machine this is on. formatMonth has to print 'Feb 2023' for
// '2023-02' everywhere, and dropping its timeZone option only shows up west of Greenwich.
process.env.TZ = 'America/Los_Angeles';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@': path('./app'), // mirrors jsconfig.json
      // The real module throws outside a React Server build, which is its job. Next swaps in this
      // empty file for server code; do the same here.
      'server-only': path('./node_modules/server-only/empty.js'),
    },
  },
  // The app keeps JSX in .js files, which Vite doesn't expect by default.
  oxc: { include: /\.js$/, exclude: /node_modules/, lang: 'jsx', jsx: { runtime: 'automatic' } },
  test: {
    include: ['tests/**/*.test.js'],
    // Component tests opt into jsdom with a comment at the top of the file.
    environment: 'node',
    setupFiles: ['tests/setup.js'],
    // `npm run test:coverage`. scripts/ is left out: both files download boundary data as soon as they
    // are imported, so tests/maps.test.js checks the files they generate instead.
    coverage: { include: ['app/**/*.js', 'proxy.js', 'next.config.mjs'], reporter: ['text'] },
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
  },
});
