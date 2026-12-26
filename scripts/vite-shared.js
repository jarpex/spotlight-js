const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const csso = require('csso');

const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_FILE = path.join(ROOT_DIR, 'src', 'spotlight.js');

const NO_AUTO_INIT_FLAG =
  process.argv.includes('--no-auto-init') ||
  process.env.SPOTLIGHT_NO_AUTO_INIT === '1';

const patchLogs = () => {
  const shouldHide = (str) => {
    if (!str) {
      return false;
    }
    const clean = str.replace(/\x1b\[[0-9;]*m/g, '');
    return (
      /rendering chunks? \(\d+\)\.\.\./i.test(clean) ||
      (clean.includes('spotlight.min.js') && !clean.includes('gzip:'))
    );
  };

  const patchConsole = (method) => {
    if (!console[method]) {
      return;
    }
    const orig = console[method].bind(console);
    console[method] = (...args) => {
      if (!shouldHide(args.map((a) => String(a)).join(' '))) {
        orig(...args);
      }
    };
  };

  const patchStream = (stream) => {
    if (!stream || !stream.write) {
      return;
    }
    const orig = stream.write.bind(stream);
    stream.write = (chunk, encoding, cb) => {
      const msg = chunk && chunk.toString ? chunk.toString() : String(chunk);
      if (shouldHide(msg)) {
        const callback = typeof encoding === 'function' ? encoding : cb;
        if (callback) {
          callback();
        }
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

const getBanner = () => {
  try {
    const src = fs.readFileSync(SRC_FILE, 'utf8');
    const match = src.match(/\/\*![\s\S]*?\*\//);
    return match ? match[0] : '';
  } catch {
    return '';
  }
};

const shortenIds = (code) => {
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
};

const minifyCss = (code) =>
  code.replace(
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

const stripAutoInit = (code) =>
  NO_AUTO_INIT_FLAG
    ? code.replace(
        /\/\*__SPOTLIGHT_AUTO_INIT_START__\*\/[\s\S]*?\/\*__SPOTLIGHT_AUTO_INIT_END__\*\//g,
        '',
      )
    : code;

const formatSize = (bytes) =>
  bytes ? `${(bytes / 1024).toFixed(1)} kB` : '0.0 kB';

const measure = (fn, buf) => {
  try {
    return fn(buf).length;
  } catch {
    return 0;
  }
};

const reportBundleSize = (fileName, code) => {
  try {
    const buf = Buffer.from(code);
    console.log(
      `dist/\x1b[36m${fileName}\x1b[0m  ` +
        `\x1b[38;5;15m${formatSize(buf.length)} │ gzip: \x1b[1;30m${formatSize(measure(zlib.gzipSync, buf))} \x1b[0m\x1b[38;5;15m│ \x1b[38;5;15mbrotli: \x1b[1;30m${formatSize(measure(zlib.brotliCompressSync, buf))}\x1b[0m`,
    );
  } catch (err) {
    console.error('Error reporting bundle size:', err);
  }
};

const createOptimizerPlugin = ({ shorten = false } = {}) => {
  const banner = getBanner();

  return {
    name: 'spotlight-optimizer',
    apply: 'build',
    enforce: 'post',
    transform(code, id) {
      if (!id.endsWith('src/spotlight.js')) {
        return null;
      }
      let out = stripAutoInit(code);
      if (shorten) {
        out = shortenIds(out);
      }
      out = minifyCss(out);
      return { code: out, map: null };
    },
    generateBundle(_, bundle) {
      Object.keys(bundle).forEach((fileName) => {
        if (!fileName.endsWith('spotlight.min.js')) {
          return;
        }
        const chunk = bundle[fileName];
        if (chunk.type !== 'chunk') {
          return;
        }
        // Keep window.Spotlight intact if an IIFE wrapper assigns a global var.
        chunk.code = chunk.code.replace(
          /^var\s+Spotlight\s*=\s*\(\s*function\s*\(\)\s*\{/,
          '(function(){',
        );
        if (banner) {
          chunk.code = `${banner}\n${chunk.code}`;
        }
        reportBundleSize(fileName, chunk.code);
      });
    },
  };
};

module.exports = {
  patchLogs,
  createOptimizerPlugin,
};
