const { defineConfig } = require('vite');
const { patchLogs, createOptimizerPlugin } = require('./scripts/vite-shared');

patchLogs();

module.exports = defineConfig({
  plugins: [createOptimizerPlugin({ shorten: false })],
  build: {
    reportCompressedSize: false,
    lib: { entry: 'src/spotlight.js', formats: ['iife'], name: 'Spotlight' },
    rollupOptions: {
      output: {
        entryFileNames: 'spotlight.min.js',
        extend: true,
      },
    },
  },
});
