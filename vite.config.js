const { defineConfig } = require('vite');
const { patchLogs, createOptimizerPlugin } = require('./scripts/vite-shared');

patchLogs();

module.exports = defineConfig({
  plugins: [createOptimizerPlugin({ shorten: true })],
  build: {
    reportCompressedSize: false,
    lib: { entry: 'src/spotlight.js', formats: ['iife'], name: 'Spotlight' },
    minify: 'terser',
    terserOptions: {
      compress: {
        passes: 10,
        unsafe: true,
        unsafe_arrows: true,
        toplevel: false,
        pure_getters: true,
        collapse_vars: true,
        reduce_vars: true,
        sequences: true,
        drop_console: true,
        drop_debugger: true,
        // Keep WebIDL options like willReadFrequently as booleans for Chrome.
        booleans_as_integers: false,
      },
      mangle: {
        properties: { regex: /^_/ },
        toplevel: false,
        keep_classnames: false,
        keep_fnames: false,
      },
    },
    rollupOptions: {
      output: {
        entryFileNames: 'spotlight.min.js',
        extend: true,
      },
    },
  },
});
