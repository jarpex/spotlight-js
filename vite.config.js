const { defineConfig } = require('vite');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const csso = require('csso');

// Filter noisy logs from Vite/Rollup to avoid duplicate size reporting
const patchLogs = () => {
  const shouldHide = (str) => {
    if (!str) return false;
    const clean = str.replace(/\x1b\[[0-9;]*m/g, '');
    return (
      /rendering chunks? \(\d+\)\.\.\./i.test(clean) ||
      (clean.includes('spotlight.min.js') && !clean.includes('gzip:'))
    );
  };

  const patchConsole = (method) => {
    if (!console[method]) return;
    const orig = console[method].bind(console);
    console[method] = (...args) => {
      const msg = args.map((a) => String(a)).join(' ');
      if (!shouldHide(msg)) orig(...args);
    };
  };

  const patchStream = (stream) => {
    if (!stream || !stream.write) return;
    const orig = stream.write.bind(stream);
    stream.write = (chunk, encoding, cb) => {
      const msg = chunk && chunk.toString ? chunk.toString() : String(chunk);
      if (shouldHide(msg)) {
        const callback = typeof encoding === 'function' ? encoding : cb;
        if (callback) callback();
        return true;
      }
      return orig(chunk, encoding, cb);
    };
  };

  patchConsole('log');
  patchConsole('info');
  patchStream(process.stdout);
  patchStream(process.stderr);
};

patchLogs();

const NO_AUTO_INIT_FLAG =
  process.argv.includes('--no-auto-init') ||
  process.env.SPOTLIGHT_NO_AUTO_INIT === '1';

const getBanner = () => {
  try {
    const src = fs.readFileSync(
      path.resolve(__dirname, 'src/spotlight.js'),
      'utf8',
    );
    const match = src.match(/\/\*![\s\S]*?\*\//);
    return match ? match[0] : '';
  } catch {
    return '';
  }
};

const transformers = {
  // Rename classes/IDs/CSS vars (spot-*) to short tokens (a, b, c...)
  shortenIds(code) {
    const idRegex = /(?<![\w-])spot-(?!light)[a-zA-Z0-9-]+/g;
    const ids = Array.from(new Set(code.match(idRegex) || [])).sort(
      (a, b) => b.length - a.length,
    );
    const map = new Map();
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

    ids.forEach((id, i) => {
      let res = '';
      let n = i;
      do {
        res = chars[n % chars.length] + res;
        n = Math.floor(n / chars.length) - 1;
      } while (n >= 0);
      map.set(id, res);
    });

    return code.replace(idRegex, (m) => map.get(m));
  },

  // Minify CSS returned by #getCSSContent()
  minifyCss(code) {
    return code.replace(
      /(#getCSSContent\(\)\s*\{\s*return\s*)`([\s\S]*?)`(\s*;)/,
      (m, prefix, css, suffix) => {
        try {
          const min = csso
            .minify(css)
            .css.replace(/\\/g, '\\\\')
            .replace(/`/g, '\\`');
          return `${prefix}\`${min}\`${suffix}`;
        } catch {
          return m;
        }
      },
    );
  },
};

function spotlightOptimizer() {
  const banner = getBanner();

  return {
    name: 'spotlight-optimizer',
    apply: 'build',
    enforce: 'post',
    transform(code, id) {
      if (!id.endsWith('src/spotlight.js')) return null;
      let out = code;

      if (NO_AUTO_INIT_FLAG) {
        out = out.replace(
          /\/\*__SPOTLIGHT_AUTO_INIT_START__\*\/[\s\S]*?\/\*__SPOTLIGHT_AUTO_INIT_END__\*\//g,
          '',
        );
      }

      out = transformers.shortenIds(out);
      out = transformers.minifyCss(out);
      return { code: out, map: null };
    },
    generateBundle(_, bundle) {
      Object.keys(bundle).forEach((fileName) => {
        if (!fileName.endsWith('spotlight.min.js')) return;
        const chunk = bundle[fileName];
        if (chunk.type !== 'chunk') return;

        // Avoid assigning undefined to window.Spotlight from IIFE wrapper without exports
        chunk.code = chunk.code.replace(
          /^var\s+Spotlight\s*=\s*\(\s*function\s*\(\)\s*\{/,
          '(function(){',
        );

        if (banner) chunk.code = `${banner}\n${chunk.code}`;

        try {
          const buf = Buffer.from(chunk.code);
          const size = (b) => (b ? `${(b / 1024).toFixed(1)} kB` : '0.0 kB');
          const gz = (b) => {
            try {
              return zlib.gzipSync(b).length;
            } catch {
              return 0;
            }
          };
          const br = (b) => {
            try {
              return zlib.brotliCompressSync(b).length;
            } catch {
              return 0;
            }
          };

          console.log(
            `dist/\x1b[36m${fileName}\x1b[0m  ` +
              `\x1b[38;5;15m${size(buf.length)} │ gzip: \x1b[1;30m${size(gz(buf))} \x1b[0m\x1b[38;5;15m│ \x1b[38;5;15mbrotli: \x1b[1;30m${size(br(buf))}\x1b[0m`,
          );
        } catch (err) {
          console.error('Error reporting bundle size:', err);
        }
      });
    },
  };
}

module.exports = defineConfig({
  plugins: [spotlightOptimizer()],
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
        booleans_as_integers: true,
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
