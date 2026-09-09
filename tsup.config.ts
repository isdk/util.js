import { defineConfig } from 'tsup'

export default defineConfig([
  // Node.js build
  {
    entry: ['src/index.ts'],
    format: ['cjs', 'esm'],
    // Use the release config so test files are not typechecked/bundled
    tsconfig: 'tsconfig.build.json',
    shims: true,
    // splitting: true,
    // sourcemap: true,
    // clean: true,
    minify: 'terser',
    terserOptions: {
      // compress: {
      //   drop_console: true,
      //   drop_debugger: true,
      // },
      // https://terser.org/docs/options/#mangle-options
      mangle: {
        properties: {
          regex: /^_[$]/,
          // "undeclared": true, // Mangle those names when they are accessed as properties of known top level variables but their declarations are never found in input code.
        },
        toplevel: true,
        reserved: [
          // # expected names in web-extension content
          'WeakSet',
          'Set',
          // # expected names in 3rd-party extensions' contents
          'requestIdleCallback',
          // # content global names:
          'browser',
        ],
      },
    },
  },
  // Browser build (only browser-compatible modules)
  {
    entry: ['src/browser.ts'],
    format: ['cjs', 'esm'],
    // Use the release config so test files are not typechecked/bundled
    tsconfig: 'tsconfig.build.json',
    platform: 'browser',
    // Bundle all dependencies so the output is self-contained in the browser
    noExternal: [/(.*)/],
    // no need for Node.js shims in browser build
    shims: false,
    splitting: false,
    // sourcemap: true,
    // clean: true,
    minify: 'terser',
    terserOptions: {
      mangle: {
        toplevel: true,
        reserved: [
          'WeakSet',
          'Set',
          'requestIdleCallback',
          'browser',
        ],
      },
    },
  },
])
