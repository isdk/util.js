import { defineConfig } from 'vite'

export default defineConfig({
  test: {
    testTimeout: 80000,
    globals: true,
    // Exclude the Playwright smoke test from vitest discovery
    // (include the standard excludes since vitest replaces rather than merges them)
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/cypress/**',
      '**/.{idea,git,cache,output,temp}/**',
      '**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,tsup,build,eslint,prettier}.config.*',
      'test/browser-smoke.spec.mjs',
      'test/**/*.spec.mjs',
    ],
  },
})
