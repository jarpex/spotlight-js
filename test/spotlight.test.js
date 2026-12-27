const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { execSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_CODE = fs.readFileSync(
  path.join(ROOT_DIR, 'src', 'spotlight.js'),
  'utf8',
);
const DIST_FILE = path.join(ROOT_DIR, 'dist', 'spotlight.min.js');

function createMockEnv({ width = 1000, height = 800, mac = true } = {}) {
  let nowMs = 1000;
  let nextTimerId = 1;
  let nextRafId = 1;
  const timers = new Map();
  const rafs = new Map();
  const docListeners = new Map();
  const winListeners = new Map();

  const makeClassList = (el) => {
    const set = new Set();
    const sync = () => {
      el.className = Array.from(set).join(' ');
    };
    return {
      add: (...cls) => {
        cls.forEach((c) => c && set.add(c));
        sync();
      },
      remove: (...cls) => {
        cls.forEach((c) => set.delete(c));
        sync();
      },
      contains: (c) => set.has(c),
      _reset: (str) => {
        set.clear();
        String(str || '')
          .split(/\s+/)
          .filter(Boolean)
          .forEach((c) => set.add(c));
      },
    };
  };

  const makeStyle = () => {
    const custom = new Map();
    return new Proxy(
      {},
      {
        get: (t, k) => {
          if (k === 'setProperty') {
            return (p, v) => custom.set(p, String(v));
          }
          if (k === 'removeProperty') {
            return (p) => custom.delete(p);
          }
          if (k === 'getPropertyValue') {
            return (p) => custom.get(p) || '';
          }
          return k in t ? t[k] : '';
        },
        set: (t, k, v) => {
          t[k] = String(v);
          return true;
        },
      },
    );
  };

  const matchesSimple = (el, sel) => {
    if (!el || el.nodeType !== 1) {
      return false;
    }
    return sel
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .some((part) => {
        if (part.startsWith('.')) {
          return el.classList.contains(part.slice(1));
        }
        if (part.startsWith('#')) {
          return el.id === part.slice(1);
        }
        if (part.includes(':not(')) {
          return false;
        }
        return (el.tagName || '').toLowerCase() === part.toLowerCase();
      });
  };

  const createEl = (tag) => {
    const listeners = new Map();
    const attrs = new Map();
    const el = {
      nodeType: 1,
      tagName: String(tag).toUpperCase(),
      children: [],
      childNodes: [],
      parentNode: null,
      parentElement: null,
      dataset: {},
      style: makeStyle(),
      className: '',
      id: '',
      _text: '',
      naturalWidth: 0,
      naturalHeight: 0,
      complete: false,
      width: 0,
      height: 0,
      _rect: {
        left: 20,
        top: 200,
        width: 150,
        height: 75,
        right: 170,
        bottom: 275,
      },
      _computedStyle: {
        borderRadius: '0px',
        objectFit: 'cover',
        objectPosition: 'center center',
        filter: 'none',
        display: 'block',
      },
      _listeners: listeners,
      get textContent() {
        return el._text;
      },
      set textContent(v) {
        el._text = String(v);
      },
      get src() {
        return attrs.get('src') || '';
      },
      set src(v) {
        attrs.set('src', String(v));
        el.complete = true;
        if (String(v).endsWith('.svg')) {
          el.naturalWidth = 0;
          el.naturalHeight = 0;
        } else {
          el.naturalWidth = 1000;
          el.naturalHeight = 500;
        }
        if (typeof el.onload === 'function') {
          const fn = el.onload;
          el.onload = null;
          fn();
        }
      },
      get currentSrc() {
        return attrs.get('src') || '';
      },
      setAttribute(k, v) {
        attrs.set(k, String(v));
        if (k === 'id') {
          el.id = String(v);
        }
        if (k === 'class') {
          el.className = String(v);
          el.classList._reset(v);
        }
      },
      getAttribute(k) {
        return attrs.has(k) ? attrs.get(k) : null;
      },
      removeAttribute(k) {
        if (k === 'id') {
          el.id = '';
        }
        attrs.delete(k);
      },
      hasAttribute(k) {
        return attrs.has(k);
      },
      appendChild(child) {
        el.childNodes.push(child);
        if (child.nodeType === 1) {
          el.children.push(child);
          child.parentNode = el;
          child.parentElement = el;
        }
        return child;
      },
      removeChild(child) {
        el.childNodes = el.childNodes.filter((c) => c !== child);
        el.children = el.children.filter((c) => c !== child);
        child.parentNode = null;
        child.parentElement = null;
      },
      remove() {
        if (el.parentNode) {
          el.parentNode.removeChild(el);
        }
      },
      cloneNode() {
        return createEl(el.tagName);
      },
      addEventListener(type, fn, opts) {
        if (!listeners.has(type)) {
          listeners.set(type, []);
        }
        listeners.get(type).push({ fn, opts });
        if (opts && opts.signal) {
          opts.signal.addEventListener('abort', () =>
            el.removeEventListener(type, fn),
          );
        }
      },
      removeEventListener(type, fn) {
        if (listeners.has(type)) {
          listeners.set(
            type,
            listeners.get(type).filter((entry) => entry.fn !== fn),
          );
        }
      },
      dispatchEvent(ev) {
        ev.target = ev.target || el;
        let cur = el;
        while (cur) {
          const list = cur._listeners
            ? (cur._listeners.get(ev.type) || []).slice()
            : [];
          for (const entry of list) {
            entry.fn.call(cur, ev);
            if (ev._stopped) {
              return;
            }
          }
          cur = cur.parentNode;
        }
      },
      getBoundingClientRect() {
        return { ...el._rect };
      },
      matches(sel) {
        return matchesSimple(el, sel);
      },
      closest(sel) {
        let cur = el;
        while (cur && cur.nodeType === 1) {
          if (matchesSimple(cur, sel)) {
            return cur;
          }
          cur = cur.parentElement;
        }
        return null;
      },
      querySelector(sel) {
        return el.querySelectorAll(sel)[0] || null;
      },
      querySelectorAll(sel) {
        const res = [];
        const walk = (node) => {
          for (const ch of node.children) {
            if (matchesSimple(ch, sel)) {
              res.push(ch);
            }
            walk(ch);
          }
        };
        walk(el);
        return res;
      },
      focus() {
        doc.activeElement = el;
      },
      setPointerCapture() {},
      releasePointerCapture() {},
    };
    el.classList = makeClassList(el);
    return el;
  };

  const html = createEl('html');
  const head = createEl('head');
  const body = createEl('body');
  html.appendChild(head);
  html.appendChild(body);

  const doc = {
    documentElement: html,
    head,
    body,
    activeElement: body,
    fullscreenElement: null,
    _listeners: docListeners,
    createElement: createEl,
    createElementNS: (_ns, tag) => createEl(tag),
    createTextNode: (txt) => ({ nodeType: 3, textContent: String(txt) }),
    getElementById: (id) => html.querySelectorAll(`#${id}`)[0] || null,
    querySelector: (sel) => html.querySelector(sel),
    querySelectorAll: (sel) => html.querySelectorAll(sel),
    addEventListener(type, fn, opts) {
      if (!docListeners.has(type)) {
        docListeners.set(type, []);
      }
      docListeners.get(type).push({ fn, opts });
    },
    removeEventListener(type, fn) {
      if (docListeners.has(type)) {
        docListeners.set(
          type,
          docListeners.get(type).filter((entry) => entry.fn !== fn),
        );
      }
    },
  };
  html.parentNode = doc;

  const lsMap = new Map([['spotlight-natural-scrolling', 'false']]);

  class MockImage {
    constructor() {
      this.naturalWidth = 1000;
      this.naturalHeight = 500;
      this.complete = true;
    }
    set src(_v) {
      if (typeof this.onload === 'function') {
        this.onload();
      }
    }
    decode() {
      return Promise.resolve();
    }
  }

  class MockResizeObserver {
    constructor(cb) {
      this.cb = cb;
      MockResizeObserver.instances.push(this);
    }
    observe(target) {
      this.target = target;
    }
    disconnect() {}
    trigger() {
      this.cb([{ target: this.target }]);
    }
  }
  MockResizeObserver.instances = [];

  const win = {
    document: doc,
    location: { href: 'https://example.com/' },
    innerWidth: width,
    innerHeight: height,
    performance: { now: () => nowMs },
    localStorage: {
      getItem: (k) => (lsMap.has(k) ? lsMap.get(k) : null),
      setItem: (k, v) => lsMap.set(k, String(v)),
    },
    navigator: {
      platform: mac ? 'MacIntel' : 'iPhone',
      userAgentData: { platform: mac ? 'macOS' : 'iOS' },
    },
    URL,
    Image: MockImage,
    HTMLImageElement: function () {},
    Node: { ELEMENT_NODE: 1 },
    AbortController,
    WeakRef,
    ResizeObserver: MockResizeObserver,
    matchMedia: () => ({ matches: false }),
    getComputedStyle: (el) => ({
      ...el._computedStyle,
      display: el.style.display || 'block',
    }),
    requestAnimationFrame: (fn) => {
      const id = nextRafId++;
      rafs.set(id, fn);
      return id;
    },
    cancelAnimationFrame: (id) => rafs.delete(id),
    setTimeout: (fn, delay = 0) => {
      const id = nextTimerId++;
      timers.set(id, { fn, at: nowMs + delay });
      return id;
    },
    clearTimeout: (id) => timers.delete(id),
    addEventListener(type, fn, opts) {
      if (!winListeners.has(type)) {
        winListeners.set(type, []);
      }
      winListeners.get(type).push({ fn, opts });
      if (opts && opts.signal) {
        opts.signal.addEventListener('abort', () =>
          win.removeEventListener(type, fn),
        );
      }
    },
    removeEventListener(type, fn) {
      if (winListeners.has(type)) {
        winListeners.set(
          type,
          winListeners.get(type).filter((entry) => entry.fn !== fn),
        );
      }
    },
    _dispatch(type, ev) {
      for (const entry of (winListeners.get(type) || []).slice()) {
        entry.fn(ev);
      }
    },
    _advance(ms) {
      const end = nowMs + ms;
      let guard = 0;
      while (guard++ < 5000) {
        const pendingRafs = Array.from(rafs.entries());
        if (pendingRafs.length) {
          nowMs = Math.min(end, nowMs + 16);
          rafs.clear();
          for (const [, fn] of pendingRafs) {
            fn(nowMs);
          }
          if (nowMs >= end) {
            break;
          }
          continue;
        }
        let earliest = null;
        for (const [id, timer] of timers.entries()) {
          if (timer.at <= end && (!earliest || timer.at < earliest.at)) {
            earliest = { id, ...timer };
          }
        }
        if (!earliest) {
          break;
        }
        nowMs = earliest.at;
        timers.delete(earliest.id);
        earliest.fn();
      }
      nowMs = end;
    },
    _flush(steps = 1, dt = 16) {
      for (let i = 0; i < steps; i++) {
        nowMs += dt;
        const list = Array.from(rafs.entries());
        rafs.clear();
        for (const [, fn] of list) {
          fn(nowMs);
        }
      }
    },
  };
  win.window = win;

  const ctx = vm.createContext({
    ...win,
    console,
    Date,
    Math,
    Number,
    String,
    Array,
    Object,
    Map,
    Set,
    WeakMap,
    WeakSet,
    Promise,
    Error,
    TypeError,
    RegExp,
    Boolean,
  });

  const makeEvent = (type, extra = {}) => ({
    type,
    preventDefault() {
      this.defaultPrevented = true;
    },
    stopPropagation() {
      this._stopped = true;
    },
    ...extra,
  });

  const addGallery = (tag = 'div', cls = 'gallery', srcs = null) => {
    const container = createEl(tag);
    if (cls) {
      container.classList.add(cls);
    }
    const list =
      srcs ||
      Array.from({ length: 5 }, (_, i) => `https://example.com/${i}.jpg`);
    const imgs = list.map((src, i) => {
      const img = createEl('img');
      img.setAttribute('src', src);
      img.setAttribute('alt', `Photo ${i}`);
      container.appendChild(img);
      return img;
    });
    body.appendChild(container);
    return { container, imgs };
  };

  return {
    win,
    doc,
    ctx,
    makeEvent,
    addGallery,
    countStyles: () =>
      head.children.filter((child) => child.id === 'spotlight-styles').length,
  };
}

function openViewer(env, code, index = 0, w = 1000, h = 800) {
  vm.runInContext(code, env.ctx);
  const S = env.win.Spotlight;
  S.open(0, index);
  const { nodes } = S.instance;
  nodes.canvas._rect = {
    left: 0,
    top: 0,
    width: w,
    height: h,
    right: w,
    bottom: h,
  };
  env.win._flush(40, 20);
  return { S, nodes, canvas: nodes.canvas };
}

describe('Spotlight JS', () => {
  it('merges partial config and guards maxDataUrlLength against invalid overrides', () => {
    const env = createMockEnv();
    env.addGallery();
    vm.runInContext(SRC_CODE, env.ctx);
    const S = env.win.Spotlight;

    S.config = { allowLocalFiles: true, maxDataUrlLength: -5 };
    assert.equal(S.config.allowLocalFiles, true);
    assert.equal(S.config.maxDataUrlLength, 2_000_000);
    assert.ok(S.config.allowedDataImageMimeTypes.includes('image/png'));

    S.config.allowLocalFiles = false;
    assert.equal(S.config.allowLocalFiles, false);

    // Oversized data URL must be blocked even when maxDataUrlLength was set to -5.
    const huge = `data:image/png;base64,${'A'.repeat(2_000_010)}`;
    env.addGallery('section', 'huge', [huge]);
    S.config = { autoInitRootSelector: '.huge', maxDataUrlLength: -5 };
    S.rescan();
    S.open(0, 0);
    assert.equal(S.instance.nodes.caption.textContent, 'Invalid image URL');
  });

  it('uses unified fitted dimensions, baseScale === 1, and SVG fallback', () => {
    const env = createMockEnv({ width: 390, height: 844, mac: false });
    env.addGallery('article', '', [
      'https://example.com/0.jpg',
      'https://example.com/1.svg',
    ]);
    const { S, nodes } = openViewer(env, SRC_CODE, 0, 390, 844);

    assert.equal(S.instance.state.fittedWidth, 390);
    assert.equal(S.instance.state.fittedHeight, 195);
    assert.equal(S.instance.state.baseScale, 1);
    assert.equal(nodes.zoomDisplay.textContent, '100%');

    S.instance.close();
    env.win._advance(700);
    S.open(0, 1);
    env.win._flush(40, 20);
    assert.ok(S.instance.state.fittedWidth > 0);
    assert.ok(S.instance.state.fittedHeight > 0);
    assert.equal(S.instance.state.baseScale, 1);
  });

  it('advances strictly one image per macOS Safari trackpad gesture without waking UI', () => {
    const env = createMockEnv({ width: 1000, height: 800, mac: true });
    env.addGallery();
    const { S, nodes, canvas } = openViewer(env, SRC_CODE, 0, 1000, 800);

    env.win._advance(2000);
    const hiddenClass = nodes.ui.className;

    const stream = [
      [15, 0, 0],
      [20, 0, 0],
      [25, 0, 0], // triggers slide 1 -> consumed
      [18, 0, 0],
      [12, 0, 0],
      [8, 0, 0],
      [6, 0, 0], // dip stops at 6 (> 4), never decays to a fresh gesture
      [18, 0.5, 120],
      [25, 0.6, 120],
      [30, 0, 0],
      [12, 0, 0],
      [4, 0, 0],
      [2, 0, 0],
      [1, 0, 0],
      [-5, 0, 0],
      [2, 0, 0],
    ];
    for (const [dx, dy, wd] of stream) {
      env.win._advance(20);
      canvas.dispatchEvent(
        env.makeEvent('wheel', {
          deltaX: dx,
          deltaY: dy,
          deltaMode: 0,
          wheelDelta: wd,
          ctrlKey: false,
          clientX: 500,
          clientY: 400,
        }),
      );
    }

    assert.equal(nodes.counter.textContent, '2 / 5');
    assert.equal(nodes.ui.className, hiddenClass);
    env.win._advance(900);
    assert.equal(S.instance.state.itemIndex, 1);

    // Tail jitter spike followed by 2px inertia and slow reverse drift stays on 1 image.
    const noisyTail = [
      [20, 0, 0],
      [25, 0, 0],
      [15, 0, 0],
      [8, 0, 0],
      [3, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [12, 0, 0],
      [2, 0, 0],
      [2, 0, 0],
      [2, 0, 0],
      [2, 0, 0],
      [2, 0, 0],
      [2, 0, 0],
      [2, 0, 0],
      [2, 0, 0],
      [2, 0, 0],
      [2, 0, 0],
      [-2, 0, 0],
      [-2, 0, 0],
      [-2, 0, 0],
      [-2, 0, 0],
      [-2, 0, 0],
      [-2, 0, 0],
      [-2, 0, 0],
      [-2, 0, 0],
      [-2, 0, 0],
      [-2, 0, 0],
    ];
    for (const [dx, dy, wd] of noisyTail) {
      env.win._advance(20);
      canvas.dispatchEvent(
        env.makeEvent('wheel', {
          deltaX: dx,
          deltaY: dy,
          deltaMode: 0,
          wheelDelta: wd,
          ctrlKey: false,
          clientX: 500,
          clientY: 400,
        }),
      );
    }
    assert.equal(nodes.counter.textContent, '3 / 5');
    env.win._advance(900);

    // A distinct normal second swipe (10-16px peak) during 1px tail advances cleanly.
    const secondGesture = [
      [20, 0, 0],
      [25, 0, 0],
      [15, 0, 0],
      [8, 0, 0],
      [3, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [1, 0, 0],
      [10, 0, 0],
      [14, 0, 0],
      [16, 0, 0],
    ];
    for (const [dx, dy, wd] of secondGesture) {
      env.win._advance(20);
      canvas.dispatchEvent(
        env.makeEvent('wheel', {
          deltaX: dx,
          deltaY: dy,
          deltaMode: 0,
          wheelDelta: wd,
          ctrlKey: false,
          clientX: 500,
          clientY: 400,
        }),
      );
    }
    assert.equal(nodes.counter.textContent, '5 / 5');

    // Vertical downward swipe breaks out of trailing horizontal inertia.
    canvas.dispatchEvent(
      env.makeEvent('wheel', {
        deltaX: 1,
        deltaY: 20,
        deltaMode: 0,
        wheelDelta: 0,
        ctrlKey: false,
        clientX: 500,
        clientY: 400,
      }),
    );
    assert.ok(S.instance.state.translateY > 0);
  });

  it('chains rapid keyboard navigation without waking hidden UI and traps Tab focus', () => {
    const env = createMockEnv({ width: 1000, height: 800, mac: true });
    env.addGallery();
    const { S, nodes } = openViewer(env, SRC_CODE, 0, 1000, 800);

    env.win._advance(2000);
    const hiddenClass = nodes.ui.className;
    env.win._dispatch(
      'keydown',
      env.makeEvent('keydown', { key: 'ArrowRight', code: 'ArrowRight' }),
    );
    env.win._flush(2, 16);
    env.win._dispatch(
      'keydown',
      env.makeEvent('keydown', { key: 'ArrowRight', code: 'ArrowRight' }),
    );
    assert.equal(nodes.counter.textContent, '3 / 5');
    assert.equal(nodes.ui.className, hiddenClass);
    env.win._flush(1, 16);
    env.win._dispatch(
      'keydown',
      env.makeEvent('keydown', { key: 'ArrowRight', code: 'ArrowRight' }),
    );
    env.win._flush(1, 16);
    env.win._dispatch(
      'keydown',
      env.makeEvent('keydown', { key: 'ArrowRight', code: 'ArrowRight' }),
    );
    assert.equal(nodes.counter.textContent, '5 / 5');
    const trackMatch = nodes.pagerTrack.style.transform.match(
      /translate3d\(([-\d.]+)px/,
    );
    assert.ok(trackMatch && Math.abs(parseFloat(trackMatch[1])) <= 1000);
    env.win._advance(900);
    assert.equal(S.instance.state.itemIndex, 4);

    assert.equal(nodes.shell.getAttribute('tabindex'), '-1');
    env.win._dispatch(
      'keydown',
      env.makeEvent('keydown', { key: 'Tab', code: 'Tab', shiftKey: false }),
    );
    assert.equal(env.doc.activeElement.tagName, 'BUTTON');
  });

  it('keeps zoom anchor exact for rapid ctrl+wheel, Safari gesture, and touch pinch+pan', () => {
    const env = createMockEnv({ width: 1000, height: 800, mac: true });
    env.addGallery();
    const { S, canvas } = openViewer(env, SRC_CODE, 0, 1000, 800);

    for (let i = 0; i < 5; i++) {
      canvas.dispatchEvent(
        env.makeEvent('wheel', {
          deltaX: 0,
          deltaY: -20,
          deltaMode: 0,
          ctrlKey: true,
          clientX: 800,
          clientY: 300,
        }),
      );
    }
    const expectedScale = Math.exp(5 * 0.2);
    assert.ok(Math.abs(S.instance.state.scale - expectedScale) < 0.001);
    const expectedTx = Math.max(
      -500 * (expectedScale - 1),
      300 * (1 - expectedScale),
    );
    assert.ok(Math.abs(S.instance.state.translateX - expectedTx) < 0.5);

    // Pinch-zoom keeps Y anchored even when image height is still shorter than viewport.
    S.instance.close();
    env.win._advance(700);
    S.open(0, 0);
    env.win._flush(40, 20);
    canvas.dispatchEvent(
      env.makeEvent('gesturestart', { scale: 1, clientX: 800, clientY: 600 }),
    );
    canvas.dispatchEvent(
      env.makeEvent('gesturechange', {
        scale: 1.2,
        clientX: 800,
        clientY: 600,
      }),
    );
    // 1000x500 at 1.2x => 600px tall (< 800px canvas); Y must still anchor at -40px!
    assert.ok(Math.abs(S.instance.state.translateY - -40) < 0.5);
    assert.ok(Math.abs(S.instance.state.translateX - -60) < 0.5);
    canvas.dispatchEvent(env.makeEvent('gestureend', { scale: 1.2 }));
    // After release, image softly settles back to viewport bounds (translateY -> 0).
    assert.equal(S.instance.state.translateY, 0);

    // Large positive deltaY (notched mouse ctrl+wheel down) must zoom out safely, never fail.
    const zoomedScale = S.instance.state.scale;
    canvas.dispatchEvent(
      env.makeEvent('wheel', {
        deltaX: 0,
        deltaY: 120,
        deltaMode: 0,
        ctrlKey: true,
        clientX: 500,
        clientY: 400,
      }),
    );
    assert.ok(S.instance.state.scale < zoomedScale);
    assert.ok(Number.isFinite(S.instance.state.scale));

    // Invalid NaN / Infinity wheel coords must not corrupt state.
    canvas.dispatchEvent(
      env.makeEvent('wheel', {
        deltaX: 0,
        deltaY: -10,
        deltaMode: 0,
        ctrlKey: true,
        clientX: NaN,
        clientY: Infinity,
      }),
    );
    assert.ok(Number.isFinite(S.instance.state.translateX));
    assert.ok(Number.isFinite(S.instance.state.translateY));

    S.instance.close();
    env.win._advance(700);
    S.open(0, 0);
    env.win._flush(40, 20);
    canvas.dispatchEvent(
      env.makeEvent('gesturestart', { scale: 1, clientX: 750, clientY: 400 }),
    );
    canvas.dispatchEvent(
      env.makeEvent('gesturechange', { scale: 2, clientX: 750, clientY: 400 }),
    );
    assert.equal(S.instance.renderState.scale, 2);
    assert.equal(S.instance.state.translateX, -250);
    canvas.dispatchEvent(env.makeEvent('gestureend', { scale: 2 }));

    // Missing (0, 0) coords before any pointer move fall back to canvas center.
    const centerEnv = createMockEnv({ width: 1000, height: 800, mac: true });
    centerEnv.addGallery();
    const centered = openViewer(centerEnv, SRC_CODE, 0, 1000, 800);
    centered.canvas.dispatchEvent(
      centerEnv.makeEvent('gesturestart', {
        scale: 1,
        clientX: 0,
        clientY: 0,
      }),
    );
    centered.canvas.dispatchEvent(
      centerEnv.makeEvent('gesturechange', {
        scale: 2,
        clientX: 0,
        clientY: 0,
      }),
    );
    assert.equal(centered.S.instance.state.scale, 2);
    assert.equal(centered.S.instance.state.translateX, 0);
    assert.equal(centered.S.instance.state.translateY, 0);
    centered.canvas.dispatchEvent(
      centerEnv.makeEvent('gestureend', { scale: 2 }),
    );

    S.instance.close();
    env.win._advance(700);
    S.open(0, 0);
    env.win._flush(40, 20);
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [
          { identifier: 1, clientX: 600, clientY: 400 },
          { identifier: 2, clientX: 700, clientY: 400 },
        ],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [
          { identifier: 1, clientX: 600, clientY: 400 },
          { identifier: 2, clientX: 800, clientY: 400 },
        ],
      }),
    );
    assert.equal(S.instance.state.scale, 2);
    assert.equal(S.instance.state.translateX, -100);
  });

  it('handles phone flick commit, diagonal swipe-close, 2nd finger cancel, and Telegram divider', () => {
    const env = createMockEnv({ width: 390, height: 844, mac: false });
    env.addGallery();
    const { S, nodes, canvas } = openViewer(env, SRC_CODE, 1, 390, 844);

    // Quick flick with delayed touchend.
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 1, clientX: 300, clientY: 400 }],
      }),
    );
    env.win._advance(20);
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 1, clientX: 280, clientY: 400 }],
      }),
    );
    env.win._advance(40);
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 1, clientX: 240, clientY: 400 }],
      }),
    );
    env.win._advance(20);
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 1, clientX: 240, clientY: 400 }],
      }),
    );
    assert.equal(nodes.counter.textContent, '3 / 5');
    env.win._advance(800);
    assert.equal(S.instance.state.itemIndex, 2);

    // Slight downward diagonal enters swipe-close, not horizontal paging.
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 2, clientX: 200, clientY: 300 }],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 2, clientX: 210, clientY: 311 }],
      }),
    );
    assert.equal(nodes.pagerLayer.style.display, 'none');
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 2, clientX: 210, clientY: 311 }],
      }),
    );
    env.win._advance(400);

    // Telegram-style overlapping divider sweeps symmetrically in both directions.
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 3, clientX: 300, clientY: 400 }],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 3, clientX: 105, clientY: 400 }],
      }),
    );
    const frames = nodes.pagerTrack.children;
    assert.equal(frames[1].style.clipPath, 'inset(0px 24.0000px 0px 0px)');
    assert.equal(frames[2].style.clipPath, 'inset(0px 0px 0px 24.0000px)');
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 3, clientX: 495, clientY: 400 }],
      }),
    );
    assert.equal(frames[0].style.clipPath, 'inset(0px 24.0000px 0px 0px)');
    assert.equal(frames[1].style.clipPath, 'inset(0px 0px 0px 24.0000px)');
    assert.equal(frames[2].style.clipPath, '');

    // Adding a second finger cancels paging cleanly.
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [
          { identifier: 3, clientX: 495, clientY: 400 },
          { identifier: 4, clientX: 200, clientY: 400 },
        ],
      }),
    );
    assert.equal(nodes.pagerLayer.style.display, 'none');
    assert.equal(nodes.transform.style.visibility, '');
  });

  it('reveals static thumbnail before hiding overlay and locks scroll until close completes', () => {
    const env = createMockEnv({ width: 1000, height: 800, mac: true });
    const g = env.addGallery();
    const { S } = openViewer(env, SRC_CODE, 0, 1000, 800);

    assert.equal(g.imgs[0].style.visibility, 'hidden');
    S.instance.close();
    assert.equal(env.doc.documentElement.style.overflow, 'hidden');
    env.win._flush(28, 20);
    assert.equal(g.imgs[0].style.visibility, '');
    assert.equal(S.instance.overlay.style.display, 'block');
    env.win._flush(1, 16);
    assert.equal(S.instance.overlay.style.display, 'none');
    assert.equal(env.doc.documentElement.style.overflow, '');
  });

  it('preserves auto-init on rescan, avoids duplicate styles, and supports custom selector', () => {
    const env = createMockEnv();
    const g1 = env.addGallery();
    vm.runInContext(SRC_CODE, env.ctx);
    const S = env.win.Spotlight;

    S.rescan();
    assert.equal(env.countStyles(), 1);
    const g2 = env.addGallery();
    g2.imgs[0].dispatchEvent(env.makeEvent('click'));
    assert.equal(S.instance.state.open, true);
    S.instance.close();
    env.win._advance(700);

    S.config = { autoInitRootSelector: '.my-photos' };
    const custom = env.addGallery('section', 'my-photos');
    S.rescan();
    assert.equal(g1.container.dataset.spotlightCollectionIndex, undefined);
    custom.imgs[1].dispatchEvent(env.makeEvent('click'));
    assert.equal(S.instance.state.open, true);
    assert.equal(S.instance.state.itemIndex, 1);
  });

  it('exports window.Spotlight in optimized and no-auto-init builds', () => {
    try {
      execSync('npm run build:no-auto-init', {
        cwd: ROOT_DIR,
        stdio: 'ignore',
      });
      const noAutoEnv = createMockEnv();
      const g = noAutoEnv.addGallery();
      vm.runInContext(fs.readFileSync(DIST_FILE, 'utf8'), noAutoEnv.ctx);
      g.imgs[0].dispatchEvent(noAutoEnv.makeEvent('click'));
      assert.equal(noAutoEnv.win.Spotlight.instance, null);
      noAutoEnv.win.Spotlight.init();
      g.imgs[0].dispatchEvent(noAutoEnv.makeEvent('click'));
      assert.equal(noAutoEnv.win.Spotlight.instance.state.open, true);
    } finally {
      execSync('npm run build', { cwd: ROOT_DIR, stdio: 'ignore' });
    }

    const distCode = fs.readFileSync(DIST_FILE, 'utf8');
    assert.equal(
      /willReadFrequently\s*:\s*[01]\b/.test(distCode),
      false,
      'built bundle must keep willReadFrequently as a boolean',
    );
    const distEnv = createMockEnv();
    distEnv.addGallery();
    vm.runInContext(distCode, distEnv.ctx);
    assert.equal(typeof distEnv.win.Spotlight.open, 'function');
    assert.equal(typeof distEnv.win.Spotlight.rescan, 'function');
  });

  it('ignores zoom keys during opening and preserves zoom on resize', () => {
    const env = createMockEnv({ width: 1000, height: 800, mac: true });
    env.addGallery();
    vm.runInContext(SRC_CODE, env.ctx);
    const S = env.win.Spotlight;
    S.open(0, 0);
    // Still in opening phase before transition completes.
    env.win._dispatch(
      'keydown',
      env.makeEvent('keydown', { key: '=', code: 'Equal' }),
    );
    assert.equal(S.instance.state.scale, 1);

    const { nodes } = S.instance;
    nodes.canvas._rect = {
      left: 0,
      top: 0,
      width: 1000,
      height: 800,
      right: 1000,
      bottom: 800,
    };
    env.win._flush(40, 20);
    env.win._dispatch(
      'keydown',
      env.makeEvent('keydown', { key: '=', code: 'Equal' }),
    );
    assert.ok(S.instance.state.scale > 1.1);
    const activeScale = S.instance.state.scale;

    nodes.canvas._rect = {
      left: 0,
      top: 0,
      width: 600,
      height: 800,
      right: 600,
      bottom: 800,
    };
    env.win.ResizeObserver.instances.at(-1).trigger();
    env.win._flush(1, 16);
    assert.equal(S.instance.state.fittedWidth, 600);
    assert.equal(S.instance.state.scale, activeScale);
  });

  it('pages from zoomed edge on a new swipe and preserves zoom on cancel', () => {
    const env = createMockEnv({ width: 390, height: 844, mac: false });
    env.addGallery();
    const { S, nodes, canvas } = openViewer(env, SRC_CODE, 0, 390, 844);

    // Zoom to 2x (fittedWidth=390 => currentW=780, limitX=195) and pan to center (tx=0).
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [
          { identifier: 1, clientX: 145, clientY: 422 },
          { identifier: 2, clientX: 245, clientY: 422 },
        ],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [
          { identifier: 1, clientX: 95, clientY: 422 },
          { identifier: 2, clientX: 295, clientY: 422 },
        ],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 1 }, { identifier: 2 }],
      }),
    );
    env.win._advance(400);
    assert.equal(S.instance.state.scale, 2);

    // Starting swipe from center pans toward edge immediately (1:1) without opening pager.
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 3, clientX: 350, clientY: 422 }],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 3, clientX: 50, clientY: 422 }],
      }),
    );
    assert.equal(nodes.pagerLayer.style.display, 'none');
    assert.equal(S.instance.renderState.translateX, -195);
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 3, clientX: 50, clientY: 422 }],
      }),
    );
    env.win._advance(400);
    assert.equal(S.instance.state.translateX, -195);

    // New swipe left while already at right edge opens pager and cancels back with zoom intact.
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 4, clientX: 300, clientY: 422 }],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 4, clientX: 250, clientY: 422 }],
      }),
    );
    assert.equal(nodes.pagerLayer.style.display, 'block');
    canvas.dispatchEvent(
      env.makeEvent('touchcancel', {
        touches: [],
        changedTouches: [{ identifier: 4 }],
      }),
    );
    env.win._advance(800);
    assert.equal(S.instance.state.itemIndex, 0);
    assert.equal(S.instance.state.scale, 2);
    assert.equal(S.instance.state.translateX, -195);

    // New swipe left with strong flick switches to next image at 100%.
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 5, clientX: 300, clientY: 422 }],
      }),
    );
    env.win._advance(20);
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 5, clientX: 240, clientY: 422 }],
      }),
    );
    env.win._advance(20);
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 5, clientX: 240, clientY: 422 }],
      }),
    );
    env.win._advance(800);
    assert.equal(S.instance.state.itemIndex, 1);
    assert.equal(S.instance.state.scale, 1);
    assert.equal(S.instance.state.translateX, 0);

    // Zooming again and dragging past edge hands off to paging in one continuous gesture.
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [
          { identifier: 6, clientX: 145, clientY: 422 },
          { identifier: 7, clientX: 245, clientY: 422 },
        ],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [
          { identifier: 6, clientX: 95, clientY: 422 },
          { identifier: 7, clientX: 295, clientY: 422 },
        ],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 6 }, { identifier: 7 }],
      }),
    );
    env.win._advance(400);
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 8, clientX: 350, clientY: 422 }],
      }),
    );
    // First move hits right edge while panning.
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 8, clientX: 50, clientY: 422 }],
      }),
    );
    assert.equal(nodes.pagerLayer.style.display, 'none');
    assert.equal(S.instance.state.translateX, -195);
    // Continuing left in the same gesture seamlessly hands off to paging at trackX=0.
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 8, clientX: 20, clientY: 422 }],
      }),
    );
    assert.equal(nodes.pagerLayer.style.display, 'block');
    assert.equal(nodes.pagerTrack.style.transform, 'translate3d(0px, 0px, 0)');
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 8, clientX: -120, clientY: 422 }],
      }),
    );
    assert.equal(
      nodes.pagerTrack.style.transform,
      'translate3d(-140px, 0px, 0)',
    );
    canvas.dispatchEvent(
      env.makeEvent('touchcancel', {
        touches: [],
        changedTouches: [{ identifier: 8 }],
      }),
    );
    env.win._advance(800);
  });

  it('keeps backdrop transparent before open frame and converges zoom-out smoothly on both axes', () => {
    const env = createMockEnv({ width: 1000, height: 800, mac: true });
    env.addGallery();
    vm.runInContext(SRC_CODE, env.ctx);
    const S = env.win.Spotlight;
    S.open(0, 0);
    const { nodes } = S.instance;
    const { canvas } = nodes;
    nodes.canvas._rect = {
      left: 0,
      top: 0,
      width: 1000,
      height: 800,
      right: 1000,
      bottom: 800,
    };
    assert.equal(nodes.bg.style.opacity, '0');
    env.win._flush(40, 20);
    assert.equal(nodes.bg.style.opacity, '1');

    // Zoom in toward upper-left corner on 1000x500 image (height still < 800 at 1.5x).
    for (let i = 0; i < 4; i++) {
      canvas.dispatchEvent(
        env.makeEvent('wheel', {
          deltaX: 0,
          deltaY: -10,
          deltaMode: 0,
          ctrlKey: true,
          clientX: 200,
          clientY: 200,
        }),
      );
    }
    const zoomedTx = S.instance.state.translateX;
    const zoomedTy = S.instance.state.translateY;
    assert.ok(zoomedTx > 0);
    assert.ok(zoomedTy > 0);

    // First zoom-out step must converge Y smoothly instead of slamming it to 0.
    canvas.dispatchEvent(
      env.makeEvent('wheel', {
        deltaX: 0,
        deltaY: 10,
        deltaMode: 0,
        ctrlKey: true,
        clientX: 500,
        clientY: 400,
      }),
    );
    assert.ok(S.instance.state.translateY > zoomedTy * 0.5);
    assert.ok(S.instance.state.translateY < zoomedTy);
    assert.ok(S.instance.state.translateX > zoomedTx * 0.5);
    assert.ok(S.instance.state.translateX < zoomedTx);

    // Button zoom-out must also shrink X and Y smoothly toward center.
    const btnTx = S.instance.state.translateX;
    const btnTy = S.instance.state.translateY;
    nodes.zoomOut.dispatchEvent(env.makeEvent('click'));
    assert.ok(S.instance.state.translateY > 0);
    assert.ok(S.instance.state.translateY < btnTy);
    assert.ok(S.instance.state.translateX > 0);
    assert.ok(S.instance.state.translateX < btnTx);

    // Further zoom-out reaches exact (0, 0) at 100%.
    for (let i = 0; i < 6; i++) {
      nodes.zoomOut.dispatchEvent(env.makeEvent('click'));
    }
    assert.equal(S.instance.state.scale, 1);
    assert.equal(S.instance.state.translateX, 0);
    assert.equal(S.instance.state.translateY, 0);
  });

  it('tracks zoomed swipe-close from starting offset and snaps edge paging flush', () => {
    const env = createMockEnv({ width: 1000, height: 800, mac: true });
    env.addGallery();
    const { S, nodes, canvas } = openViewer(env, SRC_CODE, 0, 1000, 800);

    // Zoom to 2x and pan far down (translateY = 200 > close trigger 150).
    for (let i = 0; i < 7; i++) {
      canvas.dispatchEvent(
        env.makeEvent('wheel', {
          deltaX: 0,
          deltaY: -10,
          deltaMode: 0,
          ctrlKey: true,
          clientX: 500,
          clientY: 200,
        }),
      );
    }
    S.instance.state.translateY = 200;
    S.instance.renderState.translateY = 200;
    S.instance.state.translateX = -150;
    S.instance.renderState.translateX = -150;

    // Small downward trackpad swipe must NOT instantly close or fade bg to 0.
    canvas.dispatchEvent(
      env.makeEvent('wheel', {
        deltaX: 0,
        deltaY: 12,
        deltaMode: 0,
        ctrlKey: false,
        clientX: 500,
        clientY: 400,
      }),
    );
    assert.equal(S.instance.state.open, true);
    assert.ok(Number(nodes.bg.style.opacity) > 0.8);

    // Cancelling swipe-close restores original zoomed offsets instead of snapping to (0, 0).
    env.win._advance(250);
    assert.equal(S.instance.state.translateX, -150);
    assert.equal(S.instance.state.translateY, 200);

    // Edge-adjacent offset (within 2px epsilon) snaps flush when paging starts.
    const phoneEnv = createMockEnv({ width: 390, height: 844, mac: false });
    phoneEnv.addGallery();
    const phone = openViewer(phoneEnv, SRC_CODE, 0, 390, 844);
    phone.S.instance.state.scale = 2;
    phone.S.instance.state.translateX = -193.5;
    phone.S.instance.renderState.scale = 2;
    phone.S.instance.renderState.translateX = -193.5;
    phone.canvas.dispatchEvent(
      phoneEnv.makeEvent('touchstart', {
        touches: [{ identifier: 1, clientX: 300, clientY: 422 }],
      }),
    );
    phone.canvas.dispatchEvent(
      phoneEnv.makeEvent('touchmove', {
        touches: [{ identifier: 1, clientX: 250, clientY: 422 }],
      }),
    );
    assert.equal(phone.S.instance.state.translateX, -195);
    assert.equal(
      phone.nodes.pagerTrack.children[1].children[0].style.transform,
      'translate3d(-195px, 0px, 0) scale(2)',
    );
  });

  it('closes on upward touch swipe, preserves bg on cancel, and prevents reverse-flick close', () => {
    const env = createMockEnv({ width: 390, height: 844, mac: false });
    env.addGallery();
    const { S, nodes, canvas } = openViewer(env, SRC_CODE, 0, 390, 844);

    // Tiny downward swipe released animates back smoothly (not instant snap) and keeps bg.
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 1, clientX: 200, clientY: 400 }],
      }),
    );
    env.win._advance(16);
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 1, clientX: 200, clientY: 420 }],
      }),
    );
    const dragBgOpacity = Number(nodes.bg.style.opacity);
    assert.ok(dragBgOpacity < 1);
    assert.ok(dragBgOpacity > 0);
    const dragPageOpacity = Number(
      env.doc.body.style.getPropertyValue('--spot-page-opacity'),
    );
    assert.ok(Math.abs(dragPageOpacity - (1 - dragBgOpacity)) < 0.001);
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 1 }],
      }),
    );
    env.win._flush(1, 16);
    assert.ok(S.instance.renderState.translateY > 5);
    assert.ok(Number(nodes.bg.style.opacity) < 1);
    assert.ok(Number(nodes.bg.style.opacity) >= dragBgOpacity);
    assert.ok(
      Number(env.doc.body.style.getPropertyValue('--spot-page-opacity')) <=
        dragPageOpacity,
    );
    assert.ok(nodes.imgNode.style.borderRadius !== '');
    env.win._advance(400);
    assert.equal(S.instance.state.open, true);
    assert.equal(nodes.bg.style.opacity, '1');
    assert.equal(
      env.doc.body.style.getPropertyValue('--spot-page-opacity'),
      '',
    );
    assert.equal(S.instance.state.translateY, 0);
    assert.equal(nodes.imgNode.style.borderRadius, '');

    // Pulling down then dragging all the way back to 0 and releasing keeps bg visible.
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 2, clientX: 200, clientY: 400 }],
      }),
    );
    env.win._advance(16);
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 2, clientX: 200, clientY: 450 }],
      }),
    );
    env.win._advance(16);
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 2, clientX: 200, clientY: 400 }],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 2 }],
      }),
    );
    env.win._advance(400);
    assert.equal(S.instance.state.open, true);
    assert.equal(nodes.bg.style.opacity, '1');

    // Downward drag reversed upward sharply cancels instead of closing.
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 3, clientX: 200, clientY: 400 }],
      }),
    );
    env.win._advance(16);
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 3, clientX: 200, clientY: 480 }],
      }),
    );
    env.win._advance(16);
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 3, clientX: 200, clientY: 450 }],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 3 }],
      }),
    );
    env.win._advance(400);
    assert.equal(S.instance.state.open, true);
    assert.equal(nodes.bg.style.opacity, '1');

    // Trackpad swipe-close cancel also keeps background visible.
    canvas.dispatchEvent(
      env.makeEvent('wheel', {
        deltaX: 0,
        deltaY: 20,
        deltaMode: 0,
        ctrlKey: false,
        clientX: 200,
        clientY: 400,
      }),
    );
    env.win._advance(500);
    assert.equal(S.instance.state.open, true);
    assert.equal(nodes.bg.style.opacity, '1');

    // Upward swipe beyond distance threshold closes viewer.
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 4, clientX: 200, clientY: 500 }],
      }),
    );
    env.win._advance(200);
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 4, clientX: 200, clientY: 360 }],
      }),
    );
    assert.ok(S.instance.state.translateY < -100);
    assert.ok(Number(nodes.bg.style.opacity) < 0.2);
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 4 }],
      }),
    );
    assert.equal(S.instance.state.open, false);
    env.win._advance(700);

    // Upward flick closes viewer too.
    S.open(0, 0);
    env.win._flush(40, 20);
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 5, clientX: 200, clientY: 500 }],
      }),
    );
    env.win._advance(20);
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 5, clientX: 200, clientY: 460 }],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 5 }],
      }),
    );
    assert.equal(S.instance.state.open, false);
  });

  it('animates pinch-pan overshoot smoothly when dropping to one finger or panning', () => {
    const env = createMockEnv({ width: 390, height: 844, mac: false });
    env.addGallery();
    const { S, canvas } = openViewer(env, SRC_CODE, 0, 390, 844);

    // Small 2-finger zoom to 1.2x (fitted 390x195 -> 468x234; limitX=39, limitY=0).
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [
          { identifier: 1, clientX: 145, clientY: 422 },
          { identifier: 2, clientX: 245, clientY: 422 },
        ],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [
          { identifier: 1, clientX: 135, clientY: 502 },
          { identifier: 2, clientX: 255, clientY: 502 },
        ],
      }),
    );
    const pinchTy = S.instance.renderState.translateY;
    assert.ok(S.instance.state.scale > 1.15 && S.instance.state.scale < 1.25);
    assert.ok(pinchTy > 50);

    // Dropping to 1 finger keeps renderState near pinchTy and glides smoothly back to 0.
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [{ identifier: 2, clientX: 255, clientY: 502 }],
        changedTouches: [{ identifier: 1 }],
      }),
    );
    assert.equal(S.instance.state.translateY, 0);
    assert.ok(S.instance.renderState.translateY > pinchTy * 0.9);

    // Moving the remaining finger horizontally must NOT snap Y to 0.
    env.win._flush(1, 16);
    const tyBeforePan = S.instance.renderState.translateY;
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 2, clientX: 245, clientY: 502 }],
      }),
    );
    assert.ok(S.instance.renderState.translateY > tyBeforePan * 0.9);
    assert.equal(
      S.instance.renderState.translateX,
      S.instance.state.translateX,
    );

    // Completing gesture lets Y converge smoothly to 0.
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 2 }],
      }),
    );
    env.win._flush(1, 16);
    assert.ok(S.instance.renderState.translateY > 0);
    assert.ok(S.instance.renderState.translateY < tyBeforePan);
    env.win._advance(600);
    assert.equal(S.instance.renderState.translateY, 0);
  });

  it('closes zoomed images on vertical boundary swipe and continuous pan handoff', () => {
    const env = createMockEnv({ width: 390, height: 844, mac: false });
    env.addGallery();
    const { S, nodes, canvas } = openViewer(env, SRC_CODE, 0, 390, 844);

    // Zoom to 6x (fitted 390x195 -> 2340x1170; limitX=975, limitY=163).
    S.instance.state.scale = 6;
    S.instance.renderState.scale = 6;
    S.instance.state.translateX = 120;
    S.instance.renderState.translateX = 120;
    S.instance.state.translateY = 0;
    S.instance.renderState.translateY = 0;

    // Starting swipe from vertical center pans to top edge without closing.
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 1, clientX: 200, clientY: 300 }],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 1, clientX: 200, clientY: 500 }],
      }),
    );
    assert.equal(S.instance.state.translateY, 163);
    assert.equal(nodes.bg.style.opacity, '1');

    // Continuing downward in the same gesture hands off to swipe-close anchored at edge.
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 1, clientX: 200, clientY: 530 }],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 1, clientX: 200, clientY: 580 }],
      }),
    );
    assert.ok(S.instance.state.translateY > 163);
    assert.ok(Number(nodes.bg.style.opacity) < 1);
    assert.ok(Number(nodes.bg.style.opacity) > 0);

    // Cancelling zoomed swipe-close restores original zoomed offset and opaque backdrop.
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 1 }],
      }),
    );
    env.win._advance(500);
    assert.equal(S.instance.state.open, true);
    assert.equal(S.instance.state.translateX, 120);
    assert.equal(S.instance.state.translateY, 163);
    assert.equal(nodes.bg.style.opacity, '1');

    // New downward swipe starting already at top edge closes the viewer.
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 2, clientX: 200, clientY: 300 }],
      }),
    );
    env.win._advance(20);
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 2, clientX: 200, clientY: 440 }],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 2 }],
      }),
    );
    assert.equal(S.instance.state.open, false);
    env.win._advance(700);

    // Upward swipe starting at bottom edge of zoomed image closes too.
    S.open(0, 0);
    env.win._flush(40, 20);
    S.instance.state.scale = 6;
    S.instance.renderState.scale = 6;
    S.instance.state.translateY = -163;
    S.instance.renderState.translateY = -163;
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 3, clientX: 200, clientY: 500 }],
      }),
    );
    env.win._advance(20);
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 3, clientX: 200, clientY: 360 }],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 3 }],
      }),
    );
    assert.equal(S.instance.state.open, false);
  });

  it('starts pinch zoom seamlessly without snapping swipe-close, paging, or return motion', () => {
    const env = createMockEnv({ width: 390, height: 844, mac: false });
    env.addGallery();
    const { S, nodes, canvas } = openViewer(env, SRC_CODE, 1, 390, 844);

    // First finger drifts vertically into swipe-close before second finger lands.
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 1, clientX: 150, clientY: 400 }],
      }),
    );
    env.win._advance(16);
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 1, clientX: 150, clientY: 425 }],
      }),
    );
    const dragTy = S.instance.renderState.translateY;
    const dragBg = Number(nodes.bg.style.opacity);
    assert.ok(dragTy > 15);
    assert.ok(dragBg < 1);

    // Second finger landing must preserve visual position, scale, and fade smoothly.
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [
          { identifier: 1, clientX: 150, clientY: 425 },
          { identifier: 2, clientX: 250, clientY: 425 },
        ],
      }),
    );
    assert.ok(Math.abs(S.instance.renderState.translateY - dragTy) < 0.01);
    assert.ok(S.instance.state.scale < 1);
    assert.ok(Number(nodes.bg.style.opacity) < 1);
    env.win._advance(350);
    assert.equal(nodes.bg.style.opacity, '1');
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 1 }, { identifier: 2 }],
      }),
    );
    env.win._advance(500);
    assert.equal(S.instance.state.scale, 1);
    assert.equal(S.instance.state.translateY, 0);

    // First finger drifts horizontally into paging before second finger lands.
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 3, clientX: 200, clientY: 400 }],
      }),
    );
    canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 3, clientX: 175, clientY: 400 }],
      }),
    );
    assert.equal(nodes.pagerLayer.style.display, 'block');
    canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [
          { identifier: 3, clientX: 175, clientY: 400 },
          { identifier: 4, clientX: 250, clientY: 400 },
        ],
      }),
    );
    assert.equal(nodes.pagerLayer.style.display, 'none');
    assert.equal(S.instance.renderState.translateX, -25);
    canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 3 }, { identifier: 4 }],
      }),
    );
    env.win._advance(500);
    assert.equal(S.instance.state.translateX, 0);
  });

  it('toggles zoom on double-click and double-tap without flickering UI or updating hidden UI on swipe', () => {
    const env = createMockEnv({ width: 1000, height: 800, mac: true });
    env.addGallery();
    const { S, nodes, canvas } = openViewer(env, SRC_CODE, 0, 1000, 800);

    // Desktop double-click zooms smoothly to 2x anchored at click point.
    canvas.dispatchEvent(
      env.makeEvent('dblclick', { button: 0, clientX: 700, clientY: 400 }),
    );
    assert.equal(S.instance.state.scale, 2);
    assert.equal(S.instance.state.translateX, -200);
    assert.equal(S.instance.state.translateY, 0);
    env.win._advance(600);
    assert.equal(S.instance.renderState.scale, 2);
    assert.equal(nodes.zoomDisplay.textContent, '200%');

    // Second double-click resets smoothly back to 100%.
    canvas.dispatchEvent(
      env.makeEvent('dblclick', { button: 0, clientX: 700, clientY: 400 }),
    );
    assert.equal(S.instance.state.scale, 1);
    assert.equal(S.instance.state.translateX, 0);
    env.win._advance(600);
    assert.equal(S.instance.renderState.scale, 1);

    // Phone double-tap zooms in without toggling UI; single tap toggles after delay.
    const phoneEnv = createMockEnv({ width: 390, height: 844, mac: false });
    phoneEnv.addGallery();
    const phone = openViewer(phoneEnv, SRC_CODE, 0, 390, 844);
    const uiClassBefore = phone.nodes.ui.className;

    phone.canvas.dispatchEvent(
      phoneEnv.makeEvent('touchstart', {
        touches: [{ identifier: 1, clientX: 300, clientY: 422 }],
      }),
    );
    phoneEnv.win._advance(40);
    phone.canvas.dispatchEvent(
      phoneEnv.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 1 }],
      }),
    );
    phoneEnv.win._advance(120);
    phone.canvas.dispatchEvent(
      phoneEnv.makeEvent('touchstart', {
        touches: [{ identifier: 2, clientX: 305, clientY: 422 }],
      }),
    );
    phoneEnv.win._advance(40);
    phone.canvas.dispatchEvent(
      phoneEnv.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 2 }],
      }),
    );
    assert.equal(phone.S.instance.state.scale, 2);
    assert.equal(phone.nodes.ui.className, uiClassBefore);
    phoneEnv.win._advance(500);
    assert.equal(phone.S.instance.renderState.scale, 2);

    // Second double-tap resets zoom to 100% without changing UI visibility.
    phone.canvas.dispatchEvent(
      phoneEnv.makeEvent('touchstart', {
        touches: [{ identifier: 3, clientX: 200, clientY: 422 }],
      }),
    );
    phoneEnv.win._advance(40);
    phone.canvas.dispatchEvent(
      phoneEnv.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 3 }],
      }),
    );
    phoneEnv.win._advance(120);
    phone.canvas.dispatchEvent(
      phoneEnv.makeEvent('touchstart', {
        touches: [{ identifier: 4, clientX: 200, clientY: 422 }],
      }),
    );
    phoneEnv.win._advance(40);
    phone.canvas.dispatchEvent(
      phoneEnv.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 4 }],
      }),
    );
    assert.equal(phone.S.instance.state.scale, 1);
    assert.equal(phone.nodes.ui.className, uiClassBefore);
    phoneEnv.win._advance(500);

    // Single tap toggles hidden UI after double-tap window.
    phoneEnv.win._advance(2000);
    const hiddenClass = phone.nodes.ui.className;
    phone.canvas.dispatchEvent(
      phoneEnv.makeEvent('touchstart', {
        touches: [{ identifier: 5, clientX: 200, clientY: 422 }],
      }),
    );
    phoneEnv.win._advance(40);
    phone.canvas.dispatchEvent(
      phoneEnv.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 5 }],
      }),
    );
    assert.equal(phone.nodes.ui.className, hiddenClass);
    phoneEnv.win._advance(320);
    assert.notEqual(phone.nodes.ui.className, hiddenClass);

    // Swiping while UI is hidden skips mutating hidden UI node opacity.
    phoneEnv.win._advance(2000);
    phone.nodes.ui.style.opacity = '';
    phone.canvas.dispatchEvent(
      phoneEnv.makeEvent('touchstart', {
        touches: [{ identifier: 6, clientX: 200, clientY: 400 }],
      }),
    );
    phoneEnv.win._advance(16);
    phone.canvas.dispatchEvent(
      phoneEnv.makeEvent('touchmove', {
        touches: [{ identifier: 6, clientX: 200, clientY: 425 }],
      }),
    );
    assert.equal(phone.nodes.ui.style.opacity, '');
    phone.canvas.dispatchEvent(
      phoneEnv.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 6 }],
      }),
    );
    phoneEnv.win._advance(400);
    // Swipe-return keeps zoomDisplay stable at 100%.
    assert.equal(phone.nodes.zoomDisplay.textContent, '100%');
  });

  it('mounts Liquid Glass HIG UI with fallback mode, capsules, disabled bounds, and theme tone', () => {
    const env = createMockEnv({ width: 1000, height: 800, mac: true });
    env.addGallery();
    const { S, nodes } = openViewer(env, SRC_CODE, 0, 1000, 800);

    // Without WebGL2 in Node mock, viewer activates frosted fallback cleanly.
    assert.equal(
      S.instance.overlay.classList.contains('spot-glass-fallback'),
      true,
    );
    assert.equal(
      S.instance.overlay.classList.contains('spot-has-webgl'),
      false,
    );
    assert.equal(nodes.glassCanvas.id, 'spot-glass-canvas');
    assert.equal(nodes.prevBtn.parentNode, nodes.shell);
    assert.equal(nodes.nextBtn.parentNode, nodes.shell);

    // Grouped zoom capsule, counter pill, fullscreen/close circles, caption pill.
    assert.equal(nodes.counter.parentNode, nodes.counterPill);
    assert.equal(nodes.zoomOut.parentNode, nodes.zoomGroup);
    assert.equal(nodes.zoomDisplay.parentNode, nodes.zoomGroup);
    assert.equal(nodes.zoomIn.parentNode, nodes.zoomGroup);
    assert.equal(nodes.zoomGroup.getAttribute('role'), 'group');
    assert.equal(nodes.caption.getAttribute('data-glass'), '');
    assert.equal(nodes.counterPill.getAttribute('data-tone'), 'dark');

    // Zoom-out disabled at 100% and enabled once zoomed in.
    assert.equal(nodes.zoomOut.hasAttribute('disabled'), true);
    nodes.zoomIn.dispatchEvent(env.makeEvent('click'));
    env.win._advance(400);
    assert.equal(nodes.zoomOut.hasAttribute('disabled'), false);
    assert.equal(nodes.zoomIn.hasAttribute('disabled'), false);

    // Paging (button or touch swipe) and pinch keep UI visible without suppression flicker.
    nodes.nextBtn.dispatchEvent(env.makeEvent('click'));
    assert.equal(nodes.ui.classList.contains('spot-ui-visible'), true);
    env.win._advance(900);

    nodes.canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 10, clientX: 600, clientY: 400 }],
      }),
    );
    nodes.canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 10, clientX: 540, clientY: 400 }],
      }),
    );
    assert.equal(nodes.ui.classList.contains('spot-ui-visible'), true);
    nodes.canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 10 }],
      }),
    );
    env.win._advance(900);

    nodes.canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [
          { identifier: 1, clientX: 450, clientY: 400 },
          { identifier: 2, clientX: 550, clientY: 400 },
        ],
      }),
    );
    nodes.canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 1 }, { identifier: 2 }],
      }),
    );
    env.win._advance(600);

    // Swipe-close hides UI, nav buttons, and glass canvas immediately on close.
    S.instance.overlay.dispatchEvent(
      env.makeEvent('pointermove', {
        pointerType: 'mouse',
        clientX: 500,
        clientY: 400,
      }),
    );
    assert.equal(nodes.ui.classList.contains('spot-ui-visible'), true);
    nodes.canvas.dispatchEvent(
      env.makeEvent('touchstart', {
        touches: [{ identifier: 3, clientX: 500, clientY: 300 }],
      }),
    );
    env.win._advance(20);
    nodes.canvas.dispatchEvent(
      env.makeEvent('touchmove', {
        touches: [{ identifier: 3, clientX: 500, clientY: 440 }],
      }),
    );
    nodes.canvas.dispatchEvent(
      env.makeEvent('touchend', {
        touches: [],
        changedTouches: [{ identifier: 3 }],
      }),
    );
    assert.equal(S.instance.state.open, false);
    assert.equal(nodes.ui.classList.contains('spot-ui-hidden'), true);
    assert.equal(nodes.ui.style.opacity, '0');
    assert.equal(nodes.ui.style.visibility, 'hidden');
    assert.equal(nodes.prevBtn.style.visibility, 'hidden');
    assert.equal(nodes.glassCanvas.style.visibility, 'hidden');
  });

  it('fades WebGL Liquid Glass HUD linearly on swipe-close without recursive alpha decay or scale', () => {
    const env = createMockEnv({ width: 1000, height: 800, mac: true });
    let clearCalls = 0;
    let drawCalls = 0;
    const origCreate = env.doc.createElement;
    env.doc.createElement = (tag) => {
      const el = origCreate(tag);
      if (String(tag).toLowerCase() === 'canvas') {
        el.width = 64;
        el.height = 64;
        el.offsetWidth = 48;
        el.offsetHeight = 48;
        const noop = () => {};
        el.getContext = (kind) => {
          if (kind === '2d') {
            return {
              fillStyle: '',
              fillRect: noop,
              clearRect: noop,
              drawImage: noop,
              getImageData: () => ({
                data: new Uint8ClampedArray(64 * 64 * 4),
              }),
            };
          }
          if (kind !== 'webgl2') {
            return null;
          }
          return {
            VERTEX_SHADER: 1,
            FRAGMENT_SHADER: 2,
            COMPILE_STATUS: 3,
            LINK_STATUS: 4,
            ACTIVE_UNIFORMS: 5,
            ARRAY_BUFFER: 6,
            STATIC_DRAW: 7,
            FLOAT: 8,
            TEXTURE0: 9,
            TEXTURE_2D: 10,
            TEXTURE_WRAP_S: 11,
            TEXTURE_WRAP_T: 12,
            CLAMP_TO_EDGE: 13,
            TEXTURE_MAG_FILTER: 14,
            TEXTURE_MIN_FILTER: 15,
            LINEAR: 16,
            LINEAR_MIPMAP_LINEAR: 17,
            RGBA: 18,
            UNSIGNED_BYTE: 19,
            UNPACK_FLIP_Y_WEBGL: 20,
            UNPACK_PREMULTIPLY_ALPHA_WEBGL: 21,
            MAX_TEXTURE_SIZE: 22,
            COLOR_BUFFER_BIT: 23,
            BLEND: 24,
            ONE: 25,
            ONE_MINUS_SRC_ALPHA: 26,
            TRIANGLE_STRIP: 27,
            NO_ERROR: 0,
            createShader: () => ({}),
            shaderSource: noop,
            compileShader: noop,
            getShaderParameter: () => true,
            getShaderInfoLog: () => '',
            createProgram: () => ({}),
            attachShader: noop,
            bindAttribLocation: noop,
            linkProgram: noop,
            getProgramParameter: (p, param) => (param === 5 ? 0 : true),
            getActiveUniform: () => ({ name: 'u' }),
            getUniformLocation: () => ({}),
            createBuffer: () => ({}),
            bindBuffer: noop,
            bufferData: noop,
            enableVertexAttribArray: noop,
            vertexAttribPointer: noop,
            createTexture: () => ({}),
            activeTexture: noop,
            bindTexture: noop,
            texParameteri: noop,
            texImage2D: noop,
            generateMipmap: noop,
            pixelStorei: noop,
            useProgram: noop,
            uniform1i: noop,
            uniform1f: noop,
            uniform2f: noop,
            uniform3fv: noop,
            uniform4f: noop,
            getParameter: () => 4096,
            getError: () => 0,
            viewport: noop,
            clearColor: noop,
            clear: () => {
              clearCalls += 1;
            },
            enable: noop,
            blendFunc: noop,
            drawArrays: () => {
              drawCalls += 1;
            },
          };
        };
      }
      return el;
    };
    env.win.Float32Array = Float32Array;
    env.win.Uint8Array = Uint8Array;
    env.win.Uint8ClampedArray = Uint8ClampedArray;
    env.ctx.Float32Array = Float32Array;
    env.ctx.Uint8Array = Uint8Array;
    env.ctx.Uint8ClampedArray = Uint8ClampedArray;
    env.ctx.Node = env.win.Node;
    env.win.matchMedia = () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    });
    env.win.devicePixelRatio = 2;

    env.addGallery();
    const { S, nodes, canvas } = openViewer(env, SRC_CODE, 0, 1000, 800);
    assert.equal(S.instance.overlay.classList.contains('spot-has-webgl'), true);
    env.win._advance(400);
    assert.equal(nodes.topbar.style.opacity, '1.000');
    assert.equal(nodes.topbar.style.transform.includes('scale('), false);
    assert.equal(nodes.bottombar.style.transform.includes('scale('), false);
    assert.equal(nodes.prevBtn.style.transform, 'translateX(0.00px)');
    assert.equal(nodes.nextBtn.style.transform, 'translateX(0.00px)');

    // Revealing prev button on slide 1 draws its WebGL glass synchronously on the same frame.
    const drawsBeforeNav = drawCalls;
    nodes.nextBtn.dispatchEvent(env.makeEvent('click'));
    assert.equal(nodes.prevBtn.style.display, '');
    assert.ok(drawCalls > drawsBeforeNav);
    env.win._advance(2100);
    assert.equal(nodes.topbar.style.opacity, '0.000');

    // Continuous mouse movement must not pause or restart the HUD show animation.
    S.instance.overlay.dispatchEvent(
      env.makeEvent('pointermove', {
        pointerType: 'mouse',
        clientX: 100,
        clientY: 100,
      }),
    );
    for (let i = 1; i <= 10; i++) {
      S.instance.overlay.dispatchEvent(
        env.makeEvent('pointermove', {
          pointerType: 'mouse',
          clientX: 100 + i * 5,
          clientY: 100,
        }),
      );
      env.win._advance(16);
    }
    assert.ok(Number(nodes.topbar.style.opacity) > 0.3);
    for (let i = 11; i <= 25; i++) {
      S.instance.overlay.dispatchEvent(
        env.makeEvent('pointermove', {
          pointerType: 'mouse',
          clientX: 100 + i * 5,
          clientY: 100,
        }),
      );
      env.win._advance(16);
    }
    assert.equal(nodes.topbar.style.opacity, '1.000');

    // Step downward in swipe-close: opacity must track distance linearly, never decay recursively.
    for (let i = 0; i < 3; i++) {
      canvas.dispatchEvent(
        env.makeEvent('wheel', {
          deltaX: 0,
          deltaY: 10,
          deltaMode: 0,
          ctrlKey: false,
          clientX: 500,
          clientY: 400,
        }),
      );
    }
    const opAfter30 = Number(nodes.topbar.style.opacity);
    assert.ok(Math.abs(opAfter30 - (1 - 30 / 50)) < 0.05);

    // Stepping back upward restores opacity cleanly (proving #hudAlpha stayed intact).
    canvas.dispatchEvent(
      env.makeEvent('wheel', {
        deltaX: 0,
        deltaY: -10,
        deltaMode: 0,
        ctrlKey: false,
        clientX: 500,
        clientY: 400,
      }),
    );
    const opAfterUp = Number(nodes.topbar.style.opacity);
    assert.ok(opAfterUp > opAfter30);

    // Closing clears WebGL immediately and hides all HUD elements synchronously.
    assert.equal(env.doc.body.classList.contains('spot-page-bg'), true);
    assert.equal(env.doc.body.classList.contains('spot-page-dim'), true);
    const clearsBefore = clearCalls;
    S.instance.close();
    assert.equal(nodes.topbar.style.opacity, '0.000');
    assert.equal(nodes.ui.style.visibility, 'hidden');
    assert.equal(nodes.glassCanvas.style.visibility, 'hidden');
    assert.ok(clearCalls > clearsBefore);
    assert.match(env.doc.body.style.transition, /background-color 550ms/);
    assert.equal(env.doc.body.classList.contains('spot-page-dim'), false);
    assert.equal(env.doc.body.classList.contains('spot-page-anim'), true);
    env.win._advance(700);
    assert.equal(env.doc.body.style.backgroundColor, '');
    assert.equal(env.doc.body.style.transition, '');
    assert.equal(env.doc.body.classList.contains('spot-page-bg'), false);
    assert.equal(env.doc.body.classList.contains('spot-page-dim'), false);
    assert.equal(env.doc.body.classList.contains('spot-page-anim'), false);
  });

  it('classifies scaled Windows Chrome mouse wheels as mouse and hides active thumbnail on navigation', () => {
    const env = createMockEnv({ width: 1200, height: 800, mac: false });
    const g = env.addGallery();
    const { S, canvas } = openViewer(env, SRC_CODE, 0, 1200, 800);
    assert.equal(g.imgs[0].style.visibility, 'hidden');
    assert.equal(g.imgs[1].style.visibility, '');

    // Scaled Windows Chrome mouse notch (fractional deltaY < 100, non-120 wheelDelta).
    canvas.dispatchEvent(
      env.makeEvent('wheel', {
        deltaX: -0,
        deltaY: 86.20689135173286,
        deltaMode: 0,
        wheelDelta: -89,
        wheelDeltaX: 0,
        wheelDeltaY: -89,
        ctrlKey: false,
        clientX: 600,
        clientY: 400,
      }),
    );
    assert.equal(env.doc.body.classList.contains('using-mouse'), true);
    assert.equal(env.doc.body.classList.contains('using-trackpad'), false);
    env.win._advance(900);
    assert.equal(S.instance.state.itemIndex, 1);

    // Navigating to slide 1 restores thumbnail 0 and hides thumbnail 1 until close completes.
    assert.equal(g.imgs[0].style.visibility, '');
    assert.equal(g.imgs[1].style.visibility, 'hidden');

    // Coalesced double-notch (wheelDelta = 240) and horizontal tilt stay classified as mouse.
    canvas.dispatchEvent(
      env.makeEvent('wheel', {
        deltaX: 0,
        deltaY: 80,
        deltaMode: 0,
        wheelDelta: -240,
        ctrlKey: false,
        clientX: 600,
        clientY: 400,
      }),
    );
    assert.equal(env.doc.body.classList.contains('using-mouse'), true);
    env.win._advance(900);
    assert.equal(S.instance.state.itemIndex, 2);
    assert.equal(g.imgs[1].style.visibility, '');
    assert.equal(g.imgs[2].style.visibility, 'hidden');

    S.instance.close();
    assert.equal(g.imgs[2].style.visibility, 'hidden');
    env.win._flush(28, 20);
    assert.equal(g.imgs[2].style.visibility, '');
  });
});
