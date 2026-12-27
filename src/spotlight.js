/*!
 * Spotlight JS v1.0.4
 * Copyright (c) 2026 Anastasia Shebalkina
 * Licensed under the MIT License (see LICENSE)
 *
 * Includes Tabler Icons (https://tabler.io/icons), MIT License
 * Copyright (c) 2020-2026 Tabler Icons Authors (see LICENSE.tabler-icons)
 */

(() => {
  'use strict';

  let __spotlight_instance = null;
  let __spotlight_debug__ = false;

  const PHASE = {
    CLOSED: 'closed',
    OPENING: 'opening',
    IDLE: 'idle',
    PANNING: 'panning',
    PINCHING: 'pinching',
    SWIPE_CLOSE: 'swipe-close',
    PAGING_DRAG: 'paging-drag',
    PAGING_SETTLE: 'paging-settle',
    CLOSING: 'closing',
  };

  const WHEEL_STATE = {
    IDLE: 'idle',
    TRACKING: 'tracking',
    CONSUMED: 'consumed',
  };

  // --- Security ---
  const BLOCKED_URL_PROTOCOLS = ['javascript:', 'vbscript:'];
  const SAFE_IMAGE_PROTOCOLS = ['http:', 'https:', 'data:'];
  const MAX_AUTO_SELECTOR_LENGTH = 200;

  // --- ID & Attr Helpers ---
  const ID_BASE = 36;
  const ID_SLICE_START = 2;
  const ID_SLICE_END = 9;
  const ATTR_EVENT_PREFIX_LEN = 2;

  // --- Zoom & Scale ---
  const ZOOM_FACTOR = 1.2;
  const MAX_SCALE = 8;
  const MIN_SCALE = 1;
  const MIN_PINCH_SCALE = 0.5;
  const ZOOM_IDLE_EPSILON = 0.02;
  const ZOOM_EDGE_EPSILON = 2;
  const PERCENTAGE = 100;
  const CENTER_OFFSET = 0.5;
  const FLOAT_PRECISION = 4;
  const SCALE_EPSILON = 0.0001;
  const ASPECT_RATIO_EPSILON = 0.02;
  const TRACKPAD_PINCH_SENSITIVITY = 0.01;
  const MIN_WHEEL_ZOOM_FACTOR = 0.5;
  const MAX_WHEEL_ZOOM_FACTOR = 2;
  const TWO_FINGERS = 2;

  // --- Friction ---
  const FRICTION_DAMPEN_MIN = 0.01;
  const FRICTION_EXP_SCALE = 100;
  const FRICTION_MULTIPLIER = 0.4;
  const FRICTION_X_MIN = 0.05;
  const FRICTION_X_MULTIPLIER = 0.6;
  const FRICTION_X_SCALE = 3;
  const FRICTION_Y_MAX = 1.5;

  // --- Touch / Swipe / Tap ---
  const GESTURE_DEAD_ZONE_PX = 10;
  const TAP_MAX_DURATION_MS = 300;
  const DOUBLE_TAP_MAX_DELAY_MS = 280;
  const DOUBLE_TAP_MAX_DISTANCE_PX = 30;
  const DOUBLE_TAP_ZOOM_SCALE = 2;
  const TOUCH_PAGING_HORIZONTAL_INTENT_RATIO = 0.85;
  const SWIPE_DOWN_THRESHOLD = 100;
  const SWIPE_CLOSE_TRIGGER_MULTIPLIER = 1.5;
  const SWIPE_CLOSE_MIN_DISTANCE = 20;
  const SWIPE_CLOSE_VELOCITY_THRESHOLD = 0.5;
  const SWIPE_CLOSE_UI_PROGRESS_RATIO = 3;
  const SWIPE_SCALE_REDUCTION_BASE = 0.3;
  const SWIPE_THUMBNAIL_RADIUS_FALLBACK = 12;
  const SWIPE_RADIUS_PRECISION = 1;
  const SWIPE_RADIUS_EPSILON = 0.05;
  const SWIPE_PINCH_RADIUS_SNAP_PX = 3;
  const SWIPE_CLOSE_DIVISOR = 150;
  const SWIPE_RETURN_DURATION = 300;
  const CLOSE_FALLBACK_SCALE = 0.92;
  const CLOSE_DELAY = 220;

  // --- Carousel & Spring ---
  const PAGING_PREFETCH_RADIUS = 2;
  const PAGING_SPACER_WIDTH = 48;
  const PAGING_RUBBER_BAND = 0.3;
  const PAGING_SPRING_STIFFNESS = 450;
  const PAGING_SPRING_DAMPING = 42.5;
  const PAGING_SPRING_MASS = 1;
  const PAGING_SPRING_MAX_FRAME_MS = 34;
  const PAGING_SPRING_POSITION_EPSILON = 0.5;
  const PAGING_SPRING_VELOCITY_EPSILON = 25;
  const PAGING_PROJECTION_SEC = 0.18;
  const PAGING_COMMIT_RATIO = 0.28;
  const PAGING_COMMIT_PROJECTED_RATIO = 0.38;
  const PAGING_DOMINANT_RATIO = 0.5;
  const PAGING_FLICK_MIN_DISTANCE = 24;
  const PAGING_FLICK_VELOCITY = 0.2;
  const PAGING_CANCEL_VELOCITY = 0.2;
  const PAGING_VELOCITY_WINDOW_MS = 140;
  const PAGING_VELOCITY_MIN_SAMPLE_MS = 16;
  const PAGING_VELOCITY_MAX_SAMPLES = 8;
  const PAGING_VELOCITY_MIN_SAMPLES = 2;
  const PAGING_MAX_RELEASE_VELOCITY = 2.2;
  const PAGING_HIDE_FALLBACK_DELAY = 120;
  const SLOT_PREV = 0;
  const SLOT_CURRENT = 1;
  const SLOT_NEXT = 2;

  // --- Wheel & Trackpad ---
  const WHEEL_RATIO_THRESHOLD = 0.65;
  const WHEEL_Y_THRESHOLD = 10;
  const MOUSE_WHEEL_NAV_DEBOUNCE = 300;
  const MOUSE_WHEEL_NAV_THRESHOLD = 2;
  const TRACKPAD_SWIPE_THRESHOLD = 40;
  const WHEEL_GESTURE_IDLE_MS = 150;
  const WHEEL_CONSUMED_MIN_MS = 220;
  const WHEEL_CONSUMED_MIN_DECAY_FRAMES = 3;
  const WHEEL_CONSUMED_MAX_MIN_DELTA = 4;
  const WHEEL_CONSUMED_REARM_MIN_DELTA = 8;
  const WHEEL_CONSUMED_ACCEL_MULTIPLIER = 2;
  const WHEEL_CONSUMED_ACCEL_OFFSET = 6;
  const WHEEL_REVERSE_MIN_MS = 220;
  const WHEEL_VERTICAL_BREAKOUT_RATIO = 2.5;
  const WHEEL_VERTICAL_BREAKOUT_DELTA = 10;
  const DELTA_THRESHOLD_MIN = 1;
  const DELTA_DIFF_THRESHOLD = 1;
  const DOM_DELTA_PIXEL = 0;
  const MOUSE_WHEEL_DELTA_FIXED = 100;
  const MOUSE_WHEEL_WHEELDELTA_FIXED = 120;
  const MOUSE_WHEEL_MIN_SCALED_DELTA = 50;
  const MOUSE_WHEEL_REPEAT_MIN_DELTA = 40;
  const MOUSE_WHEEL_REPEAT_EPSILON = 0.01;

  // --- Calibration ---
  const INPUT_DETECTION_DELAY = 400;
  const CALIBRATION_COOLDOWN = 800;
  const CALIBRATION_CLOSE_DELAY = 300;
  const CALIBRATION_TARGET = 80;

  // --- Animation & UI ---
  const SHARED_ELEMENT_TRANSITION_DURATION = 550;
  const BEZIER_X1 = 0.32;
  const BEZIER_Y1 = 0.72;
  const BEZIER_X2 = 0;
  const BEZIER_Y2 = 1;
  const BEZIER_EPSILON = 0.001;
  const BEZIER_MAX_ITER = 8;
  const BEZIER_COEFF_THREE = 3;
  const BEZIER_COEFF_TWO = 2;
  const CLOSE_SCROLL_LOCK_IDLE_DELAY = 100;
  const CLOSE_SCROLL_LOCK_MAX_DURATION = 2000;
  const UI_HIDE_DELAY = 1500;
  const WEAKREF_CLEANUP_INTERVAL = 30000;

  // --- Render Loop ---
  const CONVERGENCE_SCALE = 0.001;
  const CONVERGENCE_TRANSLATE = 0.1;
  const LERP_DECAY = 15;
  const MAX_FRAME_DT = 60;
  const MS_PER_SECOND = 1000;

  // --- Error Tracking ---
  const MAX_CAUGHT_ERRORS = 200;

  // --- Storage & Accessibility ---
  const LS_KEY_NATURAL = 'spotlight-natural-scrolling';
  const ANNOUNCE_CLEAR_DELAY = 1000;
  const COMPLETION_ANNOUNCE_OFFSET = 200;
  const FOCUSABLE_SELECTOR =
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

  // --- CSS Classes ---
  const CLASS_UI_HIDDEN = 'spot-ui-hidden';
  const CLASS_UI_VISIBLE = 'spot-ui-visible';
  const CLASS_NAV_HIDDEN = 'spot-nav-hidden';
  const CLASS_OPEN = 'spot-open';
  const CLASS_HAS_WEBGL = 'spot-has-webgl';
  const CLASS_GLASS_FALLBACK = 'spot-glass-fallback';
  const CLASS_PAGE_BG = 'spot-page-bg';
  const CLASS_PAGE_ANIM = 'spot-page-anim';
  const CLASS_PAGE_DIM = 'spot-page-dim';

  // --- Liquid Glass HUD ---
  const HUD_SLIDE_PX = 14;
  const HUD_SHOW_DURATION = 320;
  const HUD_HIDE_DURATION = 220;
  const HUD_ALPHA_EPSILON = 0.004;
  const HUD_OPACITY_PRECISION = 3;
  const HUD_OFFSET_PRECISION = 2;
  const MOBILE_BREAKPOINT_PX = 600;
  const ZOOM_BTN_EPSILON = 0.001;
  const BG_DARK_R = 0.051;
  const BG_DARK_G = 0.059;
  const BG_DARK_B = 0.078;
  const GLASS_DEFAULT_BG_DARK = [BG_DARK_R, BG_DARK_G, BG_DARK_B];

  const DEFAULT_CONFIG = {
    cspNonce: null,
    allowLocalFiles: false,
    maxDataUrlLength: 2_000_000,
    allowedDataImageMimeTypes: [
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/webp',
      'image/gif',
      'image/avif',
    ],
    onError: null,
    autoInitRootSelector: 'article, .gallery',
  };

  let __spotlight_config = { ...DEFAULT_CONFIG };

  const normalizeConfig = (rawConfig) => {
    const raw = rawConfig && typeof rawConfig === 'object' ? rawConfig : {};
    const parsedMax = Number(raw.maxDataUrlLength);
    const maxDataUrlLength =
      Number.isFinite(parsedMax) && parsedMax > 0
        ? parsedMax
        : DEFAULT_CONFIG.maxDataUrlLength;
    const allowList =
      Array.isArray(raw.allowedDataImageMimeTypes) &&
      raw.allowedDataImageMimeTypes.length > 0
        ? raw.allowedDataImageMimeTypes
        : DEFAULT_CONFIG.allowedDataImageMimeTypes;
    return {
      ...DEFAULT_CONFIG,
      ...raw,
      maxDataUrlLength,
      allowedDataImageMimeTypes: allowList,
    };
  };

  const getConfig = () => normalizeConfig(__spotlight_config);

  const getAutoRootSelector = () => {
    const config = getConfig();
    let sel = String(config.autoInitRootSelector || '').trim();
    if (!sel || sel.length > MAX_AUTO_SELECTOR_LENGTH || sel === '*') {
      sel = DEFAULT_CONFIG.autoInitRootSelector;
    }
    return sel;
  };

  const matchesSelectorSafe = (el, selector) => {
    if (!el || typeof el.matches !== 'function') {
      return false;
    }
    try {
      return el.matches(selector);
    } catch {
      try {
        return el.matches(DEFAULT_CONFIG.autoInitRootSelector);
      } catch {
        return false;
      }
    }
  };

  const closestSelectorSafe = (el, selector) => {
    if (!el || typeof el.closest !== 'function') {
      return null;
    }
    try {
      return el.closest(selector);
    } catch {
      try {
        return el.closest(DEFAULT_CONFIG.autoInitRootSelector);
      } catch {
        return null;
      }
    }
  };

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const lerp = (from, to, t) => from + (to - from) * t;

  const prefersReducedMotion = () =>
    Boolean(
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );

  // Evaluates cubic-bezier(BEZIER_X1, BEZIER_Y1, BEZIER_X2, BEZIER_Y2).
  const evalSharedBezier = (x) => {
    if (x <= 0) {
      return 0;
    }
    if (x >= 1) {
      return 1;
    }
    const cx = BEZIER_COEFF_THREE * BEZIER_X1;
    const bx = BEZIER_COEFF_THREE * (BEZIER_X2 - BEZIER_X1) - cx;
    const ax = 1 - cx - bx;
    const cy = BEZIER_COEFF_THREE * BEZIER_Y1;
    const by = BEZIER_COEFF_THREE * (BEZIER_Y2 - BEZIER_Y1) - cy;
    const ay = 1 - cy - by;

    let t = x;
    for (let i = 0; i < BEZIER_MAX_ITER; i++) {
      const sampleX = ((ax * t + bx) * t + cx) * t;
      const err = sampleX - x;
      if (Math.abs(err) < BEZIER_EPSILON) {
        break;
      }
      const dx = (BEZIER_COEFF_THREE * ax * t + BEZIER_COEFF_TWO * bx) * t + cx;
      if (Math.abs(dx) < SCALE_EPSILON) {
        break;
      }
      t = clamp(t - err / dx, 0, 1);
    }
    return ((ay * t + by) * t + cy) * t;
  };

  const $$ = (sel, root = document) => {
    try {
      return Array.from(root.querySelectorAll(sel));
    } catch {
      return [];
    }
  };

  const isUnsafeProp = (key) =>
    key === '__proto__' || key === 'constructor' || key === 'prototype';

  const applyElementAttr = (el, k, v) => {
    if (isUnsafeProp(k)) {
      return;
    }
    if (k === 'style' && v && typeof v === 'object') {
      Object.entries(v).forEach(([sk, sv]) => {
        if (!isUnsafeProp(sk)) {
          el.style[sk] = sv;
        }
      });
    } else if (k.startsWith('on')) {
      if (typeof v === 'function') {
        el.addEventListener(k.slice(ATTR_EVENT_PREFIX_LEN), v);
      }
    } else if (k === 'dataset' && v && typeof v === 'object') {
      Object.entries(v).forEach(([dk, dv]) => {
        if (!isUnsafeProp(dk)) {
          el.dataset[dk] = dv;
        }
      });
    } else {
      el.setAttribute(k, v);
    }
  };

  const create = (tag, attrs = {}, children = []) => {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => applyElementAttr(el, k, v));
    children.forEach((c) =>
      typeof c === 'string'
        ? el.appendChild(document.createTextNode(c))
        : el.appendChild(c),
    );
    return el;
  };

  const _iconCache = {};

  const createIcon = (paths, className = '') => {
    const key = paths.join('') + className;
    if (_iconCache[key]) {
      return _iconCache[key].cloneNode(true);
    }

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const attrs = {
      width: '24',
      height: '24',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    };
    Object.entries(attrs).forEach(([k, v]) => svg.setAttribute(k, v));

    if (className) {
      svg.classList.add(
        'icon',
        'icon-tabler',
        'icons-tabler-outline',
        ...className.split(' ').filter(Boolean),
      );
    }

    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    bg.setAttribute('stroke', 'none');
    bg.setAttribute('d', 'M0 0h24v24H0z');
    bg.setAttribute('fill', 'none');
    svg.appendChild(bg);

    paths.forEach((d) => {
      const path = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'path',
      );
      path.setAttribute('d', d);
      svg.appendChild(path);
    });

    _iconCache[key] = svg;
    return svg.cloneNode(true);
  };

  const PATHS_PREV = ['M15 18l-6 -6l6 -6'];
  const PATHS_NEXT = ['M9 18l6 -6l-6 -6'];
  const PATHS_ZOOM_OUT = ['M5 12h14'];
  const PATHS_ZOOM_IN = ['M12 5v14', 'M5 12h14'];
  const PATHS_MAXIMIZE = ['M15 3h6v6', 'M9 21H3v-6', 'M21 3l-7 7', 'M3 21l7-7'];
  const PATHS_MINIMIZE = [
    'M4 14h6v6',
    'M20 10h-6V4',
    'M14 10l7-7',
    'M3 21l7-7',
  ];
  const PATHS_CLOSE = ['M18 6L6 18', 'M6 6l12 12'];

  const focusWithoutScroll = (el) => {
    if (!el || typeof el.focus !== 'function') {
      return;
    }
    try {
      el.focus({ preventScroll: true });
    } catch {
      el.focus();
    }
  };

  const trapFocus = (ev, focusables, stopPropagation = false) => {
    if (!focusables || !focusables.length) {
      return;
    }
    const idx = focusables.indexOf(document.activeElement);
    const nextIdx = ev.shiftKey
      ? idx > 0
        ? idx - 1
        : focusables.length - 1
      : idx >= 0
        ? (idx + 1) % focusables.length
        : 0;
    ev.preventDefault();
    if (stopPropagation) {
      ev.stopPropagation();
    }
    focusables[nextIdx].focus();
  };

  const createTouchState = (touch, now, overrides = {}) => ({
    mode: 'pending',
    id: touch.identifier,
    startX: touch.clientX,
    startY: touch.clientY,
    lastX: touch.clientX,
    lastY: touch.clientY,
    startedAt: now,
    lastTime: now,
    startTrackX: 0,
    retakenFromPaging: false,
    atLeftEdge: false,
    atRightEdge: false,
    atTopEdge: false,
    atBottomEdge: false,
    settlingX: false,
    settlingY: false,
    velocityY: 0,
    velocitySamples: [],
    ...overrides,
  });

  const createEmptyCarouselState = () => ({
    active: false,
    anchorIndex: 0,
    trackX: 0,
    velocityX: 0,
    targetOffsetSlots: 0,
    frameWidth: 0,
    step: 0,
    outgoingZoom: null,
    slots: [],
    hideRafId: null,
    hideTimerId: null,
  });

  const createEmptyWheelGesture = () => ({
    state: WHEEL_STATE.IDLE,
    accumX: 0,
    rearmAccumX: 0,
    reverseAccumX: 0,
    consumedSign: 0,
    lastAbsDeltaX: 0,
    minAbsDeltaX: Infinity,
    decayFrames: 0,
    consumedAt: 0,
    idleDeadline: 0,
    idleTimer: null,
  });

  /* eslint-disable no-magic-numbers, complexity, max-params */
  // Single-pass WebGL2 Liquid Glass renderer for floating UI pills over DOM images.
  function createLiquidGlass(canvas, options = {}) {
    if (!canvas || typeof canvas.getContext !== 'function') {
      return null;
    }
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
    });
    if (!gl) {
      return null;
    }

    const onError =
      typeof options.onError === 'function' ? options.onError : null;
    const onContextLost =
      typeof options.onContextLost === 'function'
        ? options.onContextLost
        : null;
    const matchMediaSafe = (query) =>
      typeof window.matchMedia === 'function'
        ? window.matchMedia(query)
        : { matches: false, addEventListener: () => {} };

    let colorSpace = 'srgb';
    if (
      matchMediaSafe('(color-gamut: p3)').matches &&
      'drawingBufferColorSpace' in gl &&
      'unpackColorSpace' in gl
    ) {
      try {
        gl.drawingBufferColorSpace = 'display-p3';
        gl.unpackColorSpace = 'display-p3';
        if (
          gl.drawingBufferColorSpace === 'display-p3' &&
          gl.unpackColorSpace === 'display-p3'
        ) {
          colorSpace = 'display-p3';
        } else {
          gl.drawingBufferColorSpace = 'srgb';
          gl.unpackColorSpace = 'srgb';
        }
      } catch {
        // Keep srgb fallback.
      }
    }
    const lumaW =
      colorSpace === 'display-p3'
        ? [0.22897, 0.69174, 0.07929]
        : [0.2126, 0.7152, 0.0722];
    const hasFloatBuffer =
      typeof gl.getExtension === 'function' &&
      Boolean(
        gl.getExtension('EXT_color_buffer_float') ||
        gl.getExtension('EXT_color_buffer_half_float'),
      );
    const wantHdr = () =>
      hasFloatBuffer &&
      Boolean(matchMediaSafe('(dynamic-range: high)').matches) &&
      typeof gl.drawingBufferStorage === 'function';
    let hdrExtended = false;

    const GLASS = {
      frost: 2.5,
      bezelShare: 0.35,
      pullCap: 1.25,
      split: 0.14,
      shadowY: 2,
      shadowSigma: 5,
      shadowLight: 0.09,
      shadowDark: 0.18,
      light: {
        gamma: 1.3,
        lift: 0.24,
        gain: 0.76,
        curve: 0.06,
        sat: 1.2,
        shine: 0.22,
        sheen: 0.075,
        hair: 0.36,
        cap: 0.26,
      },
      dark: {
        gamma: 0.85,
        lift: 0.06,
        gain: 0.7,
        curve: 0.26,
        sat: 1.28,
        shine: 0.26,
        sheen: 0.07,
        hair: 0.28,
        cap: 0.08,
      },
      hdrRim: 0.22,
    };
    const SP = {
      press: { w: 16, z: 0.6 },
      hx: { w: 17, z: 0.42 },
      hy: { w: 12, z: 0.34 },
    };
    const PULL = {
      small: 72,
      sr: 4,
      sp: 0.15,
      r: 3,
      rp: 0.04,
      rMax: 10,
      res: 0.55,
      fol: 0.18,
      fp: 5e-4,
      rel: 0.5,
      rb: 0.42,
      st: 0.5,
      sMax: 0.2,
      lMax: 0.12,
    };
    const GLOW = {
      amt: 3.55,
      reach: 1.65,
      spread: 3,
      hold: 0.04,
      rise: 60,
      fade: 14,
      sp: 5,
      sReach: 0.7,
      sSpread: 0.7,
      sRise: 24,
    };
    const LIGHT = {
      str: 0.3,
      strD: 0.16,
      size: 0.9,
      min: 36,
      max: 180,
      rise: 0.12,
      bounce: 0.2,
      fade: 0.18,
    };

    const gClamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
    const gLerp = (a, b, t) => a + (b - a) * t;
    const smooth = (a, b, v) => {
      const t = gClamp((v - a) / (b - a));
      return t * t * (3 - 2 * t);
    };
    const rb = (o, l) =>
      l > 0
        ? Math.sign(o) * l * (1 - 1 / ((Math.abs(o) * PULL.res) / l + 1))
        : 0;
    const step = (s, to, w, z, dt) => {
      const d = s.x - to;
      if (z > 0.9995) {
        const b = s.v + w * d;
        const e = Math.exp(-w * dt);
        s.x = to + (d + b * dt) * e;
        s.v = (s.v - w * b * dt) * e;
      } else {
        const wd = w * Math.sqrt(1 - z * z);
        const b = (s.v + z * w * d) / wd;
        const e = Math.exp(-z * w * dt);
        const c = Math.cos(wd * dt);
        const sn = Math.sin(wd * dt);
        const x = (d * c + b * sn) * e;
        s.x = to + x;
        s.v = e * wd * (b * c - d * sn) - z * w * x;
      }
      const sc = Math.max(1, Math.abs(to));
      if (Math.abs(s.x - to) < 5e-4 * sc && Math.abs(s.v) < 0.005 * sc) {
        s.x = to;
        s.v = 0;
        return false;
      }
      return true;
    };

    const PHOTO_SAMPLE = `
uniform sampler2D uPhoto;
uniform vec4 uPhotoRect;
uniform vec3 uBg;
uniform float uHasPhoto, uLodBias, uDpr;
vec3 samplePhoto(vec2 vp, float lod){
  if(uHasPhoto < 0.5) return uBg;
  vec2 uv = (vp - uPhotoRect.xy) / max(uPhotoRect.zw, vec2(1.0));
  vec2 dIn = min(vp - uPhotoRect.xy, (uPhotoRect.xy + uPhotoRect.zw) - vp);
  float hw = max(0.5 * exp2(max(lod, 0.0)) / uDpr, 0.5 / uDpr);
  vec2 cov = smoothstep(-hw, hw, dIn);
  float ins = cov.x * cov.y;
  if(ins <= 0.0) return uBg;
  vec4 c = textureLod(uPhoto, clamp(uv, vec2(0.0005), vec2(0.9995)), max(lod + uLodBias, 0.0));
  return mix(uBg, c.rgb + (1.0 - c.a) * uBg, ins);
}`;
    const GLASS_VS = `#version 300 es
in vec2 a; uniform vec2 uVp; uniform vec4 uBox; out vec2 vVp;
void main(){ vVp = uBox.xy + a * uBox.zw; vec2 n = vVp / uVp * 2.0 - 1.0; gl_Position = vec4(n.x, -n.y, 0.0, 1.0); }`;
    const GLASS_FS = `#version 300 es
precision highp float;
in vec2 vVp; out vec4 o;${PHOTO_SAMPLE}
uniform vec3 uLumaW;
uniform vec4 uPill, uShape, uBend, uTone, uLightCfg, uFx, uAim, uGlow, uPress;
uniform vec2 uSh;
float luma(vec3 c){ return dot(c, uLumaW); }
float sdRR(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float prof(float w, float b){ float t = clamp(w / max(b, 1e-4), 0.0, 1.0); return 1.0 - sqrt(t * (2.0 - t)); }
float cov(float d, float px){ return 1.0 - smoothstep(-0.8 * px, 0.8 * px, d); }
float line(float d, float w, float px){
  return max((7.0 * (cov(d - w * 0.173, px) + cov(d - w * 0.827, px)) + 16.0 * cov(d - w * 0.5, px)) / 30.0 - cov(d, px), 0.0);
}
float cdf(float x){
  float a = abs(x) * 0.70710678;
  float t = 1.0 + a * (0.278393 + a * (0.230389 + a * (0.000972 + a * 0.078108)));
  float t2 = t * t;
  return 0.5 * (1.0 + sign(x) * (1.0 - 1.0 / (t2 * t2)));
}
vec3 frost12(vec2 vp, float s, float g){
  if(s <= 0.15) return samplePhoto(vp, 0.0);
  float lod = max(log2(max(s * uDpr * 0.85, 1.0)) - 0.35, 0.0), gg = max(g, 0.05), tot = 0.0;
  vec3 sum = vec3(0.0);
  for(int i = 0; i < 12; i++){
    float f = float(i) + 0.5, r = sqrt(f / 12.0) * 2.2 * s, a = f * 2.39996323, w = exp(-0.5 * r * r / (s * s));
    sum += pow(max(samplePhoto(vp + vec2(cos(a), sin(a)) * r, lod), vec3(0.0)), vec3(gg)) * w;
    tot += w;
  }
  return pow(max(sum / tot, vec3(0.0)), vec3(1.0 / gg));
}
void main(){
  float px = 1.0 / uDpr;
  vec2 loc = vVp - uPill.xy;
  float d = sdRR(loc, uPill.zw, uShape.x), mask = cov(d, px), shade = 0.0;
  if(mask < 1.0){
    shade = uFx.y * (1.0 - cdf(sdRR(loc - vec2(0.0, uSh.x), uPill.zw, uShape.x) / uSh.y));
    if(d < 2.5 && uLightCfg.z > 0.0){
      vec2 n = normalize(vec2(sdRR(loc + vec2(0.5, 0.0), uPill.zw, uShape.x) - d, sdRR(loc + vec2(0.0, 0.5), uPill.zw, uShape.x) - d) + 1e-6);
      shade += (1.0 - shade) * line(d, 0.85, px) * min(uLightCfg.z * mix(uLightCfg.w, 1.0, 1.0 - abs(n.y)) / max(luma(samplePhoto(vVp, 0.0)), 0.35), 0.9);
    }
  }
  if(mask <= 0.0){ o = vec4(0.0, 0.0, 0.0, shade * uShape.y); return; }
  vec3 col;
  if(uShape.w > 0.5){
    col = mix(samplePhoto(vVp, 3.0), mix(vec3(0.95, 0.96, 0.97), vec3(0.11, 0.12, 0.15), uShape.z), 0.9);
  } else {
    vec2 n = normalize(vec2(
      sdRR(loc + vec2(0.5, 0.0), uPill.zw, uShape.x) - sdRR(loc - vec2(0.5, 0.0), uPill.zw, uShape.x),
      sdRR(loc + vec2(0.0, 0.5), uPill.zw, uShape.x) - sdRR(loc - vec2(0.0, 0.5), uPill.zw, uShape.x)
    ) + 1e-6);
    float hm = min(uPill.z, uPill.w), within = max(-d, 0.0), bezel = clamp(uBend.x, 1.0, hm);
    float pull = hm * uBend.y * prof(within, bezel);
    vec2 bent = vVp - n * pull;
    float rimFrost = uBend.w * mix(0.55, 1.0, smoothstep(0.0, bezel * 0.75, within));
    vec3 base = frost12(bent, rimFrost, uFx.x);
    float sp = uBend.z * pull;
    if(sp > 0.15){
      float spLod = max(log2(max(rimFrost * uDpr, 1.0)) + 0.05, 0.0);
      base.r = samplePhoto(bent + n * sp, spLod).r;
      base.b = samplePhoto(bent - n * sp, spLod).b;
    }
    base *= (1.0 - uFx.w);
    float l = luma(base), ch = max(max(base.r, base.g), base.b) - min(min(base.r, base.g), base.b);
    float sat = uTone.w * (1.0 - 0.38 * smoothstep(0.12, 0.72, ch));
    vec3 seen = clamp(vec3(uTone.x + l * (uTone.y - uTone.z * l)) + (base - l) * sat, 0.0, 1.0);
    if(d > -18.0){
      vec2 from = normalize(mix(vec2(0.0, -1.0), uAim.xy, uAim.z) + vec2(1e-4, 0.0));
      float facing = dot(n, from), flank = 1.0 - abs(facing);
      float bump = within < 7.0 ? smoothstep(0.0, 7.0, within) : 1.0 - smoothstep(7.0, 18.0, within);
      seen *= 1.0 - 0.019 * (max(facing, 0.0) * bump + flank * (1.0 - smoothstep(5.0, 17.0, within)));
      float shine = abs(facing * facing * facing) * mix(1.0, facing > 0.0 ? 2.0 : 0.60, uAim.z);
      seen += (1.0 - seen) * uLightCfg.y * shine * max(1.0 - within / 6.0, 0.0);
      seen += uLightCfg.x * shine * line(-d, 1.05, px) / max(mask, 1e-4) * (1.0 + uFx.z);
    }
    float reach = min(10.0, 0.55 * hm);
    if(within < reach){
      vec2 edge = vVp - n * d;
      float soft = max(uBend.w * 1.8, 6.0), sLod = log2(max(soft * uDpr, 1.0));
      vec3 nearby = 0.45 * samplePhoto(edge + n * 18.0, sLod) + 0.35 * samplePhoto(edge + n * 38.0, sLod) + 0.20 * samplePhoto(edge + n * 58.0, sLod);
      float hue = max(max(nearby.r, nearby.g), nearby.b) - min(min(nearby.r, nearby.g), nearby.b);
      if(hue > 0.015){
        vec3 delta = max(nearby - samplePhoto(edge, sLod), vec3(0.0));
        float peak = max(max(delta.r, delta.g), delta.b);
        if(peak > 0.0){
          float wash = 1.0 - within / reach, bevel = line(-d, 1.1, px) / max(mask, 1e-4);
          seen += max(vec3(0.0), 1.0 - seen) * delta * inversesqrt(0.065 + peak) * smoothstep(0.012, 0.09, hue) * (0.22 * wash * wash + 0.38 * bevel);
        }
      }
    }
    col = seen;
  }
  if(uGlow.w > 0.0){
    vec2 gd = (loc - uGlow.xy) / max(uGlow.z, 1.0);
    float g = uGlow.w * exp(-dot(gd, gd)), l = max(luma(col), 1e-4);
    col *= pow(l, 1.0 / (1.0 + g)) / l * (1.0 + uFx.z * 0.5 * smoothstep(0.2, 1.2, g));
  }
  if(uPress.w > 0.0){
    float w = uPress.w * max(1.0 - length(loc - uPress.xy) / max(uPress.z, 1.0), 0.0);
    col = mix(col, vec3(1.0 + uFx.z * 0.35), min(w, 1.0));
  }
  o = mix(vec4(0.0, 0.0, 0.0, shade), vec4(clamp(col, 0.0, 1.0 + uFx.z), 1.0), mask) * uShape.y;
}`;

    const mkProg = (vsSrc, fsSrc) => {
      const sh = (t, src) => {
        const s = gl.createShader(t);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          if (onError) {
            onError(
              new Error(gl.getShaderInfoLog(s) || 'Shader compile error'),
            );
          }
          return null;
        }
        return s;
      };
      const vs = sh(gl.VERTEX_SHADER, vsSrc);
      const fs = sh(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) {
        return null;
      }
      const p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.bindAttribLocation(p, 0, 'a');
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        return null;
      }
      const u = {};
      for (
        let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
        i < n;
        i++
      ) {
        const info = gl.getActiveUniform(p, i);
        u[info.name] = gl.getUniformLocation(p, info.name);
      }
      return { p, u };
    };
    const glassP = mkProg(GLASS_VS, GLASS_FS);
    if (!glassP) {
      return null;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new window.Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    );
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new window.Uint8Array([13, 15, 20, 255]),
    );
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.useProgram(glassP.p);
    gl.uniform1i(glassP.u.uPhoto, 0);
    gl.uniform3fv(glassP.u.uLumaW, lumaW);

    const maxTex = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096, 4096);
    const tC = document.createElement('canvas');
    tC.width = 64;
    tC.height = 64;
    const tX = tC.getContext('2d', { willReadFrequently: true, colorSpace });
    let thumb = null;

    const scene = {
      vw: 1,
      vh: 1,
      dpr: 1,
      has: 0,
      tw: 1,
      th: 1,
      rect: { x: 0, y: 0, w: 1, h: 1 },
      bg: GLASS_DEFAULT_BG_DARK.slice(),
      alpha: 0,
      topY: 0,
      bottomY: 0,
      navX: 0,
      toneFrozen: false,
      active: false,
    };
    const views = [];
    const ptr = { x: 0, y: 0, on: false, mix: 0, moved: false };
    const rm = matchMediaSafe('(prefers-reduced-motion: reduce)');
    const rt = matchMediaSafe('(prefers-reduced-transparency: reduce)');
    let raf = 0;
    let last = 0;
    let dead = false;
    let dirty = true;

    const allocStorage = () => {
      hdrExtended = false;
      if (wantHdr()) {
        try {
          while (gl.getError() !== gl.NO_ERROR) {
            // Drain prior errors.
          }
          gl.drawingBufferStorage(gl.RGBA16F, canvas.width, canvas.height);
          if (gl.getError() === gl.NO_ERROR) {
            if (typeof canvas.configureHighDynamicRange === 'function') {
              canvas.configureHighDynamicRange({ mode: 'extended' });
              hdrExtended = true;
            }
          }
        } catch {
          // Keep standard buffer.
        }
      }
    };

    const clearNow = () => {
      scene.alpha = 0;
      dirty = false;
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    };

    const wake = () => {
      if (!raf && !dead && scene.active) {
        raf = requestAnimationFrame(draw);
      }
    };

    const setBg = (css) => {
      if (!tX) {
        return;
      }
      try {
        tX.fillStyle = css;
        tX.fillRect(0, 0, 1, 1);
        const d = tX.getImageData(0, 0, 1, 1).data;
        scene.bg = [d[0] / 255, d[1] / 255, d[2] / 255];
      } catch {
        // Keep current background color.
      }
      dirty = true;
      wake();
    };

    const setPhoto = (src, snapTone = true) => {
      const rawSrc =
        src && typeof src.getAttribute === 'function'
          ? src.getAttribute('src') || ''
          : '';
      if (
        !src ||
        !src.naturalWidth ||
        !src.naturalHeight ||
        /\.svg($|\?)/i.test(rawSrc)
      ) {
        scene.has = 0;
        thumb = null;
        dirty = true;
        wake();
        return false;
      }
      const sw = src.naturalWidth || src.width || 1;
      const sh = src.naturalHeight || src.height || 1;
      let up = src;
      let tw = sw;
      let th = sh;
      if (Math.max(sw, sh) > maxTex) {
        const k = maxTex / Math.max(sw, sh);
        tw = Math.round(sw * k);
        th = Math.round(sh * k);
        const tmp = document.createElement('canvas');
        tmp.width = tw;
        tmp.height = th;
        const tmpCtx = tmp.getContext('2d', { colorSpace });
        if (tmpCtx) {
          tmpCtx.drawImage(src, 0, 0, tw, th);
          up = tmp;
        }
      }
      try {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, up);
        gl.generateMipmap(gl.TEXTURE_2D);
        scene.tw = tw;
        scene.th = th;
        scene.has = 1;
        if (tX) {
          tX.clearRect(0, 0, 64, 64);
          tX.drawImage(src, 0, 0, 64, 64);
          thumb = tX.getImageData(0, 0, 64, 64).data;
        }
      } catch {
        scene.has = 0;
        thumb = null;
      }
      for (const v of views) {
        if (snapTone) {
          v.snap = true;
        }
        v.hold = 0;
      }
      dirty = true;
      wake();
      return scene.has === 1;
    };

    const sampleThumb = (cx, cy, hx, hy) => {
      const bg = scene.bg;
      const pr = scene.rect;
      const at = (vx, vy) => {
        if (
          !thumb ||
          !scene.has ||
          vx < pr.x ||
          vx > pr.x + pr.w ||
          vy < pr.y ||
          vy > pr.y + pr.h
        ) {
          return lumaW[0] * bg[0] + lumaW[1] * bg[1] + lumaW[2] * bg[2];
        }
        const tx = Math.min(
          63,
          Math.max(0, Math.floor(((vx - pr.x) / pr.w) * 64)),
        );
        const ty = Math.min(
          63,
          Math.max(0, Math.floor(((vy - pr.y) / pr.h) * 64)),
        );
        const i = (ty * 64 + tx) * 4;
        return (
          (lumaW[0] * thumb[i] +
            lumaW[1] * thumb[i + 1] +
            lumaW[2] * thumb[i + 2]) /
          255
        );
      };
      let sum = 0;
      let sq = 0;
      let det = 0;
      let br = 0;
      const G = 8;
      for (let y = 0; y < G; y++) {
        for (let x = 0; x < G; x++) {
          const jx = Math.abs(Math.sin(x * 12.98 + y * 78.23) * 43758.5) % 1;
          const jy = Math.abs(Math.sin(x * 39.34 + y * 11.13) * 43758.5) % 1;
          const vx = cx - hx + ((x + jx) / G) * hx * 2;
          const vy = cy - hy + ((y + jy) / G) * hy * 2;
          const l = at(vx, vy);
          det += Math.abs(at(vx + 6, vy) - l) + Math.abs(at(vx, vy + 6) - l);
          sum += l;
          sq += l * l;
          if (l >= 0.6) {
            br++;
          }
        }
      }
      const n = G * G;
      const lum = sum / n;
      return {
        lum,
        ctr: Math.min(1, 2 * Math.sqrt(Math.max(0, sq / n - lum * lum))),
        busy: smooth(0.08, 0.34, (det * 1.4) / n),
        br: br / n,
      };
    };

    const measure = () => {
      for (const v of views) {
        const r = v.el.getBoundingClientRect();
        v.w = v.el.offsetWidth;
        v.h = v.el.offsetHeight;
        v.cx = r.left + r.width / 2 - v.px.x - v.hudX;
        v.cy = r.top + r.height / 2 - v.py.x - v.hudY;
        v.r =
          Number.parseFloat(
            window.getComputedStyle(v.el).borderTopLeftRadius,
          ) || 0;
      }
      dirty = true;
      wake();
    };

    const resize = (vw, vh, dpr) => {
      scene.vw = vw;
      scene.vh = vh;
      scene.dpr = dpr;
      canvas.width = Math.max(2, Math.round(vw * dpr));
      canvas.height = Math.max(2, Math.round(vh * dpr));
      allocStorage();
      measure();
    };

    const flash = (v, x, y) => {
      if (v.fl.x < 0.08) {
        v.fsp.x = 0;
        v.fsp.v = 0;
      }
      v.fx = x === undefined ? 0 : gClamp(x - v.cx, -v.w / 2, v.w / 2);
      v.fy =
        y === undefined ? 0 : gClamp(y - (v.cy + v.hudY), -v.h / 2, v.h / 2);
      v.fSm = 1 - smooth(2, 2.4, v.w / Math.max(v.h, 1));
      v.fLv = Math.min(Math.max(v.fl.x, 0) + 1, 3);
      v.fHold = GLOW.hold;
      wake();
    };

    function draw(now) {
      raf = 0;
      if (dead || !scene.active) {
        return;
      }
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      const still = rm.matches;
      const tMix = ptr.on && !still ? 1 : 0;
      const prevMix = ptr.mix;
      ptr.mix += (tMix - ptr.mix) * Math.min(1, dt * 6);
      if (Math.abs(ptr.mix - tMix) < 0.002) {
        ptr.mix = tMix;
      }
      let run = ptr.mix !== tMix;
      let needDraw = dirty || ptr.moved || ptr.mix !== prevMix;
      ptr.moved = false;
      dirty = false;

      if (scene.alpha > 0.004) {
        for (const v of views) {
          if (v.w < 2 || v.h < 2) {
            continue;
          }
          const cxLive = v.cx + v.hudX;
          const cyLive = v.cy + v.hudY;
          const lv = sampleThumb(cxLive, cyLive, v.w / 2, v.h / 2);
          const wanted =
            v.tone === 'light'
              ? lv.lum < 0.6 || lv.ctr > 0.32
                ? 'dark'
                : 'light'
              : lv.lum > 0.7 && lv.ctr < 0.22
                ? 'light'
                : 'dark';
          if (scene.toneFrozen) {
            v.hold = 0;
          } else if (v.snap) {
            v.tone = wanted;
            v.dm = wanted === 'dark' ? 1 : 0;
            v.busy = lv.busy;
            v.br = lv.br;
            v.hold = 0;
            v.snap = false;
            needDraw = true;
          } else {
            v.hold = wanted === v.tone ? 0 : v.hold + dt;
            if (wanted !== v.tone && (still || v.hold >= 0.3)) {
              v.tone = wanted;
              v.hold = 0;
            }
            const toDm = v.tone === 'dark' ? 1 : 0;
            const k = 1 - Math.exp(-dt / 0.24);
            if (still) {
              v.dm = toDm;
              v.busy = lv.busy;
              v.br = lv.br;
            } else {
              if (Math.abs(toDm - v.dm) > 0.004) {
                v.dm += (toDm - v.dm) * k;
                run = true;
                needDraw = true;
              } else {
                v.dm = toDm;
              }
              if (Math.abs(lv.busy - v.busy) > 0.008) {
                v.busy += (lv.busy - v.busy) * k;
                run = true;
                needDraw = true;
              }
              if (Math.abs(lv.br - v.br) > 0.01) {
                v.br += (lv.br - v.br) * k;
                run = true;
                needDraw = true;
              }
            }
            if (v.hold > 0) {
              run = true;
            }
          }
          if (v.el.dataset.tone !== v.tone) {
            v.el.dataset.tone = v.tone;
          }

          let sx = 1;
          let sy = 1;
          if (still) {
            v.pr.x = 0;
            v.gx.x = 0;
            v.gy.x = 0;
            v.px.x = 0;
            v.py.x = 0;
            v.lt.x = 0;
            v.fl.x = 0;
            v.sc.x = 1;
          } else if (v.btn) {
            const hov = v.hov ? 1 : 0;
            const down = v.dn || Boolean(v.by);
            const ms = 1 + 12 / v.w;
            run = step(v.pr, down ? 1 : 0, SP.press.w, SP.press.z, dt) || run;
            run = step(v.gx, hov, SP.hx.w, SP.hx.z, dt) || run;
            run = step(v.gy, hov, SP.hy.w, SP.hy.z, dt) || run;
            run =
              step(
                v.sc,
                down ? Math.min(1.08, ms) : hov ? Math.min(1.04, ms) : 1,
                SP.press.w,
                SP.press.z,
                dt,
              ) || run;
            if (v.pull && (v.by || v.px.x || v.py.x || v.px.v || v.py.v)) {
              const sz = Math.max(v.w, v.h);
              const sm = sz <= PULL.small;
              let tx = 0;
              let ty = 0;
              if (v.by) {
                const dx = sm
                  ? v.by.nx - v.by.x
                  : v.by.nx - gClamp(v.by.nx, v.cx - v.w / 2, v.cx + v.w / 2);
                const dy = sm
                  ? v.by.ny - v.by.y
                  : v.by.ny -
                    gClamp(v.by.ny, cyLive - v.h / 2, cyLive + v.h / 2);
                const lim = sm
                  ? PULL.sr + PULL.sp * sz
                  : Math.min(PULL.rMax, PULL.r + PULL.rp * sz);
                tx = rb(dx, lim);
                ty = rb(dy, lim);
              }
              const w =
                (2 * Math.PI) / (v.by ? PULL.fol + PULL.fp * sz : PULL.rel);
              const z = v.by ? 1 : 1 - PULL.rb;
              const mx = step(v.px, tx, w, z, dt);
              const my = step(v.py, ty, w, z, dt);
              const cap = sm ? PULL.sMax : PULL.lMax;
              const kx = Math.min(
                cap,
                (PULL.st * Math.abs(v.px.x)) / v.w + 7e-5 * Math.abs(v.px.v),
              );
              const ky = Math.min(
                cap,
                (PULL.st * Math.abs(v.py.x)) / v.h + 7e-5 * Math.abs(v.py.v),
              );
              sx = (1 + kx) / Math.sqrt(1 + ky);
              sy = (1 + ky) / Math.sqrt(1 + kx);
              if (v.by || mx || my) {
                run = true;
              }
            }
            const fLit = v.fBy !== -1 || v.fKey || v.fHold > 0;
            v.fHold = Math.max(0, v.fHold - dt);
            run =
              step(
                v.fl,
                fLit ? v.fLv : 0,
                fLit ? gLerp(GLOW.rise, GLOW.sRise, v.fSm) : GLOW.fade,
                1,
                dt,
              ) || run;
            run =
              step(v.fsp, fLit || v.fl.x > 0.004 ? 1 : 0, GLOW.sp, 1, dt) ||
              run;
            if (v.fHold > 0) {
              run = true;
            }
          }
          const lHeld = v.lDn || v.lKey;
          run =
            step(
              v.lt,
              lHeld ? 1 : 0,
              (2 * Math.PI) / (lHeld ? LIGHT.rise : LIGHT.fade),
              lHeld ? 1 - LIGHT.bounce : 1,
              dt,
            ) || run;
          if (run) {
            needDraw = true;
          }

          const mv =
            Math.abs(v.px.x) > 0.01 || Math.abs(v.py.x) > 0.01
              ? `${v.px.x.toFixed(2)}px ${v.py.x.toFixed(2)}px`
              : '';
          const sc =
            Math.abs(sx - 1) > 1e-4 || Math.abs(sy - 1) > 1e-4
              ? `${(v.sc.x * sx).toFixed(4)} ${(v.sc.x * sy).toFixed(4)}`
              : v.sc.x === 1
                ? ''
                : v.sc.x.toFixed(4);
          if (mv !== v.mv) {
            v.mv = mv;
            v.el.style.translate = mv;
          }
          if (sc !== v.scCss) {
            v.scCss = sc;
            v.el.style.scale = sc;
          }
          v.sx = sx;
          v.sy = sy;
        }
      }
      if (!needDraw) {
        if (!run) {
          last = 0;
        } else {
          wake();
        }
        return;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      if (scene.alpha > 0.004) {
        const pr = scene.rect;
        const lodBias = scene.has
          ? Math.log2(Math.max(scene.tw / Math.max(pr.w * scene.dpr, 1), 1e-4))
          : 0;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(glassP.p);
        const gu = glassP.u;
        const L = GLASS.light;
        const D = GLASS.dark;
        gl.uniform2f(gu.uVp, scene.vw, scene.vh);
        gl.uniform4f(gu.uPhotoRect, pr.x, pr.y, pr.w, pr.h);
        gl.uniform3fv(gu.uBg, scene.bg);
        gl.uniform1f(gu.uHasPhoto, scene.has);
        gl.uniform1f(gu.uLodBias, lodBias);
        gl.uniform1f(gu.uDpr, scene.dpr);
        gl.uniform2f(gu.uSh, GLASS.shadowY, GLASS.shadowSigma);
        const hdrPeak = hdrExtended ? GLASS.hdrRim : 0;
        const redT = rt.matches ? 1 : 0;

        for (const v of views) {
          if (v.w < 2 || v.h < 2) {
            continue;
          }
          const k = v.btn
            ? gLerp(1, Math.min(1.08, 1 + 12 / v.w), gClamp(v.pr.x))
            : 1;
          const growPx = v.btn ? v.h * 0.08 : 0;
          const hx = ((v.w / 2) * k + growPx * v.gx.x) * v.sx;
          const hy = ((v.h / 2) * k + growPx * v.gy.x) * v.sy;
          const pad = Math.ceil(2.3 * GLASS.shadowSigma + GLASS.shadowY + 3);
          const px = v.cx + v.hudX + v.px.x;
          const py = v.cy + v.hudY + v.py.x;
          const dm = v.dm * v.dm * (3 - 2 * v.dm);
          const frost = GLASS.frost + v.busy * 3;
          const veil = v.busy * 0.2;
          const dim = dm * (v.br * (0.2 + v.busy * 0.16) + 0.08 * v.busy);
          const shA =
            gLerp(GLASS.shadowLight, GLASS.shadowDark, dm) *
            (1 + 0.75 * v.busy);
          const short = Math.max(1, Math.min(hx * 2, hy * 2));
          const dx = ptr.x - px;
          const dy = ptr.y - py;
          const aim =
            ptr.mix > 0 && Math.hypot(dx, dy) > 0.5
              ? Math.atan2(dy, dx)
              : -Math.PI / 2;
          const rad = Math.min(v.r * k, hx - 0.5, hy - 0.5);
          const gAmt = v.fl.x > 0.004 ? v.fl.x * GLOW.amt : 0;
          const gR =
            v.h *
            (gLerp(GLOW.reach, GLOW.sReach, v.fSm) +
              gLerp(GLOW.spread, GLOW.sSpread, v.fSm) * gClamp(v.fsp.x));
          const lAmt = gClamp(v.lt.x) * gLerp(LIGHT.str, LIGHT.strD, dm);
          const lR = gClamp(
            LIGHT.size * Math.max(v.w, v.h),
            LIGHT.min,
            LIGHT.max,
          );

          gl.uniform4f(
            gu.uBox,
            px - hx - pad,
            py - hy - pad + 4,
            (hx + pad) * 2,
            (hy + pad) * 2,
          );
          gl.uniform4f(gu.uPill, px, py, hx, hy);
          gl.uniform4f(gu.uShape, rad, scene.alpha, dm, redT);
          gl.uniform4f(
            gu.uBend,
            Math.min(20, short * GLASS.bezelShare),
            Math.min(GLASS.pullCap, 120 / short),
            GLASS.split,
            frost,
          );
          gl.uniform4f(
            gu.uTone,
            gLerp(L.lift * (1 - veil) + veil, D.lift * (1 - veil), dm),
            gLerp(L.gain, D.gain, dm) * (1 - veil),
            gLerp(L.curve, D.curve, dm) * (1 - veil),
            gLerp(L.sat, D.sat, dm) * (1 - veil),
          );
          gl.uniform4f(
            gu.uLightCfg,
            gLerp(L.shine, D.shine, dm),
            gLerp(L.sheen, D.sheen, dm),
            gLerp(L.hair, D.hair, dm),
            gLerp(L.cap, D.cap, dm),
          );
          gl.uniform4f(gu.uFx, gLerp(L.gamma, D.gamma, dm), shA, hdrPeak, dim);
          gl.uniform4f(gu.uAim, Math.cos(aim), Math.sin(aim), ptr.mix, 0);
          gl.uniform4f(gu.uGlow, v.fx, v.fy, gR, gAmt);
          gl.uniform4f(gu.uPress, v.lx, v.ly, lR, lAmt);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      }
      if (run) {
        wake();
      } else {
        last = 0;
      }
    }

    const onMove = (e) => {
      if (!scene.active) {
        return;
      }
      if (e.pointerType === 'mouse') {
        ptr.x = e.clientX;
        ptr.y = e.clientY;
        ptr.on = true;
        ptr.moved = true;
        wake();
      }
      for (const v of views) {
        if (v.by && v.by.id === e.pointerId) {
          v.by.nx = e.clientX;
          v.by.ny = e.clientY;
          wake();
        }
      }
    };
    const onLeave = () => {
      if (!scene.active) {
        return;
      }
      ptr.on = false;
      ptr.moved = true;
      wake();
    };
    const onDown = (e) => {
      if (!scene.active || e.button !== 0 || !(e.target instanceof Node)) {
        return;
      }
      for (const v of views) {
        if (
          !v.el.contains(e.target) ||
          (typeof e.target.closest === 'function' &&
            e.target.closest(':disabled,[aria-disabled="true"]'))
        ) {
          continue;
        }
        v.lDn = true;
        v.lx = e.clientX - v.cx;
        v.ly = e.clientY - (v.cy + v.hudY);
        if (v.btn) {
          v.dn = true;
          flash(v, e.clientX, e.clientY);
          v.fBy = e.pointerId;
          if (v.pull && !rm.matches) {
            v.by = {
              id: e.pointerId,
              x: e.clientX,
              y: e.clientY,
              nx: e.clientX,
              ny: e.clientY,
            };
          }
        }
      }
      wake();
    };
    const onUp = (e) => {
      for (const v of views) {
        v.lDn = false;
        v.dn = false;
        if (v.fBy === e.pointerId) {
          v.fBy = -1;
        }
        if (v.by && v.by.id === e.pointerId) {
          v.by = null;
        }
      }
      if (scene.active) {
        wake();
      }
    };
    const onKey = (e) => {
      if (!scene.active || (e.key !== ' ' && e.key !== 'Enter')) {
        return;
      }
      const down = e.type === 'keydown';
      if (down && e.repeat) {
        return;
      }
      const f = document.activeElement;
      for (const v of views) {
        const on = down && Boolean(f) && v.el.contains(f);
        if (on && !v.lKey) {
          v.lx = 0;
          v.ly = 0;
        }
        v.lKey = on;
        if (v.btn) {
          if (on && !v.fKey) {
            flash(v);
          }
          v.fKey = on;
        }
      }
      wake();
    };
    const onLost = () => {
      dead = true;
      cancelAnimationFrame(raf);
      raf = 0;
      views.forEach((v) => {
        v.el.style.translate = '';
        v.el.style.scale = '';
      });
      if (onContextLost) {
        onContextLost();
      }
    };
    const onRtChange = () => {
      dirty = true;
      wake();
    };

    window.addEventListener('pointermove', onMove, {
      passive: true,
      capture: true,
    });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown, {
      passive: true,
      capture: true,
    });
    window.addEventListener('pointerup', onUp, {
      passive: true,
      capture: true,
    });
    window.addEventListener('pointercancel', onUp, {
      passive: true,
      capture: true,
    });
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('keyup', onKey, true);
    rt.addEventListener('change', onRtChange);
    canvas.addEventListener('webglcontextlost', onLost);

    return {
      colorSpace,
      get hasPhoto() {
        return scene.has === 1;
      },
      setBg,
      setPhoto,
      resize,
      measure,
      setActive(active) {
        scene.active = Boolean(active);
        if (!scene.active) {
          scene.toneFrozen = false;
          clearNow();
          ptr.on = false;
          ptr.mix = 0;
          views.forEach((v) => {
            v.dn = false;
            v.lDn = false;
            v.by = null;
            v.fBy = -1;
            v.hov = false;
          });
        } else {
          dirty = true;
          wake();
        }
      },
      clearNow,
      setToneFrozen(frozen) {
        const next = Boolean(frozen);
        if (scene.toneFrozen === next) {
          return;
        }
        scene.toneFrozen = next;
        if (!next) {
          dirty = true;
          wake();
        }
      },
      setRect(r) {
        const cur = scene.rect;
        if (
          Math.abs(cur.x - r.x) < 0.05 &&
          Math.abs(cur.y - r.y) < 0.05 &&
          Math.abs(cur.w - r.w) < 0.05 &&
          Math.abs(cur.h - r.h) < 0.05
        ) {
          return;
        }
        scene.rect = r;
        dirty = true;
        wake();
      },
      setHud(alpha, topY, bottomY, navX = 0) {
        const a = gClamp(alpha);
        scene.topY = topY;
        scene.bottomY = bottomY;
        scene.navX = navX;
        for (const v of views) {
          v.hudY =
            v.group === 'top' ? topY : v.group === 'bottom' ? bottomY : 0;
          v.hudX =
            v.group === 'nav' ? (v.el.dataset.dir === '-1' ? -navX : navX) : 0;
        }
        if (a <= 0.004) {
          clearNow();
          return;
        }
        scene.alpha = a;
        dirty = true;
        wake();
      },
      renderNow() {
        if (dead || !scene.active) {
          return;
        }
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        dirty = true;
        draw(window.performance.now());
      },
      mount(el, { button = false, pull = false, group = 'top' } = {}) {
        const v = {
          el,
          btn: button,
          pull,
          group,
          hudX: 0,
          hudY: 0,
          w: 0,
          h: 0,
          cx: 0,
          cy: 0,
          r: 0,
          sx: 1,
          sy: 1,
          mv: '',
          scCss: '',
          tone: 'dark',
          dm: 1,
          busy: 0,
          br: 0,
          hold: 0,
          snap: true,
          pr: { x: 0, v: 0 },
          gx: { x: 0, v: 0 },
          gy: { x: 0, v: 0 },
          sc: { x: 1, v: 0 },
          px: { x: 0, v: 0 },
          py: { x: 0, v: 0 },
          by: null,
          lt: { x: 0, v: 0 },
          lx: 0,
          ly: 0,
          lDn: false,
          lKey: false,
          fl: { x: 0, v: 0 },
          fsp: { x: 0, v: 0 },
          fx: 0,
          fy: 0,
          fLv: 0,
          fHold: 0,
          fSm: 0,
          fBy: -1,
          fKey: false,
          hov: false,
          dn: false,
        };
        if (button) {
          el.addEventListener('pointerenter', (e) => {
            if (e.pointerType === 'mouse') {
              v.hov = true;
              wake();
            }
          });
          el.addEventListener('pointerleave', () => {
            v.hov = false;
            v.dn = false;
            wake();
          });
        }
        views.push(v);
        measure();
        return v;
      },
      destroy() {
        dead = true;
        cancelAnimationFrame(raf);
        raf = 0;
        window.removeEventListener('pointermove', onMove, { capture: true });
        document.documentElement.removeEventListener('pointerleave', onLeave);
        window.removeEventListener('pointerdown', onDown, { capture: true });
        window.removeEventListener('pointerup', onUp, { capture: true });
        window.removeEventListener('pointercancel', onUp, { capture: true });
        window.removeEventListener('keydown', onKey, true);
        window.removeEventListener('keyup', onKey, true);
        rt.removeEventListener('change', onRtChange);
        canvas.removeEventListener('webglcontextlost', onLost);
      },
    };
  }
  /* eslint-enable no-magic-numbers, complexity, max-params */

  class Spotlight {
    #phase = PHASE.CLOSED;
    #rafId = null;
    #renderActive = false;
    #transitionRafId = null;
    #transitionToken = 0;
    #openAnimState = null;
    #openUiFallbackTimer = null;
    #closeCleanupToken = 0;
    #pagingRafId = null;
    #pagingToken = 0;
    #carousel = createEmptyCarouselState();
    #pagingPrefetchCache = new Map();
    #pagingPrefetchInFlight = new Map();
    #uiHideTimer = null;
    #uiHideDeadline = 0;
    #uiHideDelay = UI_HIDE_DELAY;
    #wheelGesture = createEmptyWheelGesture();
    #wheelMode = null;
    #lastCursorPos = null;
    #lastMouseWheelNav = 0;
    #lastWheelAbsY = 0;
    #trackpadSwipeToClose = false;
    #swipeCloseStartX = 0;
    #swipeCloseStartY = 0;
    #dragPointerId = null;
    #dragLast = { x: 0, y: 0, time: 0 };
    #dragStart = null;
    #dragVelocity = { y: 0 };
    #touchState = null;
    #lastTap = null;
    #singleTapTimer = null;
    #activeTouchCount = 0;
    #isPinching = false;
    #gestureLastScale = 1;
    #caughtErrors = [];
    #abortController = null;
    #lastTouchTime = 0;
    #wheelSource = null;
    #hasTrackpad = false;
    #pendingCalibrationListener = null;
    #lastFocusedBeforeCalibration = null;
    #calibrationKeydownHandler = null;
    #calibrationFocusable = null;
    #pointerOverUi = false;
    #pointerOverUiCount = 0;
    #lastSwipeCloseTime = 0;
    #lastRenderTime = 0;
    #resizeObserver = null;
    #canvasRectCache = null;
    #lastFocused = null;
    #activeThumbnail = null;
    #openThumbnailSnapshot = null;
    #inertiaBlockActive = false;
    #inertiaCleanup = null;
    #scannedImages = new WeakSet();
    #attachedListeners = new WeakMap();
    #trackedElements = new Set();
    #managedListeners = [];
    #observer = null;
    #fadeableNodesCache = null;
    #pendingTimers = new Set();
    #weakRefCleanupTimer = null;
    #currentSwipeRadius = 0;
    #currentSwipeBgOpacity = 1;
    #swipeReturnAnim = null;
    #swipeFadeRafId = null;
    #swipeFadeToken = 0;
    #swipeTargetRadius = SWIPE_THUMBNAIL_RADIUS_FALLBACK;
    #lastZoomPct = -1;
    #lastCursor = '';
    #lastSwipeUiOpacity = '';
    #lastSwipeBgOpacity = '';
    #lastSwipeRadius = '';
    #lastDividerClips = ['', '', ''];
    #resizeRafId = null;
    #glass = null;
    #glassTried = false;
    #glassActive = false;
    #glassEls = [];
    #hudRafId = null;
    #hudAlpha = 0;
    #swipeUiFactor = 1;
    #hudTarget = 0;
    #themeMedia = null;
    #themeChangeHandler = null;
    #bodyBgActive = false;
    #usePageBg = false;
    #savedBodyBgInline = '';
    #savedBodyTransitionInline = '';
    #savedBodyBgComputed = '';

    constructor() {
      this.collections = [];
      this.overlay = null;
      this.state = {
        open: false,
        collectionIndex: 0,
        itemIndex: 0,
        scale: MIN_SCALE,
        baseScale: MIN_SCALE,
        fittedWidth: 1,
        fittedHeight: 1,
        translateX: 0,
        translateY: 0,
        fullscreen: false,
      };
      this.renderState = {
        scale: MIN_SCALE,
        translateX: 0,
        translateY: 0,
      };
      this.pointers = new Map();
      this.debug = Boolean(__spotlight_debug__);

      if (typeof AbortController === 'function') {
        this.#abortController = new AbortController();
      }

      this.#hasTrackpad = Boolean(
        document.body && document.body.classList.contains('using-trackpad'),
      );

      try {
        const storedNatural = window.localStorage.getItem(LS_KEY_NATURAL);
        this.invertedScroll = storedNatural === 'true';
        this.needsCalibration = storedNatural === null;
      } catch (err) {
        this._reportError('localStorage.getItem', err);
        this.invertedScroll = false;
        this.needsCalibration = true;
      }
      this.calibrationActive = false;
      this.calibrationSource = null;

      this.#checkCSP();
      this.#init();
      this.#scheduleWeakRefCleanup();
    }

    #addTimer(callback, delay) {
      const id = setTimeout(() => {
        this.#pendingTimers.delete(id);
        if (this.overlay) {
          callback();
        }
      }, delay);
      this.#pendingTimers.add(id);
      return id;
    }

    #clearTimer(id) {
      if (id !== null && id !== undefined) {
        clearTimeout(id);
        this.#pendingTimers.delete(id);
      }
      return null;
    }

    #setPhase(nextPhase) {
      this.#phase = nextPhase;
      this.state.open =
        nextPhase !== PHASE.CLOSED && nextPhase !== PHASE.CLOSING;
    }

    #stopRenderLoop() {
      if (this.#rafId !== null) {
        cancelAnimationFrame(this.#rafId);
        this.#rafId = null;
      }
      this.#renderActive = false;
    }

    #cancelSwipeFade() {
      this.#swipeFadeToken += 1;
      if (this.#swipeFadeRafId !== null) {
        cancelAnimationFrame(this.#swipeFadeRafId);
        this.#swipeFadeRafId = null;
      }
    }

    #cancelActiveMotion() {
      this.#stopRenderLoop();
      this.#swipeReturnAnim = null;
      this.#cancelSwipeFade();

      this.#transitionToken += 1;
      if (this.#transitionRafId !== null) {
        cancelAnimationFrame(this.#transitionRafId);
        this.#transitionRafId = null;
      }
      this.#openAnimState = null;
      this.#openUiFallbackTimer = this.#clearTimer(this.#openUiFallbackTimer);

      this.#pagingToken += 1;
      if (this.#pagingRafId !== null) {
        cancelAnimationFrame(this.#pagingRafId);
        this.#pagingRafId = null;
      }
      if (this.#resizeRafId !== null) {
        cancelAnimationFrame(this.#resizeRafId);
        this.#resizeRafId = null;
      }
      if (this.#hudRafId !== null) {
        cancelAnimationFrame(this.#hudRafId);
        this.#hudRafId = null;
      }
      this.#cancelCarouselHide();
    }

    #resetTapState() {
      this.#lastTap = null;
      this.#singleTapTimer = this.#clearTimer(this.#singleTapTimer);
    }

    #resetInteractionPointers() {
      this.pointers.clear();
      this.#isPinching = false;
      this.#dragPointerId = null;
      this.#touchState = null;
      this.#resetTapState();
      this.#dragStart = null;
      this.#dragVelocity = { y: 0 };
      this.#trackpadSwipeToClose = false;
      this.#swipeCloseStartX = 0;
      this.#swipeCloseStartY = 0;
    }

    #getConfig() {
      return getConfig();
    }

    _reportError(op, err) {
      try {
        if (this.#caughtErrors.length >= MAX_CAUGHT_ERRORS) {
          this.#caughtErrors.shift();
        }
        this.#caughtErrors.push({ op, err, time: Date.now() });
      } catch (e) {
        if (this.debug && globalThis.console && globalThis.console.error) {
          globalThis.console.error('[Spotlight] Failed to capture error:', e);
        }
      }
      if (
        this.debug &&
        typeof globalThis !== 'undefined' &&
        globalThis.console &&
        globalThis.console.warn
      ) {
        globalThis.console.warn(`[Spotlight] ${op}:`, err);
      }
      this.#notifyErrorHook(op, err);
    }

    #notifyErrorHook(op, err) {
      try {
        const config = this.#getConfig();
        if (typeof config.onError === 'function') {
          config.onError({ op, err, time: Date.now() });
        }
      } catch {
        // Never throw from internal error reporter.
      }
    }

    _getCapturedErrors() {
      return Array.from(this.#caughtErrors || []);
    }

    _clearCapturedErrors() {
      this.#caughtErrors = [];
    }

    #getListenerOptions(options = {}) {
      if (this.#abortController) {
        return { ...options, signal: this.#abortController.signal };
      }
      return { ...options };
    }

    #addManagedListener(target, type, handler, options = {}) {
      if (!target || typeof target.addEventListener !== 'function') {
        return;
      }
      target.addEventListener(type, handler, this.#getListenerOptions(options));
      if (!this.#abortController) {
        this.#managedListeners.push({ target, type, handler, options });
      }
    }

    #cleanupManagedListeners() {
      if (!this.#managedListeners.length) {
        return;
      }
      const listeners = this.#managedListeners;
      this.#managedListeners = [];
      listeners.forEach(({ target, type, handler, options }) => {
        if (target && typeof target.removeEventListener === 'function') {
          target.removeEventListener(type, handler, options);
        }
      });
    }

    #checkCSP() {
      try {
        const cspMeta = document.querySelector(
          'meta[http-equiv="Content-Security-Policy"]',
        );
        if (cspMeta && this.debug) {
          this._reportError(
            'csp',
            new Error(
              'Content-Security-Policy detected. Inline style injection can be restricted by host policy.',
            ),
          );
        }
      } catch (err) {
        this._reportError('csp.check', err);
      }
    }

    #sanitizeText(text) {
      if (typeof text !== 'string') {
        return '';
      }
      return text.replace(/[\x00-\x1f\x7f]+/g, '').trim();
    }

    #sanitizeCollectionIndex(value) {
      const idx = Number.parseInt(String(value), 10);
      return Number.isInteger(idx) && idx >= 0 ? idx : null;
    }

    #isEditableTarget(target) {
      if (!target || target.nodeType !== Node.ELEMENT_NODE) {
        return false;
      }
      const el = target;
      if (el.isContentEditable) {
        return true;
      }
      const tag = (el.tagName || '').toLowerCase();
      return tag === 'input' || tag === 'textarea' || tag === 'select';
    }

    #getSafeImageUrl(rawUrl) {
      if (typeof rawUrl !== 'string') {
        return null;
      }
      const candidate = rawUrl.trim();
      if (!candidate) {
        return null;
      }
      const isAbsolute = candidate.includes('://');
      const isData = candidate.toLowerCase().startsWith('data:');
      if (!isAbsolute && !isData && !/^[a-z][a-z0-9+.-]*:/i.test(candidate)) {
        return candidate;
      }
      try {
        const url = new window.URL(candidate, window.location.href);
        return this.#validateUrlProtocol(url);
      } catch (err) {
        this._reportError('getSafeImageUrl.parse', err);
        return null;
      }
    }

    #validateUrlProtocol(url) {
      const protocol = (url.protocol || '').toLowerCase();
      if (BLOCKED_URL_PROTOCOLS.includes(protocol)) {
        return null;
      }
      const config = this.#getConfig();
      if (protocol === 'file:' || protocol === 'blob:') {
        return config.allowLocalFiles ? url.href : null;
      }
      if (protocol === 'data:') {
        return this.#isAllowedDataImageUrl(url.href, config) ? url.href : null;
      }
      return SAFE_IMAGE_PROTOCOLS.includes(protocol) ? url.href : null;
    }

    #isAllowedDataImageUrl(dataUrl, config) {
      if (typeof dataUrl !== 'string') {
        return false;
      }
      const maxLen = Number(config.maxDataUrlLength);
      if (Number.isFinite(maxLen) && maxLen > 0 && dataUrl.length > maxLen) {
        this._reportError(
          'dataUrl.length',
          new Error(
            `Blocked data URL longer than maxDataUrlLength (${maxLen})`,
          ),
        );
        return false;
      }

      const match = /^data:([^;,]+)(?:;[^,]*)?,/i.exec(dataUrl);
      const mime = (match && match[1] ? match[1] : '').toLowerCase();
      if (!mime.startsWith('image/')) {
        return false;
      }

      const allowList = Array.isArray(config.allowedDataImageMimeTypes)
        ? config.allowedDataImageMimeTypes.map((m) => String(m).toLowerCase())
        : [];
      if (allowList.length > 0 && !allowList.includes(mime)) {
        this._reportError(
          'dataUrl.mime',
          new Error(`Blocked unsupported data URL MIME type: ${mime}`),
        );
        return false;
      }
      return true;
    }

    #isImageInContainer(img, container) {
      const selector = getAutoRootSelector();
      let node = img.parentElement;
      while (node && node !== container) {
        if (matchesSelectorSafe(node, selector)) {
          return false;
        }
        node = node.parentElement;
      }
      return node === container;
    }

    #init() {
      this.#detectInputMethod();
      this.#injectStyles();
      this.#scanCollections();
      this.#createOverlay();

      this.liveRegion = create('div', {
        'aria-live': 'polite',
        style: {
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: '0',
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0,0,0,0)',
          whiteSpace: 'nowrap',
          border: '0',
        },
      });
      this.nodes.shell.appendChild(this.liveRegion);

      this.#bindGlobalListeners();
    }

    #detectInputMethod() {
      this.#addManagedListener(
        window,
        'touchstart',
        () => {
          this.#lastTouchTime = window.performance.now();
          this.#setInputMode('touch');
        },
        { passive: true },
      );
    }

    #determineWheelSource(event) {
      if (!event) {
        return this.#wheelSource || 'mouse';
      }
      const now = window.performance.now();
      if (now - this.#lastTouchTime < INPUT_DETECTION_DELAY) {
        return this.#wheelSource || 'mouse';
      }
      if (
        this.#trackpadSwipeToClose ||
        this.#phase === PHASE.SWIPE_CLOSE ||
        this.#wheelMode === 'swipe' ||
        this.#wheelGesture.state !== WHEEL_STATE.IDLE
      ) {
        return 'trackpad';
      }

      const isTrackpad = this.#isTrackpadWheel(event);
      const source = isTrackpad ? 'trackpad' : 'mouse';
      if (isTrackpad) {
        this.#hasTrackpad = true;
      }
      if (source !== this.#wheelSource) {
        this.#setInputMode(source);
      }
      this.#wheelSource = source;
      return source;
    }

    #setInputMode(mode) {
      const body = document.body;
      if (!body) {
        return;
      }
      body.classList.remove('using-touch', 'using-mouse', 'using-trackpad');
      if (mode === 'touch') {
        body.classList.add('using-touch');
      } else if (mode === 'trackpad') {
        body.classList.add('using-trackpad');
        this.#hasTrackpad = true;
      } else {
        body.classList.add('using-mouse');
      }
    }

    #isPlatformMac() {
      const platform =
        navigator.userAgentData?.platform || navigator.platform || '';
      return /Mac|macOS/i.test(platform);
    }

    #isTrackpadWheel(event) {
      if (!event) {
        return false;
      }
      const {
        deltaX: eDeltaX,
        deltaY: eDeltaY,
        deltaMode: eDeltaMode,
        wheelDelta,
        wheelDeltaX,
      } = event;

      if (eDeltaX === 0 && eDeltaY === 0) {
        return false;
      }
      if (typeof eDeltaMode === 'number' && eDeltaMode !== DOM_DELTA_PIXEL) {
        return false;
      }
      // macOS Safari emits horizontal two-finger trackpad swipes as DOM_DELTA_PIXEL with deltaY === 0.
      if (eDeltaY === 0) {
        const absWdx = Math.abs(wheelDeltaX || wheelDelta || 0);
        if (
          !this.#isPlatformMac() &&
          this.#isDiscreteMouseHorizontal(eDeltaX, absWdx)
        ) {
          return false;
        }
        return Math.abs(eDeltaX) > 0;
      }
      return this.#isVerticalTrackpadWheel(eDeltaX, eDeltaY, wheelDelta);
    }

    #isDiscreteMouseHorizontal(deltaX, absWdx) {
      return (
        Math.abs(deltaX) === MOUSE_WHEEL_DELTA_FIXED ||
        (absWdx > 0 && absWdx % MOUSE_WHEEL_WHEELDELTA_FIXED === 0)
      );
    }

    #isNonMacMouseWheel(deltaX, deltaY, absWheelDelta, prevAbsY) {
      if (deltaX !== 0) {
        return false;
      }
      const absY = Math.abs(deltaY);
      const isScaledMouse =
        absY >= MOUSE_WHEEL_MIN_SCALED_DELTA &&
        !Number.isInteger(deltaY) &&
        absWheelDelta >= MOUSE_WHEEL_MIN_SCALED_DELTA;
      const isRepeatedMouse =
        absY >= MOUSE_WHEEL_REPEAT_MIN_DELTA &&
        absWheelDelta >= MOUSE_WHEEL_REPEAT_MIN_DELTA &&
        Math.abs(absY - prevAbsY) < MOUSE_WHEEL_REPEAT_EPSILON;
      return isScaledMouse || isRepeatedMouse;
    }

    #isVerticalTrackpadWheel(deltaX, deltaY, wheelDelta) {
      const absY = Math.abs(deltaY);
      const absWheelDelta = Math.abs(wheelDelta || 0);
      const prevAbsY = this.#lastWheelAbsY;
      this.#lastWheelAbsY = deltaX === 0 ? absY : 0;

      if (
        absY === MOUSE_WHEEL_DELTA_FIXED ||
        (deltaX === 0 &&
          absWheelDelta > 0 &&
          absWheelDelta % MOUSE_WHEEL_WHEELDELTA_FIXED === 0)
      ) {
        return false;
      }
      if (this.#isPlatformMac()) {
        return Number.isInteger(deltaY) && absY > 0;
      }
      if (this.#isNonMacMouseWheel(deltaX, deltaY, absWheelDelta, prevAbsY)) {
        return false;
      }
      return absY < MOUSE_WHEEL_DELTA_FIXED;
    }

    #checkCalibration() {
      if (!this.needsCalibration || this.calibrationActive) {
        return;
      }
      if (
        this.#hasTrackpad ||
        (document.body && document.body.classList.contains('using-trackpad'))
      ) {
        this.#showCalibration('trackpad');
        return;
      }

      const waitForTrackpad = (e) => {
        if (this.#determineWheelSource(e) !== 'trackpad') {
          return;
        }
        window.removeEventListener('wheel', waitForTrackpad);
        this.#pendingCalibrationListener = null;
        this.#showCalibration('trackpad');
      };

      this.#addManagedListener(window, 'wheel', waitForTrackpad, {
        passive: true,
      });
      this.#pendingCalibrationListener = waitForTrackpad;
    }

    #showCalibration(source = 'trackpad') {
      if (source !== 'trackpad' || this.calibrationActive) {
        return;
      }
      if (this.#pendingCalibrationListener) {
        window.removeEventListener('wheel', this.#pendingCalibrationListener);
        this.#pendingCalibrationListener = null;
      }

      this.calibrationSource = source;
      this.calibrationActive = true;
      this.calibrationAccum = 0;
      this.calibrationStep = 0;
      this.calibrationStartTime = window.performance.now();

      const cal = create('div', {
        class: 'spot-calibration',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'spot-calibration-title',
        'aria-describedby': 'spot-calibration-text',
        tabindex: '-1',
      });
      const content = create('div', { class: 'spot-calibration-content' });
      const title = create('h3', { id: 'spot-calibration-title' }, [
        'Trackpad Setup',
      ]);
      const text = create('p', { id: 'spot-calibration-text' }, [
        'Swipe two fingers down to set scroll direction',
      ]);
      const animContainer = create('div', { class: 'trackpad-container' }, [
        create('div', { class: 'trackpad' }, [
          create('div', {
            class: 'finger swipe-down',
            style: { marginLeft: '-22px' },
          }),
          create('div', {
            class: 'finger swipe-down',
            style: { marginLeft: '22px' },
          }),
        ]),
      ]);
      const progressBar = create('div', { class: 'spot-progress-bar' });
      const progressValue = create('div', {
        class: 'spot-progress-value',
        'aria-hidden': 'true',
      });
      progressBar.appendChild(progressValue);

      const skipBtn = create(
        'button',
        {
          id: 'spot-calibration-skip',
          'aria-label': 'Skip calibration',
          type: 'button',
        },
        ['Skip'],
      );
      skipBtn.addEventListener('click', () => this.#skipCalibration());

      content.appendChild(title);
      content.appendChild(text);
      content.appendChild(animContainer);
      content.appendChild(progressBar);
      content.appendChild(skipBtn);
      cal.appendChild(content);

      this.nodes.shell.appendChild(cal);
      this.nodes.calibration = cal;
      this.nodes.calibrationProgress = progressValue;
      this.nodes.calibrationText = text;

      this.#lastFocusedBeforeCalibration = document.activeElement;

      requestAnimationFrame(() => {
        if (!this.nodes || !this.nodes.calibration) {
          return;
        }
        cal.classList.add('visible');
        cal.focus();
        this.#calibrationKeydownHandler = (ev) =>
          this.#handleCalibrationKeydown(ev);
        this.#addManagedListener(
          cal,
          'keydown',
          this.#calibrationKeydownHandler,
        );
        this.#calibrationFocusable = Array.from(
          cal.querySelectorAll(FOCUSABLE_SELECTOR),
        ).filter((el) => !el.hasAttribute('disabled'));
        if (this.#calibrationFocusable.length) {
          this.#calibrationFocusable[0].focus();
        }
      });
    }

    #handleCalibrationWheel(e) {
      if (this.calibrationSource !== 'trackpad' || !this.#isTrackpadWheel(e)) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();

      if (this.#isCalibrationStartupDelayActive()) {
        return;
      }
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        return;
      }

      this.calibrationAccum = (this.calibrationAccum || 0) + e.deltaY;
      const progress = Math.min(
        Math.abs(this.calibrationAccum) / CALIBRATION_TARGET,
        1,
      );
      this.#setCalibrationProgress(progress);
    }

    #isCalibrationStartupDelayActive() {
      return Boolean(
        this.calibrationStartTime &&
        window.performance.now() - this.calibrationStartTime <
          INPUT_DETECTION_DELAY,
      );
    }

    #announce(text, delay = ANNOUNCE_CLEAR_DELAY) {
      if (!this.liveRegion) {
        return;
      }
      this.liveRegion.textContent = text;
      this.#addTimer(() => {
        if (this.liveRegion) {
          this.liveRegion.textContent = '';
        }
      }, delay);
    }

    #setCalibrationProgress(progress) {
      if (this.nodes.calibrationProgress) {
        this.nodes.calibrationProgress.style.width = `${progress * PERCENTAGE}%`;
      }
      if (progress < 1) {
        return;
      }
      if (this.calibrationStep === 0) {
        this.calibrationStep = 1;
        this.calibrationAccum = 0;
        this.calibrationStartTime = window.performance.now();
        if (this.nodes.calibrationProgress) {
          this.nodes.calibrationProgress.style.width = '0%';
        }
        if (this.nodes.calibrationText) {
          this.nodes.calibrationText.textContent = 'One more time...';
        }
        this.#announce('Trackpad calibration: step 1 complete. One more time.');
        return;
      }

      const isNatural = this.calibrationAccum < 0;
      this.invertedScroll = isNatural;
      try {
        window.localStorage.setItem(LS_KEY_NATURAL, String(isNatural));
      } catch (err) {
        this._reportError('localStorage.setItem', err);
      }
      this.needsCalibration = false;
      this.calibrationCooldown =
        window.performance.now() + CALIBRATION_COOLDOWN;
      this.#announce(
        'Trackpad calibration complete.',
        ANNOUNCE_CLEAR_DELAY + COMPLETION_ANNOUNCE_OFFSET,
      );
      this.#closeCalibration();
    }

    #cleanupCalibrationHandlers() {
      if (this.#calibrationKeydownHandler) {
        try {
          const target =
            this.nodes &&
            this.nodes.calibration &&
            typeof this.nodes.calibration.removeEventListener === 'function'
              ? this.nodes.calibration
              : document;
          target.removeEventListener(
            'keydown',
            this.#calibrationKeydownHandler,
          );
        } catch (err) {
          this._reportError('cleanupCalibrationHandlers', err);
        }
        this.#calibrationKeydownHandler = null;
      }
      this.#calibrationFocusable = null;
    }

    #removeCalibrationNodes() {
      if (this.nodes && this.nodes.calibration) {
        this.nodes.calibration.remove();
        this.nodes.calibration = null;
        this.nodes.calibrationProgress = null;
        this.nodes.calibrationText = null;
      }
    }

    #handleCalibrationKeydown(ev) {
      if (!this.calibrationActive) {
        return;
      }
      if (ev.key === 'Escape' || ev.key === 'Esc') {
        ev.preventDefault();
        ev.stopPropagation();
        this.#skipCalibration();
        return;
      }
      if (ev.key !== 'Tab') {
        return;
      }
      trapFocus(ev, this.#calibrationFocusable, true);
    }

    #closeCalibration() {
      if (!this.calibrationActive || !this.nodes || !this.nodes.calibration) {
        return;
      }
      this.nodes.calibration.classList.remove('visible');
      this.#cleanupCalibrationHandlers();
      this.calibrationActive = false;
      this.calibrationSource = null;
      if (this.#pendingCalibrationListener) {
        window.removeEventListener('wheel', this.#pendingCalibrationListener);
        this.#pendingCalibrationListener = null;
      }
      this.#addTimer(() => {
        this.#removeCalibrationNodes();
        if (
          this.#lastFocusedBeforeCalibration &&
          typeof this.#lastFocusedBeforeCalibration.focus === 'function'
        ) {
          this.#lastFocusedBeforeCalibration.focus();
        }
      }, CALIBRATION_CLOSE_DELAY);
    }

    #skipCalibration() {
      this.needsCalibration = false;
      this.calibrationAccum = 0;
      this.calibrationStep = 0;
      this.calibrationStartTime = 0;
      this.calibrationCooldown =
        window.performance.now() + CALIBRATION_COOLDOWN;
      this.#closeCalibration();
    }

    #initObserver() {
      if (this.#observer || typeof IntersectionObserver !== 'function') {
        return;
      }
      this.#observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              this.scanContainer(entry.target);
              this.#observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '500px' },
      );
    }

    #registerCollection(container) {
      const idx = this.collections.length;
      this.collections.push({
        id: `spot-${this.#randId()}`,
        container,
        items: [],
        scanned: false,
      });
      container.dataset.spotlightCollectionIndex = String(idx);
      return idx;
    }

    #scanCollections() {
      this.collections = [];
      this.#scannedImages = new WeakSet();
      this.#trackedElements = new Set();

      const containers = $$(getAutoRootSelector());
      this.#initObserver();

      containers.forEach((container) => {
        this.#registerCollection(container);
        if (this.#themeMedia && this.#themeChangeHandler) {
          this.#themeMedia.removeEventListener(
            'change',
            this.#themeChangeHandler,
          );
          this.#themeMedia = null;
          this.#themeChangeHandler = null;
        }
        if (this.#glass) {
          this.#glass.destroy();
          this.#glass = null;
        }
        this.#glassTried = false;
        this.#glassActive = false;
        this.#glassEls = [];
        if (this.#observer) {
          this.#observer.observe(container);
        } else {
          this.scanContainer(container);
        }
      });
    }

    scanContainer(container) {
      if (!container || !container.dataset) {
        return;
      }
      let idxStr = container.dataset.spotlightCollectionIndex;
      if (idxStr === undefined) {
        idxStr = String(this.#registerCollection(container));
      }
      const idx = parseInt(idxStr, 10);
      const collection = this.collections[idx];
      if (!collection || collection.scanned) {
        return;
      }

      $$('img', container).forEach((img) => {
        if (!this.#isImageInContainer(img, container)) {
          return;
        }
        const src =
          img.dataset.src || img.getAttribute('src') || img.currentSrc || null;
        if (!src) {
          return;
        }
        const figure = img.closest('figure');
        const captionEl = figure ? figure.querySelector('figcaption') : null;
        const captionText = captionEl
          ? this.#sanitizeText(captionEl.textContent || '')
          : this.#sanitizeText(
              img.getAttribute('data-caption') || img.getAttribute('alt') || '',
            );

        const itemIdx = collection.items.length;
        collection.items.push({ src, el: img, caption: captionText });

        img.dataset.spotlightCollection = String(idx);
        img.dataset.spotlightIndex = String(itemIdx);
        img.style.cursor = 'zoom-in';

        this.#scannedImages.add(img);
        this.#trackElement(img);
      });

      collection.scanned = true;
    }

    #randId() {
      return Math.random()
        .toString(ID_BASE)
        .slice(ID_SLICE_START, ID_SLICE_END);
    }

    #createPagerNodes() {
      const pagerLayer = create('div', {
        id: 'spot-pager-layer',
        'aria-hidden': 'true',
      });
      const pagerTrack = create('div', { id: 'spot-pager-track' });
      const makeSlot = (modClass) => {
        const frame = create('div', {
          class: `spot-pager-frame ${modClass}`,
        });
        const img = create('img', {
          class: 'spot-pager-img',
          draggable: 'false',
          decoding: 'async',
          alt: '',
        });
        frame.appendChild(img);
        pagerTrack.appendChild(frame);
        return { frame, img, index: -1 };
      };
      const prev = makeSlot('spot-pager-frame-prev');
      const current = makeSlot('spot-pager-frame-current');
      const next = makeSlot('spot-pager-frame-next');
      pagerLayer.appendChild(pagerTrack);
      return { pagerLayer, pagerTrack, slots: [prev, current, next] };
    }

    #createUiNodes() {
      const ui = create('div', {
        id: 'spot-ui',
        class: `spot-ui ${CLASS_UI_HIDDEN}`,
      });
      const topbar = create('div', { id: 'spot-topbar', class: 'spot-topbar' });
      const counterPill = create('div', {
        id: 'spot-counter-pill',
        class: 'spot-counter-pill',
        'data-glass': '',
        'data-tone': 'dark',
      });
      const counter = create('span', {
        id: 'spot-counter',
        class: 'spot-counter',
        'aria-live': 'polite',
      });
      counterPill.appendChild(counter);

      const controls = create('div', { class: 'spot-controls' });
      const zoomGroup = create('div', {
        id: 'spot-zoom-group',
        class: 'spot-zoom-group',
        role: 'group',
        'aria-label': 'Zoom controls',
        'data-glass': '',
        'data-tone': 'dark',
      });

      const zoomOut = create('button', {
        id: 'spot-zoom-out',
        class: 'spot-btn',
        type: 'button',
        'aria-label': 'Zoom out',
        title: 'Zoom out (-)',
      });
      zoomOut.appendChild(createIcon(PATHS_ZOOM_OUT, 'icon-tabler-zoom-out'));

      const zoomDisplay = create(
        'button',
        {
          id: 'spot-zoom-display',
          class: 'spot-btn spot-zoom-val',
          type: 'button',
          'aria-label': 'Reset zoom',
          title: 'Reset zoom (0)',
        },
        ['100%'],
      );

      const zoomIn = create('button', {
        id: 'spot-zoom-in',
        class: 'spot-btn',
        type: 'button',
        'aria-label': 'Zoom in',
        title: 'Zoom in (+)',
      });
      zoomIn.appendChild(createIcon(PATHS_ZOOM_IN, 'icon-tabler-zoom-in'));

      zoomGroup.appendChild(zoomOut);
      zoomGroup.appendChild(zoomDisplay);
      zoomGroup.appendChild(zoomIn);

      const fullscreen = create('button', {
        id: 'spot-fullscreen',
        class: 'spot-btn spot-circle-btn',
        type: 'button',
        'aria-label': 'Toggle fullscreen',
        title: 'Fullscreen (F)',
        'data-glass': '',
        'data-tone': 'dark',
      });
      const maximizeIcon = createIcon(
        PATHS_MAXIMIZE,
        'icon-tabler-arrows-maximize',
      );
      const minimizeIcon = createIcon(
        PATHS_MINIMIZE,
        'icon-tabler-arrows-minimize',
      );
      maximizeIcon.style.display = 'block';
      minimizeIcon.style.display = 'none';
      fullscreen.appendChild(maximizeIcon);
      fullscreen.appendChild(minimizeIcon);

      const close = create('button', {
        id: 'spot-close',
        class: 'spot-btn spot-circle-btn',
        type: 'button',
        'aria-label': 'Close',
        title: 'Close (Esc)',
        'data-glass': '',
        'data-tone': 'dark',
      });
      close.appendChild(createIcon(PATHS_CLOSE, 'icon-tabler-x'));

      controls.appendChild(zoomGroup);
      controls.appendChild(fullscreen);
      controls.appendChild(close);
      topbar.appendChild(counterPill);
      topbar.appendChild(controls);

      const bottombar = create('div', {
        id: 'spot-bottombar',
        class: 'spot-bottombar',
      });
      const caption = create('div', {
        id: 'spot-caption',
        class: 'spot-caption spot-caption-pill',
        'data-glass': '',
        'data-tone': 'dark',
      });
      bottombar.appendChild(caption);
      ui.appendChild(topbar);
      ui.appendChild(bottombar);

      return {
        ui,
        topbar,
        bottombar,
        counterPill,
        counter,
        zoomGroup,
        zoomOut,
        zoomDisplay,
        zoomIn,
        fullscreenBtn: fullscreen,
        closeBtn: close,
        caption,
      };
    }

    #createOverlay() {
      const overlay = create('div', {
        id: 'spot-overlay',
        class: `${CLASS_GLASS_FALLBACK} ${CLASS_NAV_HIDDEN}`,
        'aria-hidden': 'true',
        tabindex: '-1',
      });
      const bg = create('div', { id: 'spot-bg' });
      const shell = create('div', {
        id: 'spot-shell',
        role: 'dialog',
        'aria-modal': 'true',
        tabindex: '-1',
      });
      const stage = create('div', { id: 'spot-stage', class: 'spot-stage' });
      const glassCanvas = create('canvas', {
        id: 'spot-glass-canvas',
        'aria-hidden': 'true',
      });

      const prevBtn = create('button', {
        id: 'spot-prev',
        class: 'spot-nav spot-nav-prev',
        type: 'button',
        'aria-label': 'Previous image',
        title: 'Previous (Left)',
        'data-dir': '-1',
        'data-glass': '',
        'data-tone': 'dark',
      });
      prevBtn.appendChild(
        createIcon(PATHS_PREV, 'icon-tabler-chevron-compact-left'),
      );

      const canvas = create('div', { id: 'spot-canvas', class: 'spot-canvas' });
      const transform = create('div', {
        id: 'spot-transform',
        class: 'spot-transform',
      });
      const img = create('img', {
        id: 'spot-img',
        draggable: 'false',
        decoding: 'async',
      });
      const pager = this.#createPagerNodes();

      transform.appendChild(img);
      canvas.appendChild(transform);
      canvas.appendChild(pager.pagerLayer);

      const nextBtn = create('button', {
        id: 'spot-next',
        class: 'spot-nav spot-nav-next',
        type: 'button',
        'aria-label': 'Next image',
        title: 'Next (Right)',
        'data-dir': '1',
        'data-glass': '',
        'data-tone': 'dark',
      });
      nextBtn.appendChild(
        createIcon(PATHS_NEXT, 'icon-tabler-chevron-compact-right'),
      );

      stage.appendChild(canvas);

      const uiNodes = this.#createUiNodes();
      shell.appendChild(stage);
      shell.appendChild(glassCanvas);
      shell.appendChild(prevBtn);
      shell.appendChild(nextBtn);
      shell.appendChild(uiNodes.ui);
      overlay.appendChild(bg);
      overlay.appendChild(shell);
      document.body.appendChild(overlay);
      this.overlay = overlay;

      this.nodes = {
        overlay,
        bg,
        shell,
        glassCanvas,
        prevBtn,
        nextBtn,
        canvas,
        transform,
        imgNode: img,
        pagerLayer: pager.pagerLayer,
        pagerTrack: pager.pagerTrack,
        ...uiNodes,
      };
      this.#glassEls = [
        uiNodes.counterPill,
        uiNodes.zoomGroup,
        uiNodes.fullscreenBtn,
        uiNodes.closeBtn,
        prevBtn,
        nextBtn,
        uiNodes.caption,
      ];
      this.#carousel.slots = pager.slots;
      this.#fadeableNodesCache = [bg, uiNodes.ui, prevBtn, nextBtn];

      this.#syncFallbackGlassTone();
      this.#bindThemeListener();
      this.#bindUiListeners(overlay, uiNodes.topbar);
      this.#updateFullscreenButton();
    }

    #getPreferredBgCss() {
      const isLight = Boolean(
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: light)').matches,
      );
      try {
        const val = window
          .getComputedStyle(document.documentElement)
          .getPropertyValue('--spot-bg')
          .trim();
        if (val) {
          return val;
        }
      } catch {
        // Use theme default below.
      }
      return isLight ? '#eef0f3' : '#0d0f14';
    }

    #syncFallbackGlassTone() {
      const isLight = Boolean(
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: light)').matches,
      );
      const tone = isLight ? 'light' : 'dark';
      this.#glassEls.forEach((el) => {
        if (el && el.dataset) {
          el.dataset.tone = tone;
        }
      });
    }

    #readHostBodyBg() {
      const readBg = (el) => {
        if (!el || typeof window.getComputedStyle !== 'function') {
          return '';
        }
        const val = window.getComputedStyle(el).backgroundColor || '';
        return val && val !== 'transparent' && val !== 'rgba(0, 0, 0, 0)'
          ? val
          : '';
      };
      return readBg(document.body) || readBg(document.documentElement);
    }

    #buildBodyBgTransition(duration) {
      if (duration <= 0 || prefersReducedMotion()) {
        return this.#savedBodyTransitionInline;
      }
      const bgTrans = `background-color ${duration}ms cubic-bezier(${BEZIER_X1}, ${BEZIER_Y1}, ${BEZIER_X2}, ${BEZIER_Y2})`;
      return this.#savedBodyTransitionInline
        ? `${this.#savedBodyTransitionInline}, ${bgTrans}`
        : bgTrans;
    }

    #canUseBodyPageBg(body) {
      if (!body || typeof window.getComputedStyle !== 'function') {
        return false;
      }
      const bgImg = window.getComputedStyle(body).backgroundImage || 'none';
      return bgImg === 'none' || bgImg === '';
    }

    #setPageOpacityVar(body, value) {
      if (!body || !body.style) {
        return;
      }
      if (value === '') {
        if (typeof body.style.removeProperty === 'function') {
          body.style.removeProperty('--spot-page-opacity');
        }
        return;
      }
      if (typeof body.style.setProperty === 'function') {
        body.style.setProperty('--spot-page-opacity', value);
      }
    }

    #applyPageDimState(body, dim, animated) {
      if (!this.#usePageBg || !body || !body.classList) {
        return;
      }
      this.#setPageOpacityVar(body, '');
      body.classList.add(CLASS_PAGE_BG);
      if (animated) {
        body.classList.add(CLASS_PAGE_ANIM);
      } else {
        body.classList.remove(CLASS_PAGE_ANIM);
      }
      if (dim) {
        body.classList.add(CLASS_PAGE_DIM);
      } else {
        body.classList.remove(CLASS_PAGE_DIM);
      }
    }

    // Fade host children over body background so iOS 26 Safari animates chrome tint smoothly.
    #syncBodyBg(active, duration = SHARED_ELEMENT_TRANSITION_DURATION) {
      const body = document.body;
      if (!body || !body.style) {
        return;
      }
      const animated = duration > 0 && !prefersReducedMotion();
      if (active) {
        if (!this.#bodyBgActive) {
          this.#savedBodyBgInline = body.style.backgroundColor || '';
          this.#savedBodyTransitionInline = body.style.transition || '';
          this.#savedBodyBgComputed = this.#readHostBodyBg();
          this.#usePageBg = this.#canUseBodyPageBg(body);
          this.#bodyBgActive = true;
        }
        this.#applyPageDimState(body, true, animated);
        body.style.transition = this.#buildBodyBgTransition(duration);
        body.style.backgroundColor = this.#getPreferredBgCss();
        return;
      }
      if (!this.#bodyBgActive) {
        return;
      }
      if (!animated) {
        this.#restoreBodyBg();
        return;
      }
      this.#applyPageDimState(body, false, true);
      body.style.transition = this.#buildBodyBgTransition(duration);
      body.style.backgroundColor =
        this.#savedBodyBgComputed || this.#savedBodyBgInline;
    }

    #restoreBodyBg() {
      const body = document.body;
      if (!this.#bodyBgActive || !body || !body.style) {
        return;
      }
      if (body.classList) {
        body.classList.remove(CLASS_PAGE_BG, CLASS_PAGE_ANIM, CLASS_PAGE_DIM);
      }
      this.#setPageOpacityVar(body, '');
      body.style.backgroundColor = this.#savedBodyBgInline;
      body.style.transition = this.#savedBodyTransitionInline;
      this.#bodyBgActive = false;
      this.#usePageBg = false;
    }

    #bindThemeListener() {
      if (typeof window.matchMedia !== 'function') {
        return;
      }
      this.#themeMedia = window.matchMedia('(prefers-color-scheme: light)');
      if (
        !this.#themeMedia ||
        typeof this.#themeMedia.addEventListener !== 'function'
      ) {
        return;
      }
      this.#themeChangeHandler = () => {
        if (this.#glass) {
          this.#glass.setBg(this.#getPreferredBgCss());
        }
        if (
          this.#bodyBgActive &&
          this.#phase !== PHASE.CLOSED &&
          this.#phase !== PHASE.CLOSING
        ) {
          this.#syncBodyBg(true, 0);
        }
        if (!this.#glassActive) {
          this.#syncFallbackGlassTone();
        }
      };
      this.#themeMedia.addEventListener('change', this.#themeChangeHandler);
    }

    #setGlassMode(webglActive) {
      this.#glassActive = Boolean(webglActive);
      if (!this.overlay) {
        return;
      }
      if (this.#glassActive) {
        this.overlay.classList.add(CLASS_HAS_WEBGL);
        this.overlay.classList.remove(CLASS_GLASS_FALLBACK);
      } else {
        this.overlay.classList.remove(CLASS_HAS_WEBGL);
        this.overlay.classList.add(CLASS_GLASS_FALLBACK);
        this.#clearInlineHudTransforms();
        this.#syncFallbackGlassTone();
      }
    }

    #ensureGlass() {
      if (this.#glass) {
        return this.#glass;
      }
      if (this.#glassTried || !this.nodes || !this.nodes.glassCanvas) {
        return null;
      }
      this.#glassTried = true;
      const glass = createLiquidGlass(this.nodes.glassCanvas, {
        onError: (err) => this._reportError('liquidGlass.shader', err),
        onContextLost: () => {
          this.#glass = null;
          this.#setGlassMode(false);
        },
      });
      if (!glass) {
        this.#setGlassMode(false);
        return null;
      }
      this.#glass = glass;
      glass.mount(this.nodes.counterPill, { group: 'top' });
      glass.mount(this.nodes.zoomGroup, {
        button: true,
        pull: true,
        group: 'top',
      });
      glass.mount(this.nodes.fullscreenBtn, {
        button: true,
        pull: true,
        group: 'top',
      });
      glass.mount(this.nodes.closeBtn, {
        button: true,
        pull: true,
        group: 'top',
      });
      glass.mount(this.nodes.prevBtn, {
        button: true,
        pull: true,
        group: 'nav',
      });
      glass.mount(this.nodes.nextBtn, {
        button: true,
        pull: true,
        group: 'nav',
      });
      glass.mount(this.nodes.caption, { group: 'bottom' });
      this.#resizeGlass();
      glass.setBg(this.#getPreferredBgCss());
      return glass;
    }

    #resizeGlass() {
      if (!this.#glass) {
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, TWO_FINGERS);
      const vw = Math.max(1, window.innerWidth || 1);
      const vh = Math.max(1, window.innerHeight || 1);
      this.#glass.resize(vw, vh, dpr);
    }

    #getDisplayedPhotoRect(rs = this.renderState, scaleOverride = null) {
      const canvasRect = this.#getCanvasRect();
      const s = scaleOverride === null ? rs.scale : scaleOverride;
      const w = this.state.fittedWidth * s;
      const h = this.state.fittedHeight * s;
      const cx =
        canvasRect.left + canvasRect.width * CENTER_OFFSET + rs.translateX;
      const cy =
        canvasRect.top + canvasRect.height * CENTER_OFFSET + rs.translateY;
      return {
        x: cx - w * CENTER_OFFSET,
        y: cy - h * CENTER_OFFSET,
        w,
        h,
      };
    }

    #syncGlassRect(rs = this.renderState, scaleOverride = null, offsetX = 0) {
      if (!this.#glass || !this.#glassActive) {
        return;
      }
      const rect = this.#getDisplayedPhotoRect(rs, scaleOverride);
      if (offsetX !== 0) {
        rect.x += offsetX;
      }
      this.#glass.setRect(rect);
    }

    #syncGlassPhoto(snapTone = null) {
      const glass = this.#glass;
      if (!glass || !this.nodes || !this.nodes.imgNode) {
        return;
      }
      const shouldSnap =
        snapTone === null ? this.#hudAlpha <= HUD_ALPHA_EPSILON : snapTone;
      const ok = glass.setPhoto(this.nodes.imgNode, shouldSnap);
      this.#setGlassMode(ok);
      if (ok) {
        this.#syncGlassRect();
        this.#applyHudVisuals(this.#hudAlpha);
        glass.measure();
      }
    }

    #clearInlineHudTransforms() {
      if (!this.nodes) {
        return;
      }
      [
        this.nodes.topbar,
        this.nodes.bottombar,
        this.nodes.prevBtn,
        this.nodes.nextBtn,
      ].forEach((node) => {
        if (node) {
          node.style.opacity = '';
          node.style.transform = '';
        }
      });
    }

    #stopHudAnim() {
      if (this.#hudRafId !== null) {
        cancelAnimationFrame(this.#hudRafId);
        this.#hudRafId = null;
      }
    }

    #applyHudVisuals(alpha, slideAlpha = alpha) {
      if (!this.nodes || !this.#glassActive) {
        return;
      }
      const a = clamp(alpha * this.#swipeUiFactor, 0, 1);
      const sa = clamp(slideAlpha, 0, 1);
      const ty = (1 - sa) * HUD_SLIDE_PX;
      const isMobile = (window.innerWidth || 0) <= MOBILE_BREAKPOINT_PX;
      const topY = isMobile ? ty : -ty;
      const bottomY = isMobile ? -ty : ty;
      const navX = ty;
      const aStr = a.toFixed(HUD_OPACITY_PRECISION);
      if (this.nodes.topbar) {
        this.#setStyle(this.nodes.topbar.style, 'opacity', aStr);
        this.#setStyle(
          this.nodes.topbar.style,
          'transform',
          `translateY(${topY.toFixed(HUD_OFFSET_PRECISION)}px)`,
        );
      }
      if (this.nodes.bottombar) {
        this.#setStyle(this.nodes.bottombar.style, 'opacity', aStr);
        this.#setStyle(
          this.nodes.bottombar.style,
          'transform',
          `translateY(${bottomY.toFixed(HUD_OFFSET_PRECISION)}px)`,
        );
      }
      if (this.nodes.prevBtn) {
        this.#setStyle(this.nodes.prevBtn.style, 'opacity', aStr);
        this.#setStyle(
          this.nodes.prevBtn.style,
          'transform',
          `translateX(${(-navX).toFixed(HUD_OFFSET_PRECISION)}px)`,
        );
      }
      if (this.nodes.nextBtn) {
        this.#setStyle(this.nodes.nextBtn.style, 'opacity', aStr);
        this.#setStyle(
          this.nodes.nextBtn.style,
          'transform',
          `translateX(${navX.toFixed(HUD_OFFSET_PRECISION)}px)`,
        );
      }
      if (this.#glass) {
        this.#glass.setHud(a, topY, bottomY, navX);
      }
    }

    #setGlassToneFrozen(frozen) {
      if (this.#glass) {
        this.#glass.setToneFrozen(frozen);
      }
    }

    #isHudAnimRunningTo(target) {
      return (
        this.#glassActive &&
        this.#hudRafId !== null &&
        this.#hudTarget === target
      );
    }

    #startHudAnim(target, immediate = false) {
      if (!immediate && this.#isHudAnimRunningTo(target)) {
        return;
      }
      this.#hudTarget = target;
      this.#stopHudAnim();
      if (!this.#glassActive) {
        this.#hudAlpha = target;
        return;
      }
      if (immediate || prefersReducedMotion()) {
        this.#hudAlpha = target;
        this.#applyHudVisuals(target);
        if (target > 0 && this.#glass) {
          this.#glass.measure();
        }
        return;
      }
      const from = this.#hudAlpha;
      const duration = target > from ? HUD_SHOW_DURATION : HUD_HIDE_DURATION;
      if (Math.abs(target - from) <= HUD_ALPHA_EPSILON) {
        this.#hudAlpha = target;
        this.#applyHudVisuals(target);
        return;
      }
      const startTime = window.performance.now();
      const tick = (now) => {
        const t = clamp((now - startTime) / duration, 0, 1);
        const eased = evalSharedBezier(t);
        this.#hudAlpha = lerp(from, target, eased);
        this.#applyHudVisuals(this.#hudAlpha);
        if (t >= 1) {
          this.#hudAlpha = target;
          this.#hudRafId = null;
          this.#applyHudVisuals(target);
          return;
        }
        this.#hudRafId = requestAnimationFrame(tick);
      };
      this.#hudRafId = requestAnimationFrame(tick);
    }

    #bindUiListeners(overlay, topbar) {
      this.#pointerOverUi = false;
      this.#pointerOverUiCount = 0;

      const btns = Array.from(overlay.querySelectorAll('.spot-btn'));
      const trackEls = [
        this.nodes.prevBtn,
        this.nodes.nextBtn,
        this.nodes.caption,
        this.nodes.counterPill,
        this.nodes.zoomGroup,
        ...btns,
      ].filter(Boolean);

      const onEnter = () => {
        this.#pointerOverUiCount += 1;
        this.#pointerOverUi = true;
        if (this.#phase === PHASE.IDLE) {
          this.#showUi();
        }
      };
      const onLeave = () => {
        this.#pointerOverUiCount = Math.max(0, this.#pointerOverUiCount - 1);
        if (this.#pointerOverUiCount === 0) {
          this.#pointerOverUi = false;
          this.#scheduleUiHide();
        }
      };

      trackEls.forEach((el) => {
        this.#addManagedListener(el, 'pointerenter', onEnter);
        this.#addManagedListener(el, 'pointerleave', onLeave);
      });

      this.#addManagedListener(this.nodes.closeBtn, 'click', () => {
        this.close();
      });
      this.#addManagedListener(this.nodes.bg, 'click', () => this.close());
      this.#addManagedListener(this.nodes.prevBtn, 'click', () => {
        this.#showUi();
        this.prev();
      });
      this.#addManagedListener(this.nodes.nextBtn, 'click', () => {
        this.#showUi();
        this.next();
      });
      this.#addManagedListener(this.nodes.zoomIn, 'click', () => {
        this.#showUi();
        this.#zoomBy(ZOOM_FACTOR);
      });
      this.#addManagedListener(this.nodes.zoomOut, 'click', () => {
        this.#showUi();
        this.#zoomBy(1 / ZOOM_FACTOR);
      });
      this.#addManagedListener(this.nodes.zoomDisplay, 'click', () => {
        this.#showUi();
        this.#resetZoom();
      });
      this.#addManagedListener(this.nodes.fullscreenBtn, 'click', () => {
        this.#showUi();
        this.#toggleFullscreen();
      });

      // Wake hidden UI only on genuine mouse movement while idle.
      this.#addManagedListener(overlay, 'pointermove', (e) => {
        if (e.pointerType === 'mouse') {
          this.#lastCursorPos = { x: e.clientX, y: e.clientY };
          if (this.#phase === PHASE.IDLE) {
            this.#showUi();
          }
        }
      });

      this.#addManagedListener(
        overlay,
        'wheel',
        (e) => {
          if (this.#phase !== PHASE.CLOSED) {
            e.preventDefault();
          }
        },
        { passive: false },
      );

      this.#addManagedListener(
        overlay,
        'touchmove',
        (e) => {
          if (this.#phase !== PHASE.CLOSED) {
            e.preventDefault();
          }
        },
        { passive: false },
      );
    }

    #bindGlobalListeners() {
      this.#addManagedListener(window, 'keydown', (e) =>
        this.#handleKeydown(e),
      );
      this.#addManagedListener(window, 'pointermove', (e) => {
        if (
          this.#phase !== PHASE.CLOSED &&
          e.pointerType === 'mouse' &&
          Number.isFinite(e.clientX) &&
          Number.isFinite(e.clientY)
        ) {
          this.#lastCursorPos = { x: e.clientX, y: e.clientY };
        }
      });
      this.#addManagedListener(window, 'pointerdown', (e) => {
        if (
          e.pointerType === 'mouse' &&
          Number.isFinite(e.clientX) &&
          Number.isFinite(e.clientY)
        ) {
          this.#lastCursorPos = { x: e.clientX, y: e.clientY };
        }
      });
      this.#addManagedListener(
        this.nodes.canvas,
        'wheel',
        (e) => this.#handleWheelEvent(e),
        { passive: false },
      );
      this.#addManagedListener(
        this.nodes.overlay,
        'wheel',
        (e) => {
          if (this.calibrationActive) {
            this.#handleCalibrationWheel(e);
          }
        },
        { passive: false },
      );

      this.#bindMousePointerListeners();
      this.#bindTouchListeners();
      this.#bindSafariGestureListeners();

      if (typeof ResizeObserver === 'function') {
        this.#resizeObserver = new ResizeObserver(() => {
          if (this.#resizeRafId !== null) {
            return;
          }
          this.#resizeRafId = requestAnimationFrame(() => {
            this.#resizeRafId = null;
            this.#handleResize();
          });
        });
        this.#resizeObserver.observe(this.nodes.canvas);
      }

      this.#addManagedListener(document, 'fullscreenchange', () =>
        this.#syncFullscreenState(),
      );
    }

    #bindMousePointerListeners() {
      this.#addManagedListener(this.nodes.imgNode, 'pointerdown', (e) => {
        if (e.pointerType === 'touch' || this.#phase !== PHASE.IDLE) {
          return;
        }
        if (!e.isPrimary) {
          return;
        }
        this.#dragPointerId = e.pointerId;
        this.#dragLast = {
          x: e.clientX,
          y: e.clientY,
          time: window.performance.now(),
        };
        this.#dragStart = {
          x: e.clientX,
          y: e.clientY,
          time: window.performance.now(),
        };
        this.#dragVelocity = { y: 0 };
        if (this.state.scale > MIN_SCALE + ZOOM_IDLE_EPSILON) {
          this.#setPhase(PHASE.PANNING);
        }
        try {
          this.nodes.imgNode.setPointerCapture(e.pointerId);
        } catch (err) {
          this._reportError('setPointerCapture', err);
        }
      });

      this.#addManagedListener(window, 'pointermove', (e) => {
        if (e.pointerType === 'touch') {
          return;
        }
        this.#handlePointerMove(e);
      });

      const onPointerEnd = (e) => {
        if (e.pointerType === 'touch' || this.#dragPointerId !== e.pointerId) {
          return;
        }
        this.#finishPointerDrag(e);
      };

      this.#addManagedListener(window, 'pointerup', onPointerEnd);
      this.#addManagedListener(window, 'pointercancel', onPointerEnd);
      this.#addManagedListener(this.nodes.canvas, 'dblclick', (e) => {
        if (
          window.performance.now() - this.#lastTouchTime <
            INPUT_DETECTION_DELAY ||
          (typeof e.button === 'number' && e.button !== 0)
        ) {
          return;
        }
        this.#bumpUiHideTimer();
        this.#toggleDoubleTapZoom(e.clientX, e.clientY);
      });
    }

    #finishPointerDrag(e) {
      try {
        this.nodes.imgNode.releasePointerCapture(e.pointerId);
      } catch (err) {
        this._reportError('releasePointerCapture', err);
      }
      this.#dragPointerId = null;
      this.#dragStart = null;
      if (this.#phase === PHASE.PANNING) {
        this.#constrainAndSync();
        this.#startRenderLoop();
        this.#setPhase(PHASE.IDLE);
      }
    }

    #handlePointerMove(e) {
      if (
        this.#dragPointerId !== e.pointerId ||
        this.#phase !== PHASE.PANNING
      ) {
        return;
      }
      const dx = e.clientX - this.#dragLast.x;
      const dy = e.clientY - this.#dragLast.y;
      this.#dragLast.x = e.clientX;
      this.#dragLast.y = e.clientY;
      this.state.translateX += dx;
      this.state.translateY += dy;
      this.#constrainAndSync();
      this.#syncRenderStateImmediate();
    }

    #bindTouchListeners() {
      this.#addManagedListener(
        this.nodes.canvas,
        'touchstart',
        (e) => this.#handleTouchStart(e),
        { passive: true },
      );
      this.#addManagedListener(
        this.nodes.canvas,
        'touchmove',
        (e) => this.#handleTouchMove(e),
        { passive: false },
      );
      this.#addManagedListener(
        this.nodes.canvas,
        'touchend',
        (e) => this.#handleTouchEnd(e),
        { passive: false },
      );
      this.#addManagedListener(
        this.nodes.canvas,
        'touchcancel',
        (e) => this.#handleTouchCancel(e),
        { passive: false },
      );
    }

    #resolveGesturePoint(e) {
      const hasCoords =
        Number.isFinite(e.clientX) &&
        Number.isFinite(e.clientY) &&
        (e.clientX !== 0 || e.clientY !== 0);
      if (hasCoords) {
        this.#lastCursorPos = { x: e.clientX, y: e.clientY };
        return this.#lastCursorPos;
      }
      if (this.#lastCursorPos) {
        return this.#lastCursorPos;
      }
      const rect = this.#getCanvasRect();
      return {
        x: rect.left + rect.width * CENTER_OFFSET,
        y: rect.top + rect.height * CENTER_OFFSET,
      };
    }

    #bindSafariGestureListeners() {
      // Strictly for macOS Safari trackpad pinch; ignore when touch contacts exist.
      const shouldIgnoreGesture = () =>
        this.#phase === PHASE.CLOSED ||
        this.#phase === PHASE.CLOSING ||
        this.#phase === PHASE.OPENING ||
        this.#activeTouchCount > 0 ||
        window.performance.now() - this.#lastTouchTime < INPUT_DETECTION_DELAY;

      this.#addManagedListener(
        this.nodes.canvas,
        'gesturestart',
        (e) => {
          if (shouldIgnoreGesture()) {
            return;
          }
          e.preventDefault();
          if (this.#carousel.active) {
            this.#abortCarouselToAnchor();
          }
          this.#resolveGesturePoint(e);
          const startScale = Number(e.scale);
          this.#gestureLastScale =
            Number.isFinite(startScale) && startScale > 0 ? startScale : 1;
          this.#isPinching = true;
          this.#setPhase(PHASE.PINCHING);
        },
        { passive: false },
      );

      this.#addManagedListener(
        this.nodes.canvas,
        'gesturechange',
        (e) => {
          if (shouldIgnoreGesture() || this.#phase !== PHASE.PINCHING) {
            return;
          }
          e.preventDefault();
          const scaleVal = Number(e.scale);
          if (!Number.isFinite(scaleVal) || this.#gestureLastScale <= 0) {
            return;
          }
          const delta = scaleVal / this.#gestureLastScale;
          this.#gestureLastScale = scaleVal;
          if (delta !== 1) {
            const point = this.#resolveGesturePoint(e);
            this.#zoomAtPoint(delta, point.x, point.y);
          }
        },
        { passive: false },
      );

      this.#addManagedListener(
        this.nodes.canvas,
        'gestureend',
        () => {
          if (this.#activeTouchCount > 0 || !this.#isPinching) {
            return;
          }
          this.#isPinching = false;
          this.#finishPinchOrBounceBack();
        },
        { passive: false },
      );
    }

    #handleResize() {
      if (!this.nodes || !this.nodes.canvas) {
        return;
      }
      const rect = this.#getCanvasRect(true);
      if (
        this.#phase === PHASE.CLOSED ||
        this.#phase === PHASE.OPENING ||
        this.#phase === PHASE.CLOSING
      ) {
        return;
      }

      this.#recomputeFittedSizeForCurrentImage(rect);
      if (this.state.scale <= MIN_SCALE + ZOOM_IDLE_EPSILON) {
        this.state.translateX = 0;
        this.state.translateY = 0;
        this.renderState.translateX = 0;
        this.renderState.translateY = 0;
      } else {
        this.#constrainAndSync();
        this.renderState.translateX = this.state.translateX;
        this.renderState.translateY = this.state.translateY;
      }
      this.#applyTransform({ immediate: true });
      this.#resizeGlass();
      this.#syncGlassRect();

      if (this.#carousel.active) {
        this.#resizeCarousel(rect);
      }
    }

    #isValidRect(rect) {
      return Boolean(rect && rect.width > 0 && rect.height > 0);
    }

    #getCanvasRect(forceRefresh = false) {
      if (!forceRefresh && this.#isValidRect(this.#canvasRectCache)) {
        return this.#canvasRectCache;
      }
      if (this.nodes && this.nodes.canvas) {
        const rect = this.nodes.canvas.getBoundingClientRect();
        if (this.#isValidRect(rect)) {
          this.#canvasRectCache = rect;
          return rect;
        }
      }
      return (
        this.#canvasRectCache || {
          left: 0,
          top: 0,
          width: Math.max(1, window.innerWidth || 1),
          height: Math.max(1, window.innerHeight || 1),
        }
      );
    }

    #getAttrSize(img) {
      const attrW = Number.parseFloat(img.getAttribute('width') || '');
      const attrH = Number.parseFloat(img.getAttribute('height') || '');
      return attrW > 0 && attrH > 0 ? { width: attrW, height: attrH } : null;
    }

    #getIntrinsicSize(img, canvasRect) {
      const fallback = {
        width: Math.max(1, (canvasRect && canvasRect.width) || 1),
        height: Math.max(1, (canvasRect && canvasRect.height) || 1),
      };
      if (!img) {
        return fallback;
      }
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        return { width: img.naturalWidth, height: img.naturalHeight };
      }
      return (
        this.#getAttrSize(img) || {
          width: Math.max(1, img.width || fallback.width),
          height: Math.max(1, img.height || fallback.height),
        }
      );
    }

    #computeFittedSize(intrinsicW, intrinsicH, canvasRect) {
      const cw = Math.max(1, canvasRect.width || window.innerWidth || 1);
      const ch = Math.max(1, canvasRect.height || window.innerHeight || 1);
      const iw = Math.max(1, intrinsicW || cw);
      const ih = Math.max(1, intrinsicH || ch);
      const scaleW = cw / iw;
      const scaleH = ch / ih;
      const fitScale =
        cw >= ch ? Math.min(scaleW, scaleH, 1) : Math.min(scaleW, scaleH);
      return {
        width: Math.max(1, iw * fitScale),
        height: Math.max(1, ih * fitScale),
      };
    }

    #applyFittedSizeToImage(img, canvasRect) {
      if (!img) {
        return { width: 1, height: 1 };
      }
      const intrinsic = this.#getIntrinsicSize(img, canvasRect);
      const fitted = this.#computeFittedSize(
        intrinsic.width,
        intrinsic.height,
        canvasRect,
      );
      img.style.width = `${fitted.width}px`;
      img.style.height = `${fitted.height}px`;
      return fitted;
    }

    #recomputeFittedSizeForCurrentImage(canvasRect) {
      const img = this.nodes && this.nodes.imgNode;
      if (!img) {
        return;
      }
      const intrinsic = this.#getIntrinsicSize(img, canvasRect);
      const fitted = this.#computeFittedSize(
        intrinsic.width,
        intrinsic.height,
        canvasRect,
      );
      this.state.fittedWidth = fitted.width;
      this.state.fittedHeight = fitted.height;
      this.state.baseScale = MIN_SCALE;
      img.style.width = `${fitted.width}px`;
      img.style.height = `${fitted.height}px`;
    }

    #fitImageToViewport() {
      const img = this.nodes && this.nodes.imgNode;
      if (!img) {
        return;
      }
      const canvasRect = this.#getCanvasRect(true);
      this.#recomputeFittedSizeForCurrentImage(canvasRect);
      this.state.baseScale = MIN_SCALE;
      this.state.scale = MIN_SCALE;
      this.state.translateX = 0;
      this.state.translateY = 0;
      this.renderState.scale = MIN_SCALE;
      this.renderState.translateX = 0;
      this.renderState.translateY = 0;
    }

    #handleWheelEvent(e) {
      if (this.#phase === PHASE.CLOSED || this.#phase === PHASE.CLOSING) {
        return;
      }
      if (Number.isFinite(e.clientX) && Number.isFinite(e.clientY)) {
        this.#lastCursorPos = { x: e.clientX, y: e.clientY };
      }
      const source = this.#determineWheelSource(e);
      const isTrackpad = source === 'trackpad';

      if (this.calibrationActive) {
        if (isTrackpad) {
          this.#handleCalibrationWheel(e);
        }
        return;
      }
      if (
        this.calibrationCooldown &&
        window.performance.now() < this.calibrationCooldown
      ) {
        e.preventDefault();
        return;
      }
      if (!isTrackpad) {
        this.#processNonTrackpadWheel(e);
        return;
      }
      if (this.needsCalibration) {
        e.preventDefault();
        this.#showCalibration('trackpad');
        return;
      }
      this.#handleTrackpadWheel(e);
    }

    #processNonTrackpadWheel(e) {
      e.preventDefault();
      this.#bumpUiHideTimer();
      if (e.ctrlKey) {
        this.#handleWheelZoom(e, false);
      } else {
        this.#handleMouseWheelNavigation(e.deltaY);
      }
    }

    #handleTrackpadWheel(e) {
      e.preventDefault();
      this.#bumpUiHideTimer();

      if (e.ctrlKey) {
        this.#handleWheelZoom(e, true);
        return;
      }

      if (this.#wheelGesture.state === WHEEL_STATE.CONSUMED) {
        const verticalBreakout =
          Math.abs(e.deltaY) >
            Math.abs(e.deltaX) * WHEEL_VERTICAL_BREAKOUT_RATIO &&
          Math.abs(e.deltaY) > WHEEL_VERTICAL_BREAKOUT_DELTA;
        if (verticalBreakout) {
          this.#resetWheelGesture();
          this.#wheelMode = null;
          this.#handleWheelZoom(e, true);
          this.#scheduleWheelGestureIdle();
          return;
        }
        this.#scheduleWheelGestureIdle();
        if (e.deltaX !== 0) {
          this.#handleSwipeWheel(e.deltaX);
        }
        return;
      }

      const mode = this.#detectWheelMode(e);
      if (mode === 'swipe') {
        this.#handleSwipeWheel(e.deltaX);
      } else {
        this.#handleWheelZoom(e, true);
        this.#scheduleWheelGestureIdle();
      }
    }

    #resetWheelGesture() {
      const g = this.#wheelGesture;
      g.idleTimer = this.#clearTimer(g.idleTimer);
      g.state = WHEEL_STATE.IDLE;
      g.accumX = 0;
      g.rearmAccumX = 0;
      g.reverseAccumX = 0;
      g.consumedSign = 0;
      g.lastAbsDeltaX = 0;
      g.minAbsDeltaX = Infinity;
      g.decayFrames = 0;
      g.consumedAt = 0;
      g.idleDeadline = 0;
    }

    #scheduleWheelGestureIdle() {
      const g = this.#wheelGesture;
      g.idleDeadline = window.performance.now() + WHEEL_GESTURE_IDLE_MS;
      if (g.idleTimer !== null) {
        return;
      }
      const onIdleTick = () => {
        g.idleTimer = null;
        const remaining = g.idleDeadline - window.performance.now();
        if (remaining > 0) {
          g.idleTimer = this.#addTimer(onIdleTick, remaining);
          return;
        }
        this.#endWheelGesture();
      };
      g.idleTimer = this.#addTimer(onIdleTick, WHEEL_GESTURE_IDLE_MS);
    }

    #markWheelGestureConsumed(sign, absDx, now) {
      const g = this.#wheelGesture;
      g.state = WHEEL_STATE.CONSUMED;
      g.accumX = 0;
      g.rearmAccumX = 0;
      g.reverseAccumX = 0;
      g.consumedSign = sign;
      g.lastAbsDeltaX = absDx;
      g.minAbsDeltaX = absDx;
      g.decayFrames = 0;
      g.consumedAt = now;
    }

    #triggerSwipeDirection(dx, absDx, now) {
      this.#markWheelGestureConsumed(Math.sign(dx), absDx, now);
      this.#navigateByDirection(dx > 0 ? 1 : -1);
    }

    #canRearmAfterDecay(g, elapsed) {
      return (
        elapsed >= WHEEL_CONSUMED_MIN_MS &&
        g.decayFrames >= WHEEL_CONSUMED_MIN_DECAY_FRAMES &&
        g.minAbsDeltaX <= WHEEL_CONSUMED_MAX_MIN_DELTA
      );
    }

    #getRearmThreshold(g) {
      return Math.max(
        WHEEL_CONSUMED_REARM_MIN_DELTA,
        g.minAbsDeltaX * WHEEL_CONSUMED_ACCEL_MULTIPLIER +
          WHEEL_CONSUMED_ACCEL_OFFSET,
      );
    }

    #handleConsumedSwipeWheel(dx, now) {
      const g = this.#wheelGesture;
      const absDx = Math.abs(dx);
      const sign = Math.sign(dx);
      const elapsed = now - g.consumedAt;
      if (
        sign !== 0 &&
        sign === -g.consumedSign &&
        elapsed >= WHEEL_REVERSE_MIN_MS
      ) {
        g.rearmAccumX = 0;
        if (absDx < WHEEL_CONSUMED_REARM_MIN_DELTA) {
          g.reverseAccumX = 0;
          return;
        }
        g.reverseAccumX += dx;
        if (Math.abs(g.reverseAccumX) >= TRACKPAD_SWIPE_THRESHOLD) {
          this.#triggerSwipeDirection(dx, absDx, now);
        }
        return;
      }
      g.reverseAccumX = 0;
      if (absDx < g.lastAbsDeltaX) {
        g.decayFrames += 1;
      }
      g.minAbsDeltaX = Math.min(g.minAbsDeltaX, absDx);
      // Require sustained frames above tail threshold so jitter spikes cannot rearm.
      if (
        sign === g.consumedSign &&
        this.#canRearmAfterDecay(g, elapsed) &&
        absDx > this.#getRearmThreshold(g)
      ) {
        g.rearmAccumX += dx;
        if (Math.abs(g.rearmAccumX) >= TRACKPAD_SWIPE_THRESHOLD) {
          this.#triggerSwipeDirection(dx, absDx, now);
        }
      } else {
        g.rearmAccumX = 0;
      }
      g.lastAbsDeltaX = absDx;
    }

    #handleSwipeWheel(deltaX) {
      const now = window.performance.now();
      const dx = this.invertedScroll ? -deltaX : deltaX;
      this.#scheduleWheelGestureIdle();

      const g = this.#wheelGesture;
      if (g.state === WHEEL_STATE.IDLE) {
        g.state = WHEEL_STATE.TRACKING;
        g.accumX = 0;
      }
      if (g.state === WHEEL_STATE.CONSUMED) {
        this.#handleConsumedSwipeWheel(dx, now);
        return;
      }

      if (g.accumX !== 0 && Math.sign(g.accumX) !== Math.sign(dx)) {
        g.accumX = 0;
      }
      g.accumX += dx;
      if (Math.abs(g.accumX) >= TRACKPAD_SWIPE_THRESHOLD) {
        const navDir = g.accumX > 0 ? 1 : -1;
        this.#markWheelGestureConsumed(Math.sign(dx), Math.abs(dx), now);
        this.#navigateByDirection(navDir);
      }
    }

    #handleMouseWheelNavigation(deltaY) {
      if (this.#trackpadSwipeToClose || this.#phase === PHASE.SWIPE_CLOSE) {
        return;
      }
      const now = window.performance.now();
      if (now - this.#lastMouseWheelNav < MOUSE_WHEEL_NAV_DEBOUNCE) {
        return;
      }
      if (Math.abs(deltaY) < MOUSE_WHEEL_NAV_THRESHOLD) {
        return;
      }
      this.#lastMouseWheelNav = now;
      this.#navigateByDirection(deltaY > 0 ? 1 : -1);
    }

    #detectWheelMode(event) {
      if (event.ctrlKey) {
        return 'zoom';
      }
      if (this.#wheelMode) {
        return this.#wheelMode;
      }
      const absX = Math.abs(event.deltaX);
      const absY = Math.abs(event.deltaY);
      if (absX < DELTA_THRESHOLD_MIN && absY < DELTA_THRESHOLD_MIN) {
        return 'zoom';
      }
      const horizontal =
        (absX > absY * WHEEL_RATIO_THRESHOLD &&
          absX - absY > DELTA_DIFF_THRESHOLD) ||
        (absY < WHEEL_Y_THRESHOLD && absX > WHEEL_Y_THRESHOLD);
      if (horizontal) {
        this.#wheelMode = 'swipe';
        return 'swipe';
      }
      return 'zoom';
    }

    #handleWheelZoom(event, isTrackpad) {
      if (
        this.#isPinching ||
        this.#phase === PHASE.CLOSED ||
        this.#phase === PHASE.OPENING ||
        this.#phase === PHASE.CLOSING
      ) {
        return;
      }
      if (event.ctrlKey) {
        if (this.#carousel.active) {
          this.#abortCarouselToAnchor();
        }
        // Exponential scaling keeps zoom-in/out symmetric and avoids <= 0 factors on deltaY >= 100.
        const factor = clamp(
          Math.exp(-event.deltaY * TRACKPAD_PINCH_SENSITIVITY),
          MIN_WHEEL_ZOOM_FACTOR,
          MAX_WHEEL_ZOOM_FACTOR,
        );
        this.#zoomAtPoint(factor, event.clientX, event.clientY);
        return;
      }
      if (isTrackpad) {
        const deltaY = this.invertedScroll ? -event.deltaY : event.deltaY;
        this.#handleTrackpadSwipeClose(event, deltaY);
      }
    }

    #handleTrackpadSwipeClose(event, deltaY) {
      if (this.#phase !== PHASE.SWIPE_CLOSE) {
        if (this.#phase === PHASE.PAGING_SETTLE) {
          this.#abortCarouselToAnchor();
          this.#setPhase(PHASE.IDLE);
        }
        if (
          this.#phase !== PHASE.IDLE ||
          Math.abs(deltaY) <= Math.abs(event.deltaX) ||
          deltaY <= 0
        ) {
          return;
        }
        this.#trackpadSwipeToClose = true;
        this.#stopHudAnim();
        this.#swipeCloseStartX = this.state.translateX;
        this.#swipeCloseStartY = this.state.translateY;
        this.#setPhase(PHASE.SWIPE_CLOSE);
      }

      const dx = this.invertedScroll ? -event.deltaX : event.deltaX;
      const { dx: dDx, dy: dDy } = this.#applyFriction(dx, deltaY);
      this.state.translateX += dDx;
      this.state.translateY += dDy;
      this.#syncRenderStateImmediate();

      if (
        this.state.translateY - this.#swipeCloseStartY >
        SWIPE_DOWN_THRESHOLD * SWIPE_CLOSE_TRIGGER_MULTIPLIER
      ) {
        this.close();
      }
    }

    #endWheelGesture() {
      this.#resetWheelGesture();
      if (this.#phase === PHASE.SWIPE_CLOSE) {
        if (
          this.state.translateY - this.#swipeCloseStartY >
          SWIPE_DOWN_THRESHOLD
        ) {
          this.close();
          return;
        }
        this.state.translateX = this.#swipeCloseStartX;
        this.state.translateY = this.#swipeCloseStartY;
        this.#trackpadSwipeToClose = false;
        this.#startSwipeReturn();
      }
      this.#wheelMode = null;
    }

    #showUi() {
      if (!this.state.open) {
        return;
      }
      this.#showUiImmediate();
      this.#scheduleUiHide();
    }

    #bumpUiHideTimer() {
      if (!this.state.open || !this.nodes || !this.nodes.ui) {
        return;
      }
      if (this.nodes.ui.classList.contains(CLASS_UI_VISIBLE)) {
        this.#scheduleUiHide();
      }
    }

    #toggleUi() {
      if (!this.state.open || !this.nodes || !this.nodes.ui) {
        return;
      }
      if (this.nodes.ui.classList.contains(CLASS_UI_VISIBLE)) {
        this.#uiHideTimer = this.#clearTimer(this.#uiHideTimer);
        this.#hideUi();
      } else {
        this.#showUi();
      }
    }

    #scheduleUiHide() {
      this.#uiHideDeadline = window.performance.now() + this.#uiHideDelay;
      if (this.#uiHideTimer !== null) {
        return;
      }
      const onUiTick = () => {
        this.#uiHideTimer = null;
        const remaining = this.#uiHideDeadline - window.performance.now();
        if (remaining > 0) {
          this.#uiHideTimer = this.#addTimer(onUiTick, remaining);
          return;
        }
        if (this.#pointerOverUi) {
          this.#scheduleUiHide();
        } else {
          this.#hideUi();
        }
      };
      this.#uiHideTimer = this.#addTimer(onUiTick, this.#uiHideDelay);
    }

    #setUiElementsVisibility(value) {
      if (!this.nodes) {
        return;
      }
      if (this.nodes.ui) {
        this.nodes.ui.style.visibility = value;
      }
      if (this.nodes.prevBtn) {
        this.nodes.prevBtn.style.visibility = value;
      }
      if (this.nodes.nextBtn) {
        this.nodes.nextBtn.style.visibility = value;
      }
      if (this.nodes.glassCanvas) {
        this.nodes.glassCanvas.style.visibility = value;
      }
    }

    #showUiImmediate() {
      if (!this.nodes || !this.nodes.ui) {
        return;
      }
      const alreadyShown =
        this.nodes.ui.classList.contains(CLASS_UI_VISIBLE) &&
        this.#hudTarget === 1 &&
        (this.#hudRafId !== null ||
          Math.abs(1 - this.#hudAlpha) <= HUD_ALPHA_EPSILON);
      this.nodes.ui.classList.add(CLASS_UI_VISIBLE);
      this.nodes.ui.classList.remove(CLASS_UI_HIDDEN);
      if (this.overlay) {
        this.overlay.classList.remove(CLASS_NAV_HIDDEN);
      }
      this.#setUiElementsVisibility('');
      if (alreadyShown) {
        return;
      }
      if (this.#glass) {
        this.#glass.measure();
      }
      this.#startHudAnim(1);
    }

    #hideUi(forceImmediate = false) {
      if (!this.nodes || !this.nodes.ui) {
        return;
      }
      this.nodes.ui.classList.add(CLASS_UI_HIDDEN);
      this.nodes.ui.classList.remove(CLASS_UI_VISIBLE);
      if (this.overlay) {
        this.overlay.classList.add(CLASS_NAV_HIDDEN);
      }
      const immediate =
        forceImmediate ||
        this.#phase === PHASE.CLOSED ||
        this.#phase === PHASE.OPENING ||
        this.#phase === PHASE.CLOSING;
      this.#startHudAnim(0, immediate);
    }

    #toggleFullscreen() {
      if (this.state.fullscreen) {
        this.#exitFullscreen();
      } else {
        this.#enterFullscreen();
      }
    }

    #enterFullscreen() {
      const target = this.overlay;
      if (!target || document.fullscreenElement === target) {
        return;
      }
      if (target.requestFullscreen) {
        const res = target.requestFullscreen();
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      }
      this.#syncFullscreenState();
    }

    #exitFullscreen() {
      if (document.fullscreenElement && document.exitFullscreen) {
        const res = document.exitFullscreen();
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      }
      this.#syncFullscreenState();
    }

    #syncFullscreenState() {
      this.state.fullscreen = document.fullscreenElement === this.overlay;
      this.#updateFullscreenButton();
    }

    #updateFullscreenButton() {
      const btn = this.nodes && this.nodes.fullscreenBtn;
      if (!btn) {
        return;
      }
      const maximizeIcon = btn.querySelector('.icon-tabler-arrows-maximize');
      const minimizeIcon = btn.querySelector('.icon-tabler-arrows-minimize');
      if (maximizeIcon && minimizeIcon) {
        maximizeIcon.style.display = this.state.fullscreen ? 'none' : 'block';
        minimizeIcon.style.display = this.state.fullscreen ? 'block' : 'none';
      }
      btn.setAttribute(
        'aria-label',
        this.state.fullscreen ? 'Exit fullscreen' : 'Enter fullscreen',
      );
      btn.setAttribute('aria-pressed', String(this.state.fullscreen));
    }

    // --- Prefetch & Collection Helpers ---

    #getItemCacheKey(collectionIndex, itemIndex) {
      return `${collectionIndex}:${itemIndex}`;
    }

    #getCollectionItem(collectionIndex, itemIndex) {
      const collection = this.collections[collectionIndex];
      if (
        !collection ||
        itemIndex < 0 ||
        itemIndex >= collection.items.length
      ) {
        return null;
      }
      return collection.items[itemIndex] || null;
    }

    #getItemSafeSrc(collectionIndex, itemIndex) {
      const item = this.#getCollectionItem(collectionIndex, itemIndex);
      return item ? this.#getSafeImageUrl(item.src) : null;
    }

    #trimPagingPrefetchCache(centerIndex = this.state.itemIndex) {
      const collection = this.collections[this.state.collectionIndex];
      if (!collection) {
        this.#pagingPrefetchCache.clear();
        this.#pagingPrefetchInFlight.clear();
        return;
      }
      const keep = new Set();
      for (
        let idx = centerIndex - PAGING_PREFETCH_RADIUS;
        idx <= centerIndex + PAGING_PREFETCH_RADIUS;
        idx++
      ) {
        if (idx >= 0 && idx < collection.items.length) {
          keep.add(this.#getItemCacheKey(this.state.collectionIndex, idx));
        }
      }
      for (const key of this.#pagingPrefetchCache.keys()) {
        if (!keep.has(key)) {
          this.#pagingPrefetchCache.delete(key);
        }
      }
    }

    #prefetchItemSource(collectionIndex, itemIndex) {
      const key = this.#getItemCacheKey(collectionIndex, itemIndex);
      if (this.#pagingPrefetchCache.has(key)) {
        return Promise.resolve(this.#pagingPrefetchCache.get(key));
      }
      if (this.#pagingPrefetchInFlight.has(key)) {
        return this.#pagingPrefetchInFlight.get(key);
      }
      const safeSrc = this.#getItemSafeSrc(collectionIndex, itemIndex);
      if (!safeSrc) {
        return Promise.resolve(null);
      }

      const task = new Promise((resolve) => {
        const preloadImg = new window.Image();
        let settled = false;
        const finish = (value) => {
          if (settled) {
            return;
          }
          settled = true;
          preloadImg.onload = null;
          preloadImg.onerror = null;
          this.#pagingPrefetchInFlight.delete(key);
          if (value) {
            this.#pagingPrefetchCache.set(key, value);
          }
          resolve(value);
        };
        preloadImg.onload = () => {
          if (typeof preloadImg.decode === 'function') {
            preloadImg
              .decode()
              .catch(() => {})
              .finally(() => finish(safeSrc));
            return;
          }
          finish(safeSrc);
        };
        preloadImg.onerror = () => finish(null);
        preloadImg.src = safeSrc;
        if (preloadImg.complete && preloadImg.naturalWidth) {
          preloadImg.onload();
        }
      });

      this.#pagingPrefetchInFlight.set(key, task);
      return task;
    }

    #prefetchAdjacentItems(centerIndex = this.state.itemIndex) {
      if (!this.state.open) {
        return;
      }
      const collection = this.collections[this.state.collectionIndex];
      if (!collection) {
        return;
      }
      const prevIndex = centerIndex - 1;
      const nextIndex = centerIndex + 1;
      if (prevIndex >= 0) {
        this.#prefetchItemSource(this.state.collectionIndex, prevIndex).catch(
          () => {},
        );
      }
      if (nextIndex < collection.items.length) {
        this.#prefetchItemSource(this.state.collectionIndex, nextIndex).catch(
          () => {},
        );
      }
      this.#trimPagingPrefetchCache(centerIndex);
    }

    // --- 3-Slot Bidirectional Carousel ---

    #cancelCarouselHide() {
      const c = this.#carousel;
      if (c.hideRafId !== null) {
        cancelAnimationFrame(c.hideRafId);
        c.hideRafId = null;
      }
      c.hideTimerId = this.#clearTimer(c.hideTimerId);
    }

    #shouldUnfreezeGlassTone() {
      return (
        this.#phase !== PHASE.PINCHING &&
        this.#phase !== PHASE.PANNING &&
        this.#phase !== PHASE.OPENING &&
        this.#phase !== PHASE.CLOSING &&
        this.#phase !== PHASE.CLOSED
      );
    }

    #hidePagerLayerNow() {
      this.#cancelCarouselHide();
      this.#carousel.active = false;
      this.#carousel.trackX = 0;
      this.#carousel.velocityX = 0;
      this.#carousel.targetOffsetSlots = 0;
      this.#carousel.outgoingZoom = null;
      this.#lastDividerClips = ['', '', ''];
      if (this.nodes && this.nodes.pagerLayer) {
        this.nodes.pagerLayer.style.display = 'none';
      }
      if (this.nodes && this.nodes.pagerTrack) {
        this.nodes.pagerTrack.style.transform = 'translate3d(0px, 0px, 0)';
      }
      this.#carousel.slots.forEach((slot) => {
        if (slot && slot.frame) {
          slot.frame.style.clipPath = '';
        }
        if (slot && slot.img) {
          slot.img.style.transform = '';
        }
      });
      if (this.nodes && this.nodes.transform) {
        this.nodes.transform.style.visibility = '';
      }
      if (this.#shouldUnfreezeGlassTone()) {
        this.#setGlassToneFrozen(false);
      }
    }

    #positionCarouselSlots(canvasRect) {
      const c = this.#carousel;
      c.frameWidth = Math.max(1, canvasRect.width || window.innerWidth || 1);
      c.step = c.frameWidth;
      const offsets = [-c.step, 0, c.step];
      c.slots.forEach((slot, i) => {
        slot.frame.style.width = `${c.frameWidth}px`;
        slot.frame.style.left = `${offsets[i]}px`;
        slot.frame.style.clipPath = '';
      });
    }

    #populateCarouselSlot(slot, itemIndex, canvasRect, overrideSrc = null) {
      const safeSrc =
        overrideSrc ||
        this.#pagingPrefetchCache.get(
          this.#getItemCacheKey(this.state.collectionIndex, itemIndex),
        ) ||
        this.#getItemSafeSrc(this.state.collectionIndex, itemIndex);

      slot.index = itemIndex;
      slot.img.onload = null;
      slot.img.onerror = null;
      slot.img.style.transform = '';

      if (!safeSrc) {
        slot.img.removeAttribute('src');
        slot.frame.style.visibility = 'hidden';
        return;
      }

      slot.frame.style.visibility = '';
      slot.img.onload = () => {
        slot.img.onload = null;
        this.#applyFittedSizeToImage(slot.img, this.#getCanvasRect());
      };
      if (slot.img.getAttribute('src') !== safeSrc) {
        slot.img.src = safeSrc;
      }
      if (slot.img.complete && slot.img.naturalWidth > 0) {
        slot.img.onload = null;
        this.#applyFittedSizeToImage(slot.img, canvasRect);
      } else {
        slot.img.style.width = '';
        slot.img.style.height = '';
      }
    }

    #ensureCarouselOpen(anchorIndex, outgoingZoom = null) {
      const c = this.#carousel;
      this.#cancelCarouselHide();
      const canvasRect = this.#getCanvasRect(true);
      this.#positionCarouselSlots(canvasRect);

      const currentSafeSrc = this.#getItemSafeSrc(
        this.state.collectionIndex,
        anchorIndex,
      );
      if (!currentSafeSrc) {
        return false;
      }

      if (!c.active) {
        c.anchorIndex = anchorIndex;
        c.trackX = 0;
        c.velocityX = 0;
        c.targetOffsetSlots = 0;
        c.outgoingZoom = outgoingZoom
          ? { ...outgoingZoom, itemIndex: anchorIndex }
          : null;
        this.#populateCarouselSlot(
          c.slots[SLOT_PREV],
          anchorIndex - 1,
          canvasRect,
        );
        this.#populateCarouselSlot(
          c.slots[SLOT_CURRENT],
          anchorIndex,
          canvasRect,
          currentSafeSrc,
        );
        this.#populateCarouselSlot(
          c.slots[SLOT_NEXT],
          anchorIndex + 1,
          canvasRect,
        );
        if (outgoingZoom) {
          c.slots[SLOT_CURRENT].img.style.transform =
            `translate3d(${outgoingZoom.translateX}px, ${outgoingZoom.translateY}px, 0) scale(${outgoingZoom.scale})`;
        }
        c.active = true;
      }

      this.#applyCarouselTrackTransform();
      if (this.#glass) {
        this.#glass.setToneFrozen(true);
      }
      this.nodes.pagerLayer.style.display = 'block';
      // Keep main image visible for one frame while center slot paints.
      const centerImg = c.slots[SLOT_CURRENT].img;
      if (centerImg.complete && centerImg.naturalWidth > 0) {
        this.nodes.transform.style.visibility = 'hidden';
      } else {
        requestAnimationFrame(() => {
          if (this.#carousel.active && this.nodes && this.nodes.transform) {
            this.nodes.transform.style.visibility = 'hidden';
          }
        });
      }
      return true;
    }

    #setDividerClips(prevClip, curClip, nextClip) {
      const c = this.#carousel;
      const next = [prevClip, curClip, nextClip];
      for (let i = 0; i < next.length; i++) {
        if (this.#lastDividerClips[i] !== next[i]) {
          this.#lastDividerClips[i] = next[i];
          c.slots[i].frame.style.clipPath = next[i];
        }
      }
    }

    #applyCarouselDividerClip() {
      const c = this.#carousel;
      if (!c.slots.length || c.frameWidth <= 0) {
        return;
      }
      const collection = this.collections[this.state.collectionIndex];
      const maxIndex = collection ? collection.items.length - 1 : 0;

      // Telegram-style overlapping bar: divider sweeps across both adjacent edges.
      if (c.trackX < 0 && c.anchorIndex < maxIndex) {
        const p = clamp(-c.trackX / c.frameWidth, 0, 1);
        const curRight = (p * PAGING_SPACER_WIDTH).toFixed(FLOAT_PRECISION);
        const nextLeft = ((1 - p) * PAGING_SPACER_WIDTH).toFixed(
          FLOAT_PRECISION,
        );
        this.#setDividerClips(
          '',
          `inset(0px ${curRight}px 0px 0px)`,
          `inset(0px 0px 0px ${nextLeft}px)`,
        );
        return;
      }
      if (c.trackX > 0 && c.anchorIndex > 0) {
        const q = clamp(c.trackX / c.frameWidth, 0, 1);
        const prevRight = ((1 - q) * PAGING_SPACER_WIDTH).toFixed(
          FLOAT_PRECISION,
        );
        const curLeft = (q * PAGING_SPACER_WIDTH).toFixed(FLOAT_PRECISION);
        this.#setDividerClips(
          `inset(0px ${prevRight}px 0px 0px)`,
          `inset(0px 0px 0px ${curLeft}px)`,
          '',
        );
        return;
      }
      this.#setDividerClips('', '', '');
    }

    #applyCarouselTrackTransform() {
      if (this.nodes && this.nodes.pagerTrack) {
        this.nodes.pagerTrack.style.transform = `translate3d(${this.#carousel.trackX}px, 0px, 0)`;
        this.#applyCarouselDividerClip();
        if (this.#glassActive && this.#carousel.active) {
          this.#syncGlassRect(this.renderState, null, this.#carousel.trackX);
        }
      }
    }

    #resizeCarousel(canvasRect) {
      const c = this.#carousel;
      const prevStep = c.step || 1;
      const progress = c.trackX / prevStep;
      this.#positionCarouselSlots(canvasRect);
      c.trackX = progress * c.step;
      c.slots.forEach((slot) => {
        if (slot.index >= 0 && slot.img.complete && slot.img.naturalWidth > 0) {
          this.#applyFittedSizeToImage(slot.img, canvasRect);
        }
      });
      this.#applyCarouselTrackTransform();
    }

    #shiftCarousel(direction) {
      const c = this.#carousel;
      const collection = this.collections[this.state.collectionIndex];
      if (!collection || !collection.items.length) {
        return false;
      }
      const nextAnchor = c.anchorIndex + direction;
      if (nextAnchor < 0 || nextAnchor >= collection.items.length) {
        return false;
      }

      const canvasRect = this.#getCanvasRect();
      if (direction > 0) {
        const recycled = c.slots.shift();
        c.slots.push(recycled);
        c.anchorIndex = nextAnchor;
        c.trackX += c.step;
        c.targetOffsetSlots -= 1;
        this.#populateCarouselSlot(
          c.slots[SLOT_NEXT],
          c.anchorIndex + 1,
          canvasRect,
        );
      } else {
        const recycled = c.slots.pop();
        c.slots.unshift(recycled);
        c.anchorIndex = nextAnchor;
        c.trackX -= c.step;
        c.targetOffsetSlots += 1;
        this.#populateCarouselSlot(
          c.slots[SLOT_PREV],
          c.anchorIndex - 1,
          canvasRect,
        );
      }

      const offsets = [-c.step, 0, c.step];
      c.slots.forEach((slot, i) => {
        slot.frame.style.left = `${offsets[i]}px`;
      });
      this.#applyCarouselTrackTransform();
      this.#prefetchAdjacentItems(c.anchorIndex);
      return true;
    }

    #getDominantCarouselSlot() {
      const c = this.#carousel;
      const collection = this.collections[this.state.collectionIndex];
      const maxIndex = collection ? collection.items.length - 1 : 0;
      const half = c.step * PAGING_DOMINANT_RATIO;
      if (c.trackX <= -half && c.anchorIndex < maxIndex) {
        return {
          slotIndex: SLOT_NEXT,
          offsetPx: c.step,
          itemIndex: c.anchorIndex + 1,
        };
      }
      if (c.trackX >= half && c.anchorIndex > 0) {
        return {
          slotIndex: SLOT_PREV,
          offsetPx: -c.step,
          itemIndex: c.anchorIndex - 1,
        };
      }
      return { slotIndex: SLOT_CURRENT, offsetPx: 0, itemIndex: c.anchorIndex };
    }

    #abortCarouselToAnchor() {
      const c = this.#carousel;
      if (!c.active) {
        return;
      }
      this.#stopPagingSpring();
      const dominant = this.#getDominantCarouselSlot();
      const targetIndex = dominant.itemIndex;
      const preservedZoom =
        c.outgoingZoom && c.outgoingZoom.itemIndex === targetIndex
          ? c.outgoingZoom
          : null;
      this.#syncMainImageToIndex(targetIndex);
      this.#hidePagerLayerNow();
      if (preservedZoom) {
        this.#restoreZoomState(preservedZoom);
      } else {
        this.#resetZoomImmediate();
      }
    }

    #restoreZoomState(zoom) {
      this.state.scale = zoom.scale;
      this.state.translateX = zoom.translateX;
      this.state.translateY = zoom.translateY;
      this.renderState.scale = zoom.scale;
      this.renderState.translateX = zoom.translateX;
      this.renderState.translateY = zoom.translateY;
      this.#applyTransform({ immediate: true });
    }

    #syncMainImageToIndex(itemIndex) {
      const collection = this.collections[this.state.collectionIndex];
      const item = collection && collection.items[itemIndex];
      if (!item || !this.nodes || !this.nodes.imgNode) {
        return;
      }
      this.state.itemIndex = itemIndex;
      this.#setActiveThumbnail(item.el);
      this.#syncUiForIndex(itemIndex);
      const safeSrc = this.#getSafeImageUrl(item.src);
      if (safeSrc) {
        const img = this.nodes.imgNode;
        const applySyncFit = () => {
          if (
            this.#phase !== PHASE.CLOSED &&
            this.#phase !== PHASE.CLOSING &&
            this.nodes
          ) {
            this.#fitImageToViewport();
            this.#applyTransform({ immediate: true });
          }
        };
        img.onload = null;
        img.onerror = null;
        this.#toggleSvgClass(img, safeSrc);
        if (img.getAttribute('src') !== safeSrc) {
          img.onload = () => {
            img.onload = null;
            applySyncFit();
          };
          img.src = safeSrc;
        }
        if (img.complete && img.naturalWidth > 0) {
          img.onload = null;
          applySyncFit();
        }
      }
    }

    #stopPagingSpring() {
      this.#pagingToken += 1;
      if (this.#pagingRafId !== null) {
        cancelAnimationFrame(this.#pagingRafId);
        this.#pagingRafId = null;
      }
      this.#cancelCarouselHide();
    }

    #startPagingSpring() {
      this.#stopPagingSpring();
      const c = this.#carousel;
      const collection = this.collections[this.state.collectionIndex];
      if (!collection || !collection.items.length) {
        this.#hidePagerLayerNow();
        this.#setPhase(PHASE.IDLE);
        return;
      }

      const token = this.#pagingToken;
      this.#setPhase(PHASE.PAGING_SETTLE);
      let lastTime = window.performance.now();

      const step = (now) => {
        if (
          token !== this.#pagingToken ||
          this.#phase !== PHASE.PAGING_SETTLE
        ) {
          return;
        }
        const dt =
          Math.min(Math.max(0, now - lastTime), PAGING_SPRING_MAX_FRAME_MS) /
          MS_PER_SECOND;
        lastTime = now;

        const targetX = -c.targetOffsetSlots * c.step;
        if (prefersReducedMotion()) {
          c.trackX = targetX;
          c.velocityX = 0;
          this.#applyCarouselTrackTransform();
          this.#finalizeCarouselSettle(token);
          return;
        }

        const prevDisp = c.trackX - targetX;
        const accel =
          (-PAGING_SPRING_STIFFNESS * prevDisp -
            PAGING_SPRING_DAMPING * c.velocityX) /
          PAGING_SPRING_MASS;
        c.velocityX += accel * dt;
        c.trackX += c.velocityX * dt;
        const nextDisp = c.trackX - targetX;

        const crossedTarget = prevDisp * nextDisp < 0;
        const settled =
          (Math.abs(nextDisp) <= PAGING_SPRING_POSITION_EPSILON &&
            Math.abs(c.velocityX) <= PAGING_SPRING_VELOCITY_EPSILON) ||
          crossedTarget;

        if (settled) {
          c.trackX = targetX;
          c.velocityX = 0;
          this.#applyCarouselTrackTransform();
          this.#finalizeCarouselSettle(token);
          return;
        }

        this.#applyCarouselTrackTransform();
        this.#pagingRafId = requestAnimationFrame(step);
      };

      this.#pagingRafId = requestAnimationFrame(step);
    }

    #getPreservedZoomForIndex(itemIndex) {
      const zoom = this.#carousel.outgoingZoom;
      return zoom && zoom.itemIndex === itemIndex ? zoom : null;
    }

    #finalizeCarouselSettle(token) {
      this.#pagingRafId = null;
      const c = this.#carousel;
      const collection = this.collections[this.state.collectionIndex];
      if (!collection || !collection.items.length) {
        this.#hidePagerLayerNow();
        this.#setPhase(PHASE.IDLE);
        return;
      }

      const finalIndex = clamp(
        c.anchorIndex + c.targetOffsetSlots,
        0,
        collection.items.length - 1,
      );
      const preservedZoom = this.#getPreservedZoomForIndex(finalIndex);
      const item = collection.items[finalIndex];
      this.state.itemIndex = finalIndex;
      if (item && item.el) {
        this.#setActiveThumbnail(item.el);
      }
      this.#syncUiForIndex(finalIndex);
      this.#prefetchAdjacentItems(finalIndex);

      const safeSrc = item ? this.#getSafeImageUrl(item.src) : null;
      this.#setPhase(PHASE.IDLE);

      if (!safeSrc || !this.nodes || !this.nodes.imgNode) {
        this.#hidePagerLayerNow();
        if (preservedZoom) {
          this.#restoreZoomState(preservedZoom);
        }
        return;
      }
      this.#swapMainImageOnSettle(safeSrc, token, preservedZoom);
    }

    #swapMainImageOnSettle(safeSrc, token, preservedZoom) {
      const c = this.#carousel;
      const mainImg = this.nodes.imgNode;
      let done = false;
      const applySettledTransform = () => {
        this.#fitImageToViewport();
        if (preservedZoom) {
          this.#restoreZoomState(preservedZoom);
        } else {
          this.#applyTransform({ immediate: true });
        }
      };
      const revealMain = (loaded) => {
        if (done || token !== this.#pagingToken || !this.nodes) {
          return;
        }
        done = true;
        this.#cancelCarouselHide();
        if (loaded || (mainImg.complete && mainImg.naturalWidth > 0)) {
          applySettledTransform();
          this.#syncGlassPhoto();
        } else {
          // Keep refit hooked if fallback fired before slow image finished loading.
          mainImg.onload = () => {
            mainImg.onload = null;
            if (token === this.#pagingToken && this.#phase === PHASE.IDLE) {
              applySettledTransform();
              this.#syncGlassPhoto();
            }
          };
        }
        mainImg.style.opacity = '1';
        c.hideRafId = requestAnimationFrame(() => {
          c.hideRafId = null;
          if (token === this.#pagingToken && this.#phase === PHASE.IDLE) {
            this.#hidePagerLayerNow();
          }
        });
      };

      mainImg.onload = null;
      mainImg.onerror = null;
      this.#toggleSvgClass(mainImg, safeSrc);
      if (mainImg.getAttribute('src') === safeSrc && mainImg.complete) {
        revealMain(true);
        return;
      }

      mainImg.onload = () => {
        mainImg.onload = null;
        revealMain(true);
      };
      mainImg.onerror = () => {
        mainImg.onerror = null;
        revealMain(false);
      };
      mainImg.src = safeSrc;
      c.hideTimerId = this.#addTimer(
        () => revealMain(false),
        PAGING_HIDE_FALLBACK_DELAY,
      );
    }

    #canNavigateNow(direction) {
      if (direction !== -1 && direction !== 1) {
        return false;
      }
      return (
        this.#phase !== PHASE.CLOSED &&
        this.#phase !== PHASE.OPENING &&
        this.#phase !== PHASE.CLOSING &&
        !this.calibrationActive
      );
    }

    #retargetActiveCarousel(direction, totalItems) {
      const c = this.#carousel;
      const currentTarget = c.anchorIndex + c.targetOffsetSlots;
      const desiredTarget = clamp(currentTarget + direction, 0, totalItems - 1);
      if (desiredTarget === currentTarget) {
        return;
      }
      const nextOffset = desiredTarget - c.anchorIndex;
      if (nextOffset > 1 || nextOffset < -1) {
        const shiftDir = nextOffset > 1 ? 1 : -1;
        if (this.#shiftCarousel(shiftDir)) {
          // Clamp trackX within one frame so rapid repeats never fly through blank void.
          if (Math.abs(c.trackX) > c.step) {
            c.trackX = Math.sign(c.trackX) * c.step;
            c.velocityX = 0;
            this.#applyCarouselTrackTransform();
          }
          c.targetOffsetSlots = desiredTarget - c.anchorIndex;
        }
      } else {
        c.targetOffsetSlots = nextOffset;
      }
      this.#syncUiForIndex(desiredTarget);
      this.#prefetchAdjacentItems(desiredTarget);
      this.#startPagingSpring();
    }

    #navigateByDirection(direction) {
      if (!this.#canNavigateNow(direction)) {
        return;
      }
      const collection = this.collections[this.state.collectionIndex];
      if (!collection || !collection.items.length) {
        return;
      }
      if (this.#carousel.active) {
        this.#retargetActiveCarousel(direction, collection.items.length);
        return;
      }

      const nextIndex = clamp(
        this.state.itemIndex + direction,
        0,
        collection.items.length - 1,
      );
      if (nextIndex === this.state.itemIndex) {
        return;
      }
      this.#resetZoomImmediate();
      if (!this.#ensureCarouselOpen(this.state.itemIndex)) {
        return;
      }
      this.#carousel.targetOffsetSlots = direction;
      this.#syncUiForIndex(nextIndex);
      this.#prefetchAdjacentItems(nextIndex);
      this.#startPagingSpring();
    }

    // --- Touch Controller (Single Source of Truth for Touch) ---

    #recordTouchVelocity(state, x, timestamp) {
      const samples = state.velocitySamples;
      samples.push({ x, time: timestamp });
      const cutoff = timestamp - PAGING_VELOCITY_WINDOW_MS;
      while (
        samples.length > PAGING_VELOCITY_MIN_SAMPLES &&
        samples[0].time < cutoff
      ) {
        samples.shift();
      }
      while (samples.length > PAGING_VELOCITY_MAX_SAMPLES) {
        samples.shift();
      }
    }

    #estimateTouchVelocity(state, now) {
      const cutoff = now - PAGING_VELOCITY_WINDOW_MS;
      const samples = state.velocitySamples.filter((s) => s.time >= cutoff);
      if (samples.length < PAGING_VELOCITY_MIN_SAMPLES) {
        return 0;
      }
      const last = samples[samples.length - 1];
      let first = samples[0];
      for (let i = samples.length - PAGING_VELOCITY_MIN_SAMPLES; i >= 0; i--) {
        if (last.time - samples[i].time >= PAGING_VELOCITY_MIN_SAMPLE_MS) {
          first = samples[i];
          break;
        }
      }
      const dt = Math.max(1, last.time - first.time);
      return clamp(
        (last.x - first.x) / dt,
        -PAGING_MAX_RELEASE_VELOCITY,
        PAGING_MAX_RELEASE_VELOCITY,
      );
    }

    #findTouchById(touchList, touchId) {
      if (!touchList || !Number.isInteger(touchId)) {
        return null;
      }
      for (let i = 0; i < touchList.length; i++) {
        if (touchList[i] && touchList[i].identifier === touchId) {
          return touchList[i];
        }
      }
      return null;
    }

    #enterTouchPinch(touches) {
      const t1 = touches[0];
      const t2 = touches[1];
      if (!t1 || !t2) {
        return;
      }
      this.#resetTapState();
      this.#getCanvasRect(false);
      let visualChanged = false;
      if (this.#carousel.active) {
        const dominant = this.#getDominantCarouselSlot();
        const visualOffsetX = dominant.offsetPx + this.#carousel.trackX;
        this.#abortCarouselToAnchor();
        if (visualOffsetX !== 0) {
          this.state.translateX += visualOffsetX;
          this.renderState.translateX = this.state.translateX;
          visualChanged = true;
        }
      }
      if (this.#phase === PHASE.SWIPE_CLOSE || this.#swipeReturnAnim) {
        const frame = this.#swipeReturnAnim
          ? {
              x: this.renderState.translateX,
              y: this.renderState.translateY,
              scale: this.#swipeReturnAnim.currentScale,
              bgOpacity: this.#currentSwipeBgOpacity,
              radius: this.#currentSwipeRadius,
            }
          : this.#getCurrentSwipeFrame();
        this.#swipeReturnAnim = null;
        this.#swipeCloseStartX = 0;
        this.#swipeCloseStartY = 0;
        this.#stopRenderLoop();
        this.state.translateX = frame.x;
        this.state.translateY = frame.y;
        this.state.scale = clamp(frame.scale, MIN_PINCH_SCALE, MAX_SCALE);
        this.renderState.translateX = this.state.translateX;
        this.renderState.translateY = this.state.translateY;
        this.renderState.scale = this.state.scale;
        this.#startPinchOverlayFade(frame.bgOpacity, frame.radius);
        visualChanged = true;
      } else if (this.#rafId !== null) {
        this.#stopRenderLoop();
        this.state.scale = this.renderState.scale;
        this.state.translateX = this.renderState.translateX;
        this.state.translateY = this.renderState.translateY;
        visualChanged = true;
      }
      if (visualChanged) {
        this.#applyTransform({ immediate: true });
      }
      this.#isPinching = true;
      this.#setPhase(PHASE.PINCHING);
      this.#setGlassToneFrozen(true);
      this.#touchState = {
        mode: 'pinch',
        id: null,
        pinchDist: Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY),
        midX: (t1.clientX + t2.clientX) * CENTER_OFFSET,
        midY: (t1.clientY + t2.clientY) * CENTER_OFFSET,
        velocitySamples: [],
      };
    }

    #getTouchEdgeFlags() {
      const isZoomed = this.state.scale > MIN_SCALE + ZOOM_IDLE_EPSILON;
      if (!isZoomed) {
        return {
          atLeftEdge: false,
          atRightEdge: false,
          atTopEdge: false,
          atBottomEdge: false,
        };
      }
      const canvasRect = this.#getCanvasRect();
      const limitX = Math.max(
        0,
        (this.state.fittedWidth * this.state.scale - canvasRect.width) *
          CENTER_OFFSET,
      );
      const limitY = Math.max(
        0,
        (this.state.fittedHeight * this.state.scale - canvasRect.height) *
          CENTER_OFFSET,
      );
      return {
        atLeftEdge:
          limitX <= ZOOM_EDGE_EPSILON ||
          this.state.translateX >= limitX - ZOOM_EDGE_EPSILON,
        atRightEdge:
          limitX <= ZOOM_EDGE_EPSILON ||
          this.state.translateX <= -limitX + ZOOM_EDGE_EPSILON,
        atTopEdge:
          limitY <= ZOOM_EDGE_EPSILON ||
          this.state.translateY >= limitY - ZOOM_EDGE_EPSILON,
        atBottomEdge:
          limitY <= ZOOM_EDGE_EPSILON ||
          this.state.translateY <= -limitY + ZOOM_EDGE_EPSILON,
      };
    }

    #initPanSettling(state) {
      state.settlingX =
        Math.abs(this.state.translateX - this.renderState.translateX) >
        CONVERGENCE_TRANSLATE;
      state.settlingY =
        Math.abs(this.state.translateY - this.renderState.translateY) >
        CONVERGENCE_TRANSLATE;
    }

    #isDoubleTapCandidate(touch, now) {
      return Boolean(
        this.#lastTap &&
        now - this.#lastTap.time <= DOUBLE_TAP_MAX_DELAY_MS &&
        Math.hypot(
          touch.clientX - this.#lastTap.x,
          touch.clientY - this.#lastTap.y,
        ) <= DOUBLE_TAP_MAX_DISTANCE_PX,
      );
    }

    #isUiVisible() {
      return Boolean(
        this.nodes &&
        this.nodes.ui &&
        this.nodes.ui.classList.contains(CLASS_UI_VISIBLE),
      );
    }

    #handleTouchStart(e) {
      this.#activeTouchCount = e.touches ? e.touches.length : 0;
      if (
        !this.#canZoomNow() ||
        this.calibrationActive ||
        !e.touches ||
        !e.touches.length
      ) {
        return;
      }
      if (e.touches.length >= TWO_FINGERS) {
        this.#enterTouchPinch(e.touches);
        return;
      }

      const touch = e.touches[0];
      const now = window.performance.now();
      if (this.#phase === PHASE.PAGING_SETTLE) {
        this.#resetTapState();
        this.#stopPagingSpring();
        this.#setPhase(PHASE.PAGING_DRAG);
        this.#touchState = createTouchState(touch, now, {
          mode: 'paging',
          startTrackX: this.#carousel.trackX,
          retakenFromPaging: true,
          velocitySamples: [{ x: this.#carousel.trackX, time: now }],
        });
        return;
      }
      if (this.#phase === PHASE.IDLE && this.#carousel.active) {
        this.#abortCarouselToAnchor();
      }
      if (this.#isDoubleTapCandidate(touch, now)) {
        this.#singleTapTimer = this.#clearTimer(this.#singleTapTimer);
      }
      this.#touchState = createTouchState(
        touch,
        now,
        this.#getTouchEdgeFlags(),
      );
    }

    #snapOutgoingZoomToEdge(toNext) {
      const canvasRect = this.#getCanvasRect();
      const limitX = Math.max(
        0,
        (this.state.fittedWidth * this.state.scale - canvasRect.width) *
          CENTER_OFFSET,
      );
      const edgeX = toNext ? -limitX : limitX;
      // Snap edge-adjacent offset flush so no 1px divider sliver shows.
      const nextTx =
        Math.abs(this.state.translateX - edgeX) <= ZOOM_EDGE_EPSILON
          ? edgeX
          : this.state.translateX;
      this.state.translateX = nextTx;
      this.renderState.translateX = nextTx;
      return {
        scale: this.state.scale,
        translateX: nextTx,
        translateY: this.state.translateY,
      };
    }

    #snapZoomToVerticalEdge(pullingDown) {
      const canvasRect = this.#getCanvasRect();
      const limitY = Math.max(
        0,
        (this.state.fittedHeight * this.state.scale - canvasRect.height) *
          CENTER_OFFSET,
      );
      const edgeY = pullingDown ? limitY : -limitY;
      const nextTy =
        Math.abs(this.state.translateY - edgeY) <= ZOOM_EDGE_EPSILON
          ? edgeY
          : this.state.translateY;
      this.state.translateY = nextTy;
      this.renderState.translateY = nextTy;
    }

    #beginTouchSwipeClose(state) {
      this.#stopHudAnim();
      this.#swipeCloseStartX = this.state.translateX;
      this.#swipeCloseStartY = this.state.translateY;
      state.mode = 'swipe-close';
      this.#setPhase(PHASE.SWIPE_CLOSE);
    }

    #tryStartEdgeSwipeClose(state, dx, dy) {
      if (
        Math.abs(dy) <= Math.abs(dx) ||
        Math.abs(this.state.translateY - this.renderState.translateY) >
          CONVERGENCE_TRANSLATE
      ) {
        return false;
      }
      const canDown = dy > 0 && state.atTopEdge;
      const canUp = dy < 0 && state.atBottomEdge;
      if (!canDown && !canUp) {
        return false;
      }
      this.#snapZoomToVerticalEdge(canDown);
      this.#beginTouchSwipeClose(state);
      return true;
    }

    #tryStartEdgePaging(state, dx, dy) {
      if (
        Math.abs(this.state.translateX - this.renderState.translateX) >
        CONVERGENCE_TRANSLATE
      ) {
        return false;
      }
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);
      if (absDx < absDy * TOUCH_PAGING_HORIZONTAL_INTENT_RATIO) {
        return false;
      }
      const collection = this.collections[this.state.collectionIndex];
      const maxIndex = collection ? collection.items.length - 1 : 0;
      const canNext =
        dx < 0 && state.atRightEdge && this.state.itemIndex < maxIndex;
      const canPrev = dx > 0 && state.atLeftEdge && this.state.itemIndex > 0;
      if (!canNext && !canPrev) {
        return false;
      }
      const outgoingZoom = this.#snapOutgoingZoomToEdge(canNext);
      if (!this.#ensureCarouselOpen(this.state.itemIndex, outgoingZoom)) {
        return false;
      }
      state.mode = 'paging';
      state.startTrackX = this.#carousel.trackX;
      state.velocitySamples = [{ x: 0, time: state.startedAt }];
      this.#setPhase(PHASE.PAGING_DRAG);
      return true;
    }

    #arbitratePendingTouch(state, dx, dy) {
      if (Math.hypot(dx, dy) < GESTURE_DEAD_ZONE_PX) {
        return false;
      }
      this.#resetTapState();
      const isZoomed = this.state.scale > MIN_SCALE + ZOOM_IDLE_EPSILON;
      if (isZoomed) {
        if (this.#tryStartEdgeSwipeClose(state, dx, dy)) {
          return true;
        }
        if (this.#tryStartEdgePaging(state, dx, dy)) {
          return true;
        }
        state.mode = 'pan';
        this.#initPanSettling(state);
        this.#setPhase(PHASE.PANNING);
        this.#setGlassToneFrozen(true);
        return true;
      }

      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);
      if (absDy > absDx) {
        this.#beginTouchSwipeClose(state);
        return true;
      }
      if (absDx >= absDy * TOUCH_PAGING_HORIZONTAL_INTENT_RATIO) {
        if (!this.#ensureCarouselOpen(this.state.itemIndex)) {
          state.mode = 'ignored';
          return false;
        }
        state.mode = 'paging';
        state.startTrackX = this.#carousel.trackX;
        state.velocitySamples = [{ x: 0, time: state.startedAt }];
        this.#setPhase(PHASE.PAGING_DRAG);
        return true;
      }
      state.mode = 'ignored';
      return false;
    }

    #updateTouchPagingDrag(state, touch, now) {
      const c = this.#carousel;
      const collection = this.collections[this.state.collectionIndex];
      const maxIndex = collection ? collection.items.length - 1 : 0;
      const rawTrackX = state.startTrackX + (touch.clientX - state.startX);

      let nextTrackX = rawTrackX;
      if (c.anchorIndex === 0 && rawTrackX > 0) {
        nextTrackX = rawTrackX * PAGING_RUBBER_BAND;
      } else if (c.anchorIndex === maxIndex && rawTrackX < 0) {
        nextTrackX = rawTrackX * PAGING_RUBBER_BAND;
      }
      c.trackX = nextTrackX;

      while (c.trackX <= -c.step && c.anchorIndex < maxIndex) {
        if (!this.#shiftCarousel(1)) {
          break;
        }
        state.startTrackX += c.step;
        this.#syncUiForIndex(c.anchorIndex);
      }
      while (c.trackX >= c.step && c.anchorIndex > 0) {
        if (!this.#shiftCarousel(-1)) {
          break;
        }
        state.startTrackX -= c.step;
        this.#syncUiForIndex(c.anchorIndex);
      }

      this.#applyCarouselTrackTransform();
      this.#recordTouchVelocity(state, c.trackX, now);
    }

    #updateTouchPinch(touches) {
      const state = this.#touchState;
      const t1 = touches[0];
      const t2 = touches[1];
      if (!state || !t1 || !t2) {
        return;
      }
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const midX = (t1.clientX + t2.clientX) * CENTER_OFFSET;
      const midY = (t1.clientY + t2.clientY) * CENTER_OFFSET;
      const panDx = midX - state.midX;
      const panDy = midY - state.midY;

      this.state.translateX += panDx;
      this.state.translateY += panDy;

      if (state.pinchDist > 0 && dist > 0) {
        const factor = dist / state.pinchDist;
        this.#zoomAtPoint(factor, midX, midY);
      } else {
        this.#constrainForActiveZoom(
          this.state.translateX,
          this.state.translateY,
        );
        this.#syncRenderStateImmediate();
      }
      state.pinchDist = dist;
      state.midX = midX;
      state.midY = midY;
    }

    #tryHandoffPanToPaging(state, touch, now, prevTx) {
      if (state.settlingX) {
        return false;
      }
      const stepDx = touch.clientX - state.lastX;
      const stepDy = touch.clientY - state.lastY;
      if (
        Math.abs(stepDx) <
        Math.abs(stepDy) * TOUCH_PAGING_HORIZONTAL_INTENT_RATIO
      ) {
        return false;
      }
      const canvasRect = this.#getCanvasRect();
      const limitX = Math.max(
        0,
        (this.state.fittedWidth * this.state.scale - canvasRect.width) *
          CENTER_OFFSET,
      );
      const collection = this.collections[this.state.collectionIndex];
      const maxIndex = collection ? collection.items.length - 1 : 0;
      const pushRight =
        stepDx < 0 &&
        Math.abs(prevTx - -limitX) <= ZOOM_EDGE_EPSILON &&
        this.state.itemIndex < maxIndex;
      const pushLeft =
        stepDx > 0 &&
        Math.abs(prevTx - limitX) <= ZOOM_EDGE_EPSILON &&
        this.state.itemIndex > 0;
      if (!pushRight && !pushLeft) {
        return false;
      }
      const outgoingZoom = this.#snapOutgoingZoomToEdge(pushRight);
      if (!this.#ensureCarouselOpen(this.state.itemIndex, outgoingZoom)) {
        return false;
      }
      state.mode = 'paging';
      state.startX = touch.clientX;
      state.startTrackX = 0;
      state.velocitySamples = [{ x: 0, time: now }];
      this.#setPhase(PHASE.PAGING_DRAG);
      return true;
    }

    #tryHandoffPanToSwipeClose(state, touch, prevTy) {
      if (state.settlingY) {
        return false;
      }
      const stepDx = touch.clientX - state.lastX;
      const stepDy = touch.clientY - state.lastY;
      if (Math.abs(stepDy) <= Math.abs(stepDx)) {
        return false;
      }
      const canvasRect = this.#getCanvasRect();
      const limitY = Math.max(
        0,
        (this.state.fittedHeight * this.state.scale - canvasRect.height) *
          CENTER_OFFSET,
      );
      const pushDown =
        stepDy > 0 && Math.abs(prevTy - limitY) <= ZOOM_EDGE_EPSILON;
      const pushUp =
        stepDy < 0 && Math.abs(prevTy - -limitY) <= ZOOM_EDGE_EPSILON;
      if (!pushDown && !pushUp) {
        return false;
      }
      this.#snapZoomToVerticalEdge(pushDown);
      this.#beginTouchSwipeClose(state);
      state.startX = touch.clientX;
      state.startY = touch.clientY;
      state.velocityY = 0;
      return true;
    }

    #syncPanRenderState(state) {
      const rs = this.renderState;
      const s = this.state;
      const settlingScale = Math.abs(s.scale - rs.scale) > CONVERGENCE_SCALE;
      if (!state.settlingX && !state.settlingY && !settlingScale) {
        this.#syncRenderStateImmediate();
        return;
      }
      if (state.settlingX) {
        state.settlingX =
          Math.abs(s.translateX - rs.translateX) > CONVERGENCE_TRANSLATE;
      }
      if (!state.settlingX) {
        rs.translateX = s.translateX;
      }
      if (state.settlingY) {
        state.settlingY =
          Math.abs(s.translateY - rs.translateY) > CONVERGENCE_TRANSLATE;
      }
      if (!state.settlingY) {
        rs.translateY = s.translateY;
      }
      if (!settlingScale) {
        rs.scale = s.scale;
      }
      if (state.settlingX || state.settlingY || settlingScale) {
        this.#applyTransform({ immediate: true, source: rs });
        this.#startRenderLoop();
      } else {
        this.#syncRenderStateImmediate();
      }
    }

    #applySingleTouchMove(state, touch, now) {
      if (state.mode === 'paging') {
        this.#updateTouchPagingDrag(state, touch, now);
      } else if (state.mode === 'pan') {
        const prevTx = this.state.translateX;
        const prevTy = this.state.translateY;
        if (this.#tryHandoffPanToPaging(state, touch, now, prevTx)) {
          return;
        }
        if (this.#tryHandoffPanToSwipeClose(state, touch, prevTy)) {
          return;
        }
        this.state.translateX += touch.clientX - state.lastX;
        this.state.translateY += touch.clientY - state.lastY;
        this.#constrainAndSync();
        this.#syncPanRenderState(state);
      } else if (state.mode === 'swipe-close') {
        const stepDx = touch.clientX - state.lastX;
        const stepDy = touch.clientY - state.lastY;
        const dt = now - state.lastTime;
        if (dt > 0) {
          state.velocityY = stepDy / dt;
        }
        const damped = this.#applyFriction(stepDx, stepDy, true);
        this.state.translateX += damped.dx;
        this.state.translateY += damped.dy;
        this.#syncRenderStateImmediate();
      }
    }

    #handleTouchMove(e) {
      this.#activeTouchCount = e.touches ? e.touches.length : 0;
      if (
        !this.#touchState ||
        this.#phase === PHASE.CLOSED ||
        this.#phase === PHASE.CLOSING ||
        this.#phase === PHASE.OPENING
      ) {
        return;
      }
      e.preventDefault();

      if (e.touches && e.touches.length >= TWO_FINGERS) {
        if (this.#touchState.mode !== 'pinch') {
          this.#enterTouchPinch(e.touches);
        }
        this.#updateTouchPinch(e.touches);
        return;
      }

      const state = this.#touchState;
      const touch = this.#findTouchById(e.touches, state.id);
      if (!touch) {
        return;
      }
      const now = window.performance.now();
      const dx = touch.clientX - state.startX;
      const dy = touch.clientY - state.startY;
      const pendingBlocked =
        state.mode === 'pending' && !this.#arbitratePendingTouch(state, dx, dy);
      if (!pendingBlocked) {
        this.#applySingleTouchMove(state, touch, now);
      }

      state.lastX = touch.clientX;
      state.lastY = touch.clientY;
      state.lastTime = now;
    }

    #isFlickCommit(absX, dir, velocityPxPerMs) {
      const sameDir =
        (dir > 0 && velocityPxPerMs < 0) || (dir < 0 && velocityPxPerMs > 0);
      return (
        absX >= PAGING_FLICK_MIN_DISTANCE &&
        sameDir &&
        Math.abs(velocityPxPerMs) >= PAGING_FLICK_VELOCITY
      );
    }

    #shouldCommitDragDirection(trackX, velocityPxPerMs) {
      const step = Math.max(1, this.#carousel.step);
      const absX = Math.abs(trackX);
      if (absX <= 0) {
        return 0;
      }
      const dir = trackX < 0 ? 1 : -1;
      const opposing =
        (dir > 0 && velocityPxPerMs > PAGING_CANCEL_VELOCITY) ||
        (dir < 0 && velocityPxPerMs < -PAGING_CANCEL_VELOCITY);
      if (opposing) {
        return 0;
      }
      const projected = Math.abs(
        trackX + velocityPxPerMs * MS_PER_SECOND * PAGING_PROJECTION_SEC,
      );
      const commit =
        projected >= step * PAGING_COMMIT_PROJECTED_RATIO ||
        absX >= step * PAGING_COMMIT_RATIO ||
        this.#isFlickCommit(absX, dir, velocityPxPerMs);
      return commit ? dir : 0;
    }

    #finishCarouselDrag(state, now) {
      const c = this.#carousel;
      const collection = this.collections[this.state.collectionIndex];
      const maxIndex = collection ? collection.items.length - 1 : 0;
      const velocityPxPerMs = this.#estimateTouchVelocity(state, now);
      c.velocityX = velocityPxPerMs * MS_PER_SECOND;

      const rawOffset = this.#shouldCommitDragDirection(
        c.trackX,
        velocityPxPerMs,
      );
      const offset =
        (rawOffset > 0 && c.anchorIndex < maxIndex) ||
        (rawOffset < 0 && c.anchorIndex > 0)
          ? rawOffset
          : 0;
      c.targetOffsetSlots = offset;
      const targetIndex = clamp(c.anchorIndex + offset, 0, maxIndex);
      this.#syncUiForIndex(targetIndex);
      this.#prefetchAdjacentItems(targetIndex);
      this.#startPagingSpring();
    }

    #finishPinchOrBounceBack() {
      if (this.state.scale < MIN_SCALE) {
        this.state.scale = MIN_SCALE;
        this.state.translateX = 0;
        this.state.translateY = 0;
      } else {
        this.#constrainAndSync();
      }
      this.#startRenderLoop();
      if (this.#phase === PHASE.PINCHING) {
        this.#setPhase(PHASE.IDLE);
      }
      if (!this.#renderActive) {
        this.#setGlassToneFrozen(false);
      }
    }

    #handlePinchDropToOneFinger(state, remaining) {
      this.#isPinching = false;
      if (this.state.scale > MIN_SCALE + ZOOM_IDLE_EPSILON) {
        this.#constrainAndSync();
        this.#setPhase(PHASE.PANNING);
        const nextState = createTouchState(
          remaining,
          window.performance.now(),
          { mode: 'pan', ...this.#getTouchEdgeFlags() },
        );
        this.#initPanSettling(nextState);
        this.#touchState = nextState;
        if (nextState.settlingX || nextState.settlingY) {
          this.#startRenderLoop();
        }
        return;
      }
      this.#finishPinchOrBounceBack();
      this.#touchState = {
        ...state,
        mode: 'ignored',
        id: remaining.identifier,
      };
    }

    #finishSwipeCloseTouch(state) {
      const deltaY = this.state.translateY - this.#swipeCloseStartY;
      const absDy = Math.abs(deltaY);
      const velocityAlongSwipe =
        deltaY > 0 ? state.velocityY : -state.velocityY;
      const shouldClose =
        absDy > SWIPE_DOWN_THRESHOLD ||
        (absDy > SWIPE_CLOSE_MIN_DISTANCE &&
          velocityAlongSwipe > SWIPE_CLOSE_VELOCITY_THRESHOLD);
      if (shouldClose) {
        this.close();
        return;
      }
      this.state.translateX = this.#swipeCloseStartX;
      this.state.translateY = this.#swipeCloseStartY;
      this.#startSwipeReturn();
    }

    #isTapGesture(state, now) {
      return (
        state.mode === 'pending' &&
        !state.retakenFromPaging &&
        now - state.startedAt < TAP_MAX_DURATION_MS &&
        Math.hypot(state.lastX - state.startX, state.lastY - state.startY) <
          GESTURE_DEAD_ZONE_PX
      );
    }

    #handleTouchTap(state, now) {
      const x = state.lastX;
      const y = state.lastY;
      const prev = this.#lastTap;
      const isDoubleTap =
        prev &&
        state.startedAt - prev.time <= DOUBLE_TAP_MAX_DELAY_MS &&
        Math.hypot(x - prev.x, y - prev.y) <= DOUBLE_TAP_MAX_DISTANCE_PX;
      if (isDoubleTap) {
        this.#resetTapState();
        this.#toggleDoubleTapZoom(x, y);
        return;
      }
      this.#lastTap = { time: now, x, y };
      this.#singleTapTimer = this.#clearTimer(this.#singleTapTimer);
      this.#singleTapTimer = this.#addTimer(() => {
        this.#singleTapTimer = null;
        if (this.#phase === PHASE.IDLE) {
          this.#toggleUi();
        }
      }, DOUBLE_TAP_MAX_DELAY_MS);
    }

    #handleTouchEnd(e) {
      this.#activeTouchCount = e.touches ? e.touches.length : 0;
      const state = this.#touchState;
      if (!state) {
        return;
      }
      if (state.mode === 'pinch' && this.#activeTouchCount === 1) {
        this.#handlePinchDropToOneFinger(state, e.touches[0]);
        return;
      }
      if (this.#activeTouchCount > 0) {
        return;
      }

      const now = window.performance.now();
      this.#touchState = null;

      if (state.mode === 'pinch') {
        this.#isPinching = false;
        this.#finishPinchOrBounceBack();
      } else if (state.mode === 'paging') {
        this.#finishCarouselDrag(state, now);
      } else if (state.mode === 'swipe-close') {
        this.#finishSwipeCloseTouch(state);
      } else if (state.mode === 'pan') {
        this.#constrainAndSync();
        this.#setPhase(PHASE.IDLE);
        this.#startRenderLoop();
        if (!this.#renderActive) {
          this.#setGlassToneFrozen(false);
        }
      } else if (this.#isTapGesture(state, now)) {
        this.#handleTouchTap(state, now);
      }
    }

    #handleTouchCancel(e) {
      this.#activeTouchCount = e.touches ? e.touches.length : 0;
      const state = this.#touchState;
      this.#touchState = null;
      this.#isPinching = false;
      this.#resetTapState();

      if (!state) {
        return;
      }
      if (state.mode === 'paging' && this.#carousel.active) {
        this.#carousel.targetOffsetSlots = 0;
        this.#carousel.velocityX = 0;
        this.#syncUiForIndex(this.#carousel.anchorIndex);
        this.#startPagingSpring();
        return;
      }
      if (state.mode === 'swipe-close') {
        this.state.translateX = this.#swipeCloseStartX;
        this.state.translateY = this.#swipeCloseStartY;
        this.#startSwipeReturn();
        return;
      }
      this.#finishPinchOrBounceBack();
      if (this.#carousel.active) {
        this.#abortCarouselToAnchor();
      }
      if (this.#phase !== PHASE.CLOSED && this.#phase !== PHASE.CLOSING) {
        this.#setPhase(PHASE.IDLE);
        if (!this.#renderActive) {
          this.#setGlassToneFrozen(false);
        }
      }
    }

    // --- UI Synchronization ---

    #syncUiForIndex(index) {
      const collection = this.collections[this.state.collectionIndex];
      if (!collection || !collection.items.length || !this.nodes) {
        return;
      }
      const total = collection.items.length;
      const clamped = clamp(Math.trunc(index), 0, total - 1);
      const item = collection.items[clamped];
      const caption = item ? item.caption : '';
      if (this.nodes.counter) {
        this.nodes.counter.textContent = `${clamped + 1} / ${total}`;
      }
      this.#updateCaption(caption);
      this.#updateNavButtons(clamped, total);
      if (this.liveRegion) {
        const suffix = caption ? `: ${caption}` : '';
        this.liveRegion.textContent = `Image ${clamped + 1} of ${total}${suffix}`;
      }
      if (this.#glass && this.state.open) {
        this.#glass.measure();
        if (this.#glassActive && this.#hudAlpha > HUD_ALPHA_EPSILON) {
          this.#glass.renderNow();
        }
      }
    }

    #updateNavButtons(index, total) {
      if (this.nodes.prevBtn) {
        this.nodes.prevBtn.style.display = index > 0 ? '' : 'none';
      }
      if (this.nodes.nextBtn) {
        this.nodes.nextBtn.style.display = index < total - 1 ? '' : 'none';
      }
    }

    #setActiveThumbnail(element) {
      if (this.#activeThumbnail && this.#activeThumbnail !== element) {
        this.#activeThumbnail.style.visibility = '';
      }
      this.#activeThumbnail = element;
      if (
        element &&
        element.style &&
        this.#phase !== PHASE.OPENING &&
        this.#phase !== PHASE.CLOSED
      ) {
        element.style.visibility = 'hidden';
      }
      this.#swipeTargetRadius = this.#readThumbnailRadius(element);
    }

    #readThumbnailRadius(element) {
      if (!element) {
        return SWIPE_THUMBNAIL_RADIUS_FALLBACK;
      }
      const raw = Number.parseFloat(
        window.getComputedStyle(element).borderRadius,
      );
      return Number.isFinite(raw) && raw > 0
        ? raw
        : SWIPE_THUMBNAIL_RADIUS_FALLBACK;
    }

    #updateCaption(text) {
      if (!this.nodes || !this.nodes.caption) {
        return;
      }
      const val = (text || '').trim();
      if (!val) {
        this.nodes.caption.textContent = '';
        this.nodes.caption.classList.add('spot-caption-empty');
        this.nodes.caption.style.display = 'none';
      } else {
        this.nodes.caption.textContent = val;
        this.nodes.caption.classList.remove('spot-caption-empty');
        this.nodes.caption.style.display = '';
      }
    }

    #toggleSvgClass(node, safeSrc) {
      if (/\.svg($|\?)/i.test(safeSrc)) {
        node.classList.add('spot-svg');
      } else {
        node.classList.remove('spot-svg');
      }
    }

    // --- Thumbnail Geometry & Single-Layer Open/Close ---

    #captureThumbnailSnapshot(element) {
      if (!element || typeof element.getBoundingClientRect !== 'function') {
        return null;
      }
      const rect = element.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) {
        return null;
      }
      const style = window.getComputedStyle(element);
      return {
        element,
        rect: {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        },
        borderRadius: style.borderRadius || '0px',
        objectFit: this.#normalizeObjectFit(style.objectFit),
        objectPosition: style.objectPosition || 'center center',
        filter: style.filter && style.filter !== 'none' ? style.filter : '',
      };
    }

    #normalizeObjectFit(value) {
      const fit = String(value || '')
        .trim()
        .toLowerCase();
      if (
        !fit ||
        fit === 'initial' ||
        fit === 'inherit' ||
        fit === 'unset' ||
        fit === 'revert' ||
        fit === 'revert-layer'
      ) {
        return 'fill';
      }
      return fit;
    }

    #parsePositionToken(token, axis) {
      const norm = String(token || '')
        .trim()
        .toLowerCase();
      if (norm === 'center') {
        return CENTER_OFFSET;
      }
      if (axis === 'x') {
        if (norm === 'left') {
          return 0;
        }
        if (norm === 'right') {
          return 1;
        }
      } else {
        if (norm === 'top') {
          return 0;
        }
        if (norm === 'bottom') {
          return 1;
        }
      }
      const pctMatch = norm.match(/^(-?\d*\.?\d+)%$/);
      if (pctMatch) {
        return clamp(Number(pctMatch[1]) / PERCENTAGE, 0, 1);
      }
      return null;
    }

    #resolveSinglePositionBias(token) {
      const x = this.#parsePositionToken(token, 'x');
      const y = this.#parsePositionToken(token, 'y');
      if (x !== null && y === null) {
        return { x, y: CENTER_OFFSET };
      }
      if (y !== null && x === null) {
        return { x: CENTER_OFFSET, y };
      }
      return { x: CENTER_OFFSET, y: CENTER_OFFSET };
    }

    #resolvePositionBias(objectPosition) {
      const tokens = String(objectPosition || 'center center')
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);
      if (tokens.length === 1) {
        return this.#resolveSinglePositionBias(tokens[0]);
      }
      const first = tokens[0] || 'center';
      const second = tokens[1] || 'center';
      const swapped =
        (first === 'top' || first === 'bottom') &&
        ['left', 'right', 'center'].includes(second);
      const xToken = swapped ? second : first;
      const yToken = swapped ? first : second;
      const px = this.#parsePositionToken(xToken, 'x');
      const py = this.#parsePositionToken(yToken, 'y');
      return {
        x: px === null ? CENTER_OFFSET : px,
        y: py === null ? CENTER_OFFSET : py,
      };
    }

    #computeThumbRadiusPx(borderRadius) {
      const parsed = Number.parseFloat(borderRadius || '0');
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    }

    #resolveThumbGeometry(rect, canvasRect, snapshot) {
      const baseW = Math.max(1, this.state.fittedWidth);
      const baseH = Math.max(1, this.state.fittedHeight);
      const dx =
        rect.left +
        rect.width * CENTER_OFFSET -
        (canvasRect.left + canvasRect.width * CENTER_OFFSET);
      const dy =
        rect.top +
        rect.height * CENTER_OFFSET -
        (canvasRect.top + canvasRect.height * CENTER_OFFSET);

      const thumbRatio = rect.width / Math.max(1, rect.height);
      const imgRatio = baseW / baseH;
      const ratiosMatch =
        Math.abs(thumbRatio - imgRatio) / imgRatio <= ASPECT_RATIO_EPSILON;
      const radiusPx = this.#computeThumbRadiusPx(
        snapshot && snapshot.borderRadius,
      );

      if (ratiosMatch) {
        const s = rect.width / baseW;
        return {
          dx,
          dy,
          scaleX: s > 0 ? s : 1,
          scaleY: rect.height / baseH > 0 ? rect.height / baseH : 1,
          clip: null,
          radiusPx,
        };
      }

      const fit = snapshot ? snapshot.objectFit : 'cover';
      const pos = snapshot ? snapshot.objectPosition : 'center center';
      const scaleW = rect.width / baseW;
      const scaleH = rect.height / baseH;
      let scaleX = scaleW;
      let scaleY = scaleH;
      let clip = null;

      if (fit === 'cover') {
        const uniform = Math.max(scaleW, scaleH);
        scaleX = uniform;
        scaleY = uniform;
        const overflowX = Math.max(0, baseW * uniform - rect.width);
        const overflowY = Math.max(0, baseH * uniform - rect.height);
        const bias = this.#resolvePositionBias(pos);
        const cropLeft = overflowX * bias.x;
        const cropTop = overflowY * bias.y;
        clip = {
          top: (cropTop / uniform / baseH) * PERCENTAGE,
          right: ((overflowX - cropLeft) / uniform / baseW) * PERCENTAGE,
          bottom: ((overflowY - cropTop) / uniform / baseH) * PERCENTAGE,
          left: (cropLeft / uniform / baseW) * PERCENTAGE,
        };
      } else if (fit === 'contain' || fit === 'scale-down') {
        const contain = Math.min(scaleW, scaleH);
        scaleX = fit === 'scale-down' ? Math.min(1, contain) : contain;
        scaleY = scaleX;
      } else if (fit === 'none') {
        scaleX = 1;
        scaleY = 1;
      }

      return { dx, dy, scaleX, scaleY, clip, radiusPx };
    }

    #formatClipInset(clip, radiusPx, scaleX, scaleY) {
      if (!clip) {
        return '';
      }
      const minScale = Math.max(SCALE_EPSILON, Math.min(scaleX, scaleY));
      const r = radiusPx / minScale;
      const roundPart = r > 0 ? ` round ${r.toFixed(FLOAT_PRECISION)}px` : '';
      return `inset(${clip.top.toFixed(FLOAT_PRECISION)}% ${clip.right.toFixed(FLOAT_PRECISION)}% ${clip.bottom.toFixed(FLOAT_PRECISION)}% ${clip.left.toFixed(FLOAT_PRECISION)}%${roundPart})`;
    }

    #resolveFrameShape(geom) {
      if (geom.clip) {
        return {
          clipPath: this.#formatClipInset(
            geom.clip,
            geom.radiusPx,
            geom.scaleX,
            geom.scaleY,
          ),
          borderRadius: '',
        };
      }
      if (geom.radiusPx > 0) {
        const minScale = Math.max(
          SCALE_EPSILON,
          Math.min(geom.scaleX, geom.scaleY),
        );
        return {
          clipPath: '',
          borderRadius: `${(geom.radiusPx / minScale).toFixed(FLOAT_PRECISION)}px`,
        };
      }
      return { clipPath: '', borderRadius: '' };
    }

    #setStyle(style, prop, value) {
      if (style[prop] !== value) {
        style[prop] = value;
      }
    }

    #applySingleLayerFrame(geom, bgOpacity, imgOpacity) {
      const transform = this.nodes && this.nodes.transform;
      const img = this.nodes && this.nodes.imgNode;
      if (!transform || !img) {
        return;
      }
      transform.style.transition = 'none';
      transform.style.transform = `translate3d(${geom.dx}px, ${geom.dy}px, 0) scale(${geom.scaleX}, ${geom.scaleY})`;
      img.style.transition = 'none';
      this.#setStyle(img.style, 'transform', '');
      const shape = this.#resolveFrameShape(geom);
      this.#setStyle(img.style, 'clipPath', shape.clipPath);
      this.#setStyle(img.style, 'borderRadius', shape.borderRadius);
      this.#setStyle(img.style, 'opacity', String(imgOpacity));
      if (this.nodes.bg) {
        const nextBgOpacity = String(bgOpacity);
        if (this.nodes.bg.style.opacity !== nextBgOpacity) {
          this.nodes.bg.style.transition = 'none';
          this.nodes.bg.style.opacity = nextBgOpacity;
        }
      }
    }

    #isRectVisibleInViewport(rect) {
      const vw = window.innerWidth || document.documentElement.clientWidth || 0;
      const vh =
        window.innerHeight || document.documentElement.clientHeight || 0;
      return (
        rect &&
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom > 0 &&
        rect.top < vh &&
        rect.right > 0 &&
        rect.left < vw
      );
    }

    #startOpenTransition(snapshot) {
      const img = this.nodes && this.nodes.imgNode;
      if (!img || !this.nodes.transform) {
        this.#setPhase(PHASE.IDLE);
        this.#showUi();
        return;
      }

      const token = ++this.#transitionToken;
      const canvasRect = this.#getCanvasRect();
      const startGeom = snapshot
        ? this.#resolveThumbGeometry(snapshot.rect, canvasRect, snapshot)
        : {
            dx: 0,
            dy: 0,
            scaleX: CLOSE_FALLBACK_SCALE,
            scaleY: CLOSE_FALLBACK_SCALE,
            clip: null,
            radiusPx: 0,
          };

      const zeroClip = startGeom.clip
        ? { top: 0, right: 0, bottom: 0, left: 0 }
        : null;
      const duration = prefersReducedMotion()
        ? 0
        : SHARED_ELEMENT_TRANSITION_DURATION;
      const startTime = window.performance.now();

      const applyProgress = (eased) => {
        const current = {
          dx: lerp(startGeom.dx, 0, eased),
          dy: lerp(startGeom.dy, 0, eased),
          scaleX: lerp(startGeom.scaleX, 1, eased),
          scaleY: lerp(startGeom.scaleY, 1, eased),
          radiusPx: lerp(startGeom.radiusPx, 0, eased),
          clip: zeroClip
            ? {
                top: lerp(startGeom.clip.top, 0, eased),
                right: lerp(startGeom.clip.right, 0, eased),
                bottom: lerp(startGeom.clip.bottom, 0, eased),
                left: lerp(startGeom.clip.left, 0, eased),
              }
            : null,
        };
        const bgOpacity = snapshot ? eased : eased;
        const imgOpacity = snapshot ? 1 : eased;
        this.#openAnimState = { ...current, bgOpacity, imgOpacity };
        this.#applySingleLayerFrame(current, bgOpacity, imgOpacity);
      };

      const finish = () => {
        this.#transitionRafId = null;
        this.#openAnimState = null;
        this.#openUiFallbackTimer = this.#clearTimer(this.#openUiFallbackTimer);
        if (token !== this.#transitionToken || this.#phase !== PHASE.OPENING) {
          return;
        }
        this.#applySingleLayerFrame(
          { dx: 0, dy: 0, scaleX: 1, scaleY: 1, clip: null, radiusPx: 0 },
          1,
          1,
        );
        if (this.nodes.bg) {
          this.nodes.bg.style.transition = '';
        }
        this.#openThumbnailSnapshot = null;
        this.#setPhase(PHASE.IDLE);
        this.#applyTransform({ immediate: true });
        this.#syncGlassPhoto();
        this.#showUi();
      };

      if (duration <= 0) {
        this.#syncBodyBg(true, 0);
        finish();
        return;
      }

      this.#syncBodyBg(true, duration);
      applyProgress(0);
      if (snapshot && snapshot.element && snapshot.element.style) {
        snapshot.element.style.visibility = 'hidden';
      }
      const tick = (now) => {
        if (token !== this.#transitionToken || this.#phase !== PHASE.OPENING) {
          return;
        }
        const t = clamp((now - startTime) / duration, 0, 1);
        applyProgress(evalSharedBezier(t));
        if (t >= 1) {
          finish();
          return;
        }
        this.#transitionRafId = requestAnimationFrame(tick);
      };
      this.#transitionRafId = requestAnimationFrame(tick);
    }

    #captureCloseStartState() {
      if (this.#carousel.active) {
        const dominant = this.#getDominantCarouselSlot();
        const preservedZoom = this.#getPreservedZoomForIndex(
          dominant.itemIndex,
        );
        const startX = dominant.offsetPx + this.#carousel.trackX;
        this.#syncMainImageToIndex(dominant.itemIndex);
        this.#hidePagerLayerNow();
        return {
          dx: startX + (preservedZoom ? preservedZoom.translateX : 0),
          dy: preservedZoom ? preservedZoom.translateY : 0,
          scaleX: preservedZoom ? preservedZoom.scale : 1,
          scaleY: preservedZoom ? preservedZoom.scale : 1,
          clip: null,
          radiusPx: 0,
          bgOpacity: 1,
          imgOpacity: 1,
        };
      }
      if (this.#phase === PHASE.OPENING) {
        return this.#openAnimState
          ? { ...this.#openAnimState }
          : {
              dx: 0,
              dy: 0,
              scaleX: 1,
              scaleY: 1,
              clip: null,
              radiusPx: 0,
              bgOpacity: 1,
              imgOpacity: 0,
            };
      }
      if (this.#swipeReturnAnim) {
        return {
          dx: this.renderState.translateX,
          dy: this.renderState.translateY,
          scaleX: this.#swipeReturnAnim.currentScale,
          scaleY: this.#swipeReturnAnim.currentScale,
          clip: null,
          radiusPx: this.#currentSwipeRadius,
          bgOpacity: this.#currentSwipeBgOpacity,
          imgOpacity: 1,
        };
      }
      if (this.#phase === PHASE.SWIPE_CLOSE) {
        const frame = this.#getCurrentSwipeFrame();
        return {
          dx: frame.x,
          dy: frame.y,
          scaleX: frame.scale,
          scaleY: frame.scale,
          clip: null,
          radiusPx: frame.radius,
          bgOpacity: frame.bgOpacity,
          imgOpacity: 1,
        };
      }
      return {
        dx: this.renderState.translateX,
        dy: this.renderState.translateY,
        scaleX: this.renderState.scale,
        scaleY: this.renderState.scale,
        clip: null,
        radiusPx: 0,
        bgOpacity: 1,
        imgOpacity: 1,
      };
    }

    #interpolateCloseFrame(start, targetGeom, eased, isVisible) {
      if (!isVisible) {
        return {
          geom: {
            dx: start.dx,
            dy: start.dy,
            scaleX: lerp(
              start.scaleX,
              start.scaleX * CLOSE_FALLBACK_SCALE,
              eased,
            ),
            scaleY: lerp(
              start.scaleY,
              start.scaleY * CLOSE_FALLBACK_SCALE,
              eased,
            ),
            clip: null,
            radiusPx: start.radiusPx,
          },
          bgOpacity: lerp(start.bgOpacity, 0, eased),
          imgOpacity: lerp(start.imgOpacity, 0, eased),
        };
      }
      const hasClip = Boolean(targetGeom.clip);
      const fromClip = start.clip || { top: 0, right: 0, bottom: 0, left: 0 };
      return {
        geom: {
          dx: lerp(start.dx, targetGeom.dx, eased),
          dy: lerp(start.dy, targetGeom.dy, eased),
          scaleX: lerp(start.scaleX, targetGeom.scaleX, eased),
          scaleY: lerp(start.scaleY, targetGeom.scaleY, eased),
          radiusPx: lerp(start.radiusPx, targetGeom.radiusPx, eased),
          clip: hasClip
            ? {
                top: lerp(fromClip.top, targetGeom.clip.top, eased),
                right: lerp(fromClip.right, targetGeom.clip.right, eased),
                bottom: lerp(fromClip.bottom, targetGeom.clip.bottom, eased),
                left: lerp(fromClip.left, targetGeom.clip.left, eased),
              }
            : null,
        },
        bgOpacity: lerp(start.bgOpacity, 0, eased),
        imgOpacity: 1,
      };
    }

    #startCloseAnimation(start, item, overlay, lastFocused) {
      const target = item && item.el;
      const snapshot = target ? this.#captureThumbnailSnapshot(target) : null;
      const token = ++this.#transitionToken;
      const duration = prefersReducedMotion()
        ? 0
        : SHARED_ELEMENT_TRANSITION_DURATION;
      const startTime = window.performance.now();

      const complete = () => {
        this.#transitionRafId = null;
        if (token !== this.#transitionToken) {
          return;
        }
        this.#finishClose(overlay, lastFocused);
      };

      if (duration <= 0) {
        this.#syncBodyBg(false, 0);
        complete();
        return;
      }

      this.#syncBodyBg(false, duration);

      const targetRect =
        target && typeof target.getBoundingClientRect === 'function'
          ? target.getBoundingClientRect()
          : null;
      const targetVisible = this.#isRectVisibleInViewport(targetRect);
      const targetGeom = targetVisible
        ? this.#resolveThumbGeometry(
            targetRect,
            this.#getCanvasRect(false),
            snapshot,
          )
        : null;

      const tick = (now) => {
        if (token !== this.#transitionToken || this.#phase !== PHASE.CLOSING) {
          return;
        }
        const t = clamp((now - startTime) / duration, 0, 1);
        const eased = evalSharedBezier(t);
        const frame = this.#interpolateCloseFrame(
          start,
          targetGeom,
          eased,
          targetVisible,
        );
        this.#applySingleLayerFrame(
          frame.geom,
          frame.bgOpacity,
          frame.imgOpacity,
        );

        if (t >= 1) {
          complete();
          return;
        }
        this.#transitionRafId = requestAnimationFrame(tick);
      };

      this.#transitionRafId = requestAnimationFrame(tick);
    }

    // --- Open / Close Lifecycle ---

    openCollection(collectionIndex, itemIndex = 0) {
      if (
        this.#lastSwipeCloseTime &&
        window.performance.now() - this.#lastSwipeCloseTime < CLOSE_DELAY
      ) {
        return;
      }
      const safeCollectionIndex =
        this.#sanitizeCollectionIndex(collectionIndex);
      const safeItemIndex = this.#sanitizeCollectionIndex(itemIndex);
      if (safeCollectionIndex === null) {
        this._reportError(
          'openCollection.collectionIndex',
          new TypeError('collectionIndex must be a non-negative integer'),
        );
        return;
      }
      if (safeItemIndex === null) {
        this._reportError(
          'openCollection.itemIndex',
          new TypeError('itemIndex must be a non-negative integer'),
        );
        return;
      }
      const collection = this.collections[safeCollectionIndex];
      if (!collection) {
        return;
      }
      if (!collection.scanned) {
        this.scanContainer(collection.container);
      }
      if (!collection.items[safeItemIndex]) {
        return;
      }

      this.#cancelActiveMotion();
      this.#closeCleanupToken += 1;
      this.#resetInteractionPointers();
      this.#resetWheelGesture();
      this.#hidePagerLayerNow();
      this.#pagingPrefetchCache.clear();
      this.#pagingPrefetchInFlight.clear();

      const item = collection.items[safeItemIndex];
      this.#openThumbnailSnapshot = this.#captureThumbnailSnapshot(item.el);
      this.state.collectionIndex = safeCollectionIndex;
      this.state.itemIndex = safeItemIndex;
      this.#activeThumbnail = item.el;
      this.#hideUi();
      this.#setPhase(PHASE.OPENING);

      this.#showOverlay();
      this.#checkCalibration();
      this.#loadItem();
    }

    #showOverlay() {
      // Keep backdrop transparent until open animation drives it to 1.
      if (this.nodes && this.nodes.bg) {
        this.nodes.bg.style.transition = 'none';
        this.nodes.bg.style.opacity = '0';
      }
      this.overlay.style.display = 'block';
      this.overlay.setAttribute('aria-hidden', 'false');
      this.#lastFocused = document.activeElement;
      document.documentElement.style.overflow = 'hidden';
      this.#setUiElementsVisibility('');
      const glass = this.#ensureGlass();
      if (glass) {
        this.#resizeGlass();
        glass.setActive(true);
        glass.setHud(0, 0, 0, HUD_SLIDE_PX);
        if (this.#glassActive) {
          this.#applyHudVisuals(0);
        }
      }

      requestAnimationFrame(() => {
        if (!this.overlay || this.#phase === PHASE.CLOSED) {
          return;
        }
        this.overlay.classList.add(CLASS_OPEN);
        focusWithoutScroll(this.nodes && this.nodes.shell);
        this.#openUiFallbackTimer = this.#clearTimer(this.#openUiFallbackTimer);
        this.#openUiFallbackTimer = this.#addTimer(() => {
          this.#openUiFallbackTimer = null;
          if (
            this.#phase === PHASE.IDLE &&
            this.nodes &&
            this.nodes.ui.classList.contains(CLASS_UI_HIDDEN)
          ) {
            this.#showUi();
          }
        }, SHARED_ELEMENT_TRANSITION_DURATION);
      });
    }

    close() {
      if (this.#phase === PHASE.CLOSED || this.#phase === PHASE.CLOSING) {
        return;
      }
      const overlay = this.overlay;
      const lastFocused = this.#lastFocused;
      const wasClosedViaSwipe =
        this.#phase === PHASE.SWIPE_CLOSE || this.#trackpadSwipeToClose;

      // Capture visual state before cancelling motion or clearing carousel.
      const startState = this.#captureCloseStartState();
      // Read item after capture because an active carousel may switch dominant index.
      const item = this.#getCollectionItem(
        this.state.collectionIndex,
        this.state.itemIndex,
      );

      this.#cancelActiveMotion();
      this.#closeCleanupToken += 1;
      this.#resetInteractionPointers();
      this.#resetWheelGesture();
      this.#uiHideTimer = this.#clearTimer(this.#uiHideTimer);
      this.#wheelMode = null;

      if (wasClosedViaSwipe) {
        this.#lastSwipeCloseTime = window.performance.now();
        this.#blockInertialScrolling();
      }
      this.#exitFullscreen();
      this.#resetCalibrationState();
      this.#setPhase(PHASE.CLOSING);
      this.#setUiElementsVisibility('hidden');
      this.#hideUi(true);
      if (this.#glass) {
        this.#glass.setActive(false);
      }

      this.#startCloseAnimation(startState, item, overlay, lastFocused);
    }

    #tryUnlockDocumentOverflow() {
      if (this.#phase === PHASE.CLOSED && !this.#inertiaBlockActive) {
        document.documentElement.style.overflow = '';
      }
    }

    #blurActiveInside(overlay) {
      const active = document.activeElement;
      if (
        overlay &&
        active &&
        typeof overlay.contains === 'function' &&
        overlay.contains(active) &&
        typeof active.blur === 'function'
      ) {
        active.blur();
      }
    }

    #finishClose(overlay, lastFocused) {
      const closeToken = ++this.#closeCleanupToken;
      this.#setPhase(PHASE.CLOSED);
      this.#tryUnlockDocumentOverflow();

      // Reveal static thumbnail before hiding overlay so no blank frame appears.
      if (this.#activeThumbnail) {
        this.#activeThumbnail.style.visibility = '';
        this.#activeThumbnail = null;
      }

      requestAnimationFrame(() => {
        if (
          closeToken !== this.#closeCleanupToken ||
          this.#phase !== PHASE.CLOSED
        ) {
          return;
        }
        if (overlay) {
          this.#blurActiveInside(overlay);
          overlay.classList.remove(CLASS_OPEN);
          overlay.setAttribute('aria-hidden', 'true');
          overlay.style.display = 'none';
        }
        if (this.nodes && this.nodes.transform) {
          this.nodes.transform.style.transition = '';
          this.nodes.transform.style.transform = '';
          this.nodes.transform.style.visibility = '';
        }
        if (this.nodes && this.nodes.imgNode) {
          this.nodes.imgNode.style.transition = '';
          this.nodes.imgNode.style.borderRadius = '';
          this.nodes.imgNode.style.width = '';
          this.nodes.imgNode.style.height = '';
          this.nodes.imgNode.style.transform = '';
          this.nodes.imgNode.style.clipPath = '';
          this.nodes.imgNode.style.opacity = '';
        }
        if (this.nodes && this.nodes.bg) {
          this.nodes.bg.style.transition = '';
          this.nodes.bg.style.opacity = '';
        }
        this.#restoreBodyBg();
        this.#setUiElementsVisibility('');
        this.#resetNodeOpacities();
        this.#openThumbnailSnapshot = null;
        if (this.#glass) {
          this.#glass.setActive(false);
        }
      });

      focusWithoutScroll(lastFocused);
    }

    #blockInertialScrolling() {
      document.documentElement.style.overflow = 'hidden';
      if (this.#inertiaCleanup) {
        this.#inertiaCleanup();
      }
      this.#inertiaBlockActive = true;
      let scrollTimer = null;
      const startedAt = window.performance.now();

      const blockScroll = (e) => {
        e.preventDefault();
        if (scrollTimer) {
          clearTimeout(scrollTimer);
        }
        if (
          window.performance.now() - startedAt >
          CLOSE_SCROLL_LOCK_MAX_DURATION
        ) {
          cleanup();
          return;
        }
        scrollTimer = setTimeout(cleanup, CLOSE_SCROLL_LOCK_IDLE_DELAY);
      };

      const cleanup = () => {
        window.removeEventListener('wheel', blockScroll, { passive: false });
        if (scrollTimer) {
          clearTimeout(scrollTimer);
          scrollTimer = null;
        }
        this.#inertiaBlockActive = false;
        this.#inertiaCleanup = null;
        this.#tryUnlockDocumentOverflow();
      };

      this.#inertiaCleanup = cleanup;
      window.addEventListener('wheel', blockScroll, { passive: false });
      scrollTimer = setTimeout(cleanup, CLOSE_SCROLL_LOCK_IDLE_DELAY);
    }

    #resetCalibrationState() {
      if (this.#pendingCalibrationListener) {
        window.removeEventListener('wheel', this.#pendingCalibrationListener);
        this.#pendingCalibrationListener = null;
      }
      if (this.calibrationActive && this.nodes && this.nodes.calibration) {
        this.#cleanupCalibrationHandlers();
        this.#removeCalibrationNodes();
        this.calibrationActive = false;
        this.calibrationSource = null;
      }
    }

    prev() {
      this.#navigateByDirection(-1);
    }

    next() {
      this.#navigateByDirection(1);
    }

    #loadItem() {
      const collection = this.collections[this.state.collectionIndex];
      if (!collection) {
        return;
      }
      const item = collection.items[this.state.itemIndex];
      if (!item) {
        return;
      }

      this.#setActiveThumbnail(item.el);
      this.#resetRenderState();
      this.#syncUiForIndex(this.state.itemIndex);

      const safeSrc = this.#getSafeImageUrl(item.src);
      if (!safeSrc) {
        this.#updateCaption('Invalid image URL');
        if (this.nodes.bg) {
          this.nodes.bg.style.opacity = '1';
        }
        this.#syncBodyBg(true, 0);
        this.#setPhase(PHASE.IDLE);
        this.#showUi();
        this.#announce('Invalid image URL blocked for safety.');
        return;
      }

      const img = this.nodes.imgNode;
      img.onload = null;
      img.onerror = null;
      img.style.opacity = '0';
      this.#toggleSvgClass(img, safeSrc);

      img.onload = () => {
        img.onload = null;
        requestAnimationFrame(() => {
          if (this.#phase !== PHASE.OPENING) {
            return;
          }
          this.#fitImageToViewport();
          this.#startOpenTransition(this.#openThumbnailSnapshot);
          this.#prefetchAdjacentItems(this.state.itemIndex);
        });
      };

      img.onerror = () => {
        img.onerror = null;
        this.#updateCaption('Failed to load image');
        img.style.opacity = '1';
        if (this.nodes.bg) {
          this.nodes.bg.style.opacity = '1';
        }
        this.#syncBodyBg(true, 0);
        this.#setPhase(PHASE.IDLE);
        this.#showUi();
      };

      img.src = safeSrc;
      if (
        img.complete &&
        img.naturalWidth > 0 &&
        typeof img.onload === 'function'
      ) {
        img.onload();
      }
    }

    // --- Render Loop, Zoom & Pan ---

    #resetRenderState() {
      this.state.scale = MIN_SCALE;
      this.state.baseScale = MIN_SCALE;
      this.state.translateX = 0;
      this.state.translateY = 0;
      this.renderState.scale = MIN_SCALE;
      this.renderState.translateX = 0;
      this.renderState.translateY = 0;
      this.#swipeReturnAnim = null;
      this.#cancelSwipeFade();
      this.#currentSwipeRadius = 0;
      this.#currentSwipeBgOpacity = 1;
      this.#swipeUiFactor = 1;
      this.#lastSwipeUiOpacity = '';
      this.#lastSwipeBgOpacity = '';
      this.#lastSwipeRadius = '';
      this.#stopRenderLoop();
      this.#resetNodeOpacities();
      if (this.#phase === PHASE.OPENING && this.nodes && this.nodes.bg) {
        this.nodes.bg.style.transition = 'none';
        this.nodes.bg.style.opacity = '0';
      }
    }

    #resetZoomImmediate() {
      this.state.scale = MIN_SCALE;
      this.state.translateX = 0;
      this.state.translateY = 0;
      this.renderState.scale = MIN_SCALE;
      this.renderState.translateX = 0;
      this.renderState.translateY = 0;
      this.#renderActive = false;
      if (this.#rafId !== null) {
        cancelAnimationFrame(this.#rafId);
        this.#rafId = null;
      }
      this.#applyTransform({ immediate: true });
    }

    #resetNodeOpacities() {
      (this.#fadeableNodesCache || []).forEach((node) => {
        if (node) {
          node.style.opacity = '';
        }
      });
    }

    #startRenderLoop() {
      if (this.#rafId !== null) {
        return;
      }
      this.#renderActive = true;
      this.#lastRenderTime = window.performance.now();
      this.#renderLoop();
    }

    #releaseHudSuppressionIfIdle() {
      if (!this.#renderActive && this.#phase === PHASE.IDLE) {
        this.#setGlassToneFrozen(false);
      }
    }

    #renderLoop() {
      if (!this.#renderActive || !this.state.open) {
        this.#rafId = null;
        return;
      }
      const now = window.performance.now();
      if (this.#swipeReturnAnim) {
        this.#stepSwipeReturn(now);
        return;
      }
      const dt =
        Math.min(now - (this.#lastRenderTime || now), MAX_FRAME_DT) /
        MS_PER_SECOND;
      this.#lastRenderTime = now;

      const { scale, translateX, translateY } = this.state;
      const rs = this.renderState;
      const f = 1 - Math.exp(-LERP_DECAY * dt);
      rs.scale += (scale - rs.scale) * f;
      rs.translateX += (translateX - rs.translateX) * f;
      rs.translateY += (translateY - rs.translateY) * f;

      if (
        Math.abs(scale - rs.scale) < CONVERGENCE_SCALE &&
        Math.abs(translateX - rs.translateX) < CONVERGENCE_TRANSLATE &&
        Math.abs(translateY - rs.translateY) < CONVERGENCE_TRANSLATE
      ) {
        rs.scale = scale;
        rs.translateX = translateX;
        rs.translateY = translateY;
        this.#renderActive = false;
      }

      if (this.nodes && this.nodes.transform) {
        this.#setStyle(this.nodes.transform.style, 'transition', 'none');
        this.#setStyle(
          this.nodes.transform.style,
          'transform',
          `translate3d(${rs.translateX}px, ${rs.translateY}px, 0) scale(${rs.scale})`,
        );
        this.#syncGlassRect(rs);
        this.#updateZoomDisplay(rs.scale);
        this.#updateSwipeVisuals(rs.translateY);
        this.#updateCursor(rs);
      }

      this.#releaseHudSuppressionIfIdle();

      this.#rafId = this.#renderActive
        ? requestAnimationFrame(() => this.#renderLoop())
        : null;
    }

    #updateCursor(rs) {
      if (!this.nodes || !this.nodes.imgNode) {
        return;
      }
      const zoomed =
        rs.scale > MIN_SCALE + ZOOM_IDLE_EPSILON ||
        Math.abs(rs.translateX) > 1 ||
        Math.abs(rs.translateY) > 1;
      const nextCursor = zoomed ? 'grab' : 'default';
      if (nextCursor !== this.#lastCursor) {
        this.#lastCursor = nextCursor;
        this.nodes.imgNode.style.cursor = nextCursor;
      }
    }

    #getCurrentSwipeFrame() {
      const absY = Math.abs(
        this.renderState.translateY - this.#swipeCloseStartY,
      );
      const morphProgress = Math.min(
        1,
        absY / (SWIPE_DOWN_THRESHOLD * SWIPE_CLOSE_TRIGGER_MULTIPLIER),
      );
      const maxScaleRed =
        SWIPE_SCALE_REDUCTION_BASE * SWIPE_CLOSE_TRIGGER_MULTIPLIER;
      const scaleOffset = Math.max(0, 1 - morphProgress * maxScaleRed);
      return {
        x: this.renderState.translateX,
        y: this.renderState.translateY,
        scale: this.renderState.scale * scaleOffset,
        bgOpacity: this.#currentSwipeBgOpacity,
        radius: this.#currentSwipeRadius,
      };
    }

    #setSwipeRadius(radius, effectiveScale) {
      if (!this.nodes || !this.nodes.imgNode) {
        return;
      }
      const safeScale = Math.max(SCALE_EPSILON, effectiveScale);
      const nextRadius =
        radius > SWIPE_RADIUS_EPSILON
          ? `${(radius / safeScale).toFixed(SWIPE_RADIUS_PRECISION)}px`
          : '';
      if (nextRadius !== this.#lastSwipeRadius) {
        this.#lastSwipeRadius = nextRadius;
        this.nodes.imgNode.style.borderRadius = nextRadius;
      }
    }

    #applySwipeUiFactor(factor) {
      this.#swipeUiFactor = clamp(factor, 0, 1);
      if (this.#glassActive) {
        this.#applyHudVisuals(this.#hudAlpha, 1);
        return;
      }
      const uiOpacityStr = String(this.#swipeUiFactor);
      (this.#fadeableNodesCache || []).forEach((node) => {
        if (node && node !== this.nodes.bg) {
          node.style.opacity = uiOpacityStr;
        }
      });
    }

    #syncPageBgOpacity(bgOpacity) {
      if (!this.#bodyBgActive || !this.#usePageBg || !document.body) {
        return;
      }
      if (document.body.classList) {
        document.body.classList.remove(CLASS_PAGE_ANIM);
      }
      this.#setPageOpacityVar(
        document.body,
        String(clamp(1 - bgOpacity, 0, 1)),
      );
    }

    #applySwipeOverlayValues(bgOpacity, radius, effectiveScale, uiOpacity) {
      this.#currentSwipeBgOpacity = bgOpacity;
      this.#currentSwipeRadius = radius;
      if (uiOpacity !== null) {
        const uiOpacityStr = String(uiOpacity);
        if (uiOpacityStr !== this.#lastSwipeUiOpacity) {
          this.#lastSwipeUiOpacity = uiOpacityStr;
          this.#applySwipeUiFactor(uiOpacity);
        }
      }
      const bgOpacityStr = String(bgOpacity);
      if (
        this.nodes &&
        this.nodes.bg &&
        bgOpacityStr !== this.#lastSwipeBgOpacity
      ) {
        this.#lastSwipeBgOpacity = bgOpacityStr;
        this.nodes.bg.style.opacity = bgOpacityStr;
      }
      this.#syncPageBgOpacity(bgOpacity);
      this.#setSwipeRadius(radius, effectiveScale);
    }

    #readSwipeReturnUiStart() {
      if (!this.#isUiVisible()) {
        (this.#fadeableNodesCache || []).forEach((node) => {
          if (node && node !== this.nodes.bg) {
            node.style.opacity = '';
          }
        });
        this.#lastSwipeUiOpacity = '';
        return null;
      }
      if (this.#lastSwipeUiOpacity === '') {
        return null;
      }
      const parsed = Number(this.#lastSwipeUiOpacity);
      return Number.isFinite(parsed) ? parsed : null;
    }

    #startSwipeReturn() {
      const frame = this.#getCurrentSwipeFrame();
      const targetX = this.state.translateX;
      const targetY = this.state.translateY;
      const targetScale = this.state.scale;
      const fromUiOpacity = this.#readSwipeReturnUiStart();
      this.#swipeCloseStartX = 0;
      this.#swipeCloseStartY = 0;
      this.#setPhase(PHASE.IDLE);

      const alreadyRest =
        Math.abs(frame.x - targetX) < CONVERGENCE_TRANSLATE &&
        Math.abs(frame.y - targetY) < CONVERGENCE_TRANSLATE &&
        Math.abs(frame.scale - targetScale) < CONVERGENCE_SCALE &&
        frame.bgOpacity >= 1 &&
        frame.radius <= 0;
      if (prefersReducedMotion() || alreadyRest) {
        this.#swipeReturnAnim = null;
        this.#clearSwipeAnimationEffects();
        this.#syncRenderStateImmediate();
        return;
      }

      this.#cancelSwipeFade();
      this.#swipeReturnAnim = {
        startTime: window.performance.now(),
        duration: SWIPE_RETURN_DURATION,
        fromX: frame.x,
        fromY: frame.y,
        targetX,
        targetY,
        fromScale: frame.scale,
        targetScale,
        currentScale: frame.scale,
        fromBgOpacity: frame.bgOpacity,
        fromRadius: frame.radius,
        fromUiOpacity,
      };
      this.#startRenderLoop();
    }

    #stepSwipeReturn(now) {
      const anim = this.#swipeReturnAnim;
      if (!anim) {
        return;
      }
      if (
        this.state.scale !== anim.targetScale ||
        this.state.translateX !== anim.targetX ||
        this.state.translateY !== anim.targetY
      ) {
        const bgOpacity = this.#currentSwipeBgOpacity;
        const radius = this.#currentSwipeRadius;
        this.renderState.scale = anim.currentScale;
        this.#swipeReturnAnim = null;
        this.#startPinchOverlayFade(bgOpacity, radius);
        this.#lastRenderTime = now;
        this.#rafId = requestAnimationFrame(() => this.#renderLoop());
        return;
      }

      const t = clamp((now - anim.startTime) / anim.duration, 0, 1);
      const eased = evalSharedBezier(t);
      const x = lerp(anim.fromX, anim.targetX, eased);
      const y = lerp(anim.fromY, anim.targetY, eased);
      const effectiveScale = lerp(anim.fromScale, anim.targetScale, eased);
      const bgOpacity = lerp(anim.fromBgOpacity, 1, eased);
      const radius = lerp(anim.fromRadius, 0, eased);
      const uiOpacity =
        anim.fromUiOpacity !== null ? lerp(anim.fromUiOpacity, 1, eased) : null;

      this.renderState.translateX = x;
      this.renderState.translateY = y;
      this.renderState.scale = anim.targetScale;
      anim.currentScale = effectiveScale;

      if (this.nodes && this.nodes.transform) {
        this.#setStyle(this.nodes.transform.style, 'transition', 'none');
        this.#setStyle(
          this.nodes.transform.style,
          'transform',
          `translate3d(${x}px, ${y}px, 0) scale(${effectiveScale})`,
        );
        this.#syncGlassRect(this.renderState, effectiveScale);
      }
      this.#applySwipeOverlayValues(
        bgOpacity,
        radius,
        effectiveScale,
        uiOpacity,
      );

      if (t >= 1) {
        this.renderState.scale = anim.targetScale;
        this.renderState.translateX = anim.targetX;
        this.renderState.translateY = anim.targetY;
        this.#swipeReturnAnim = null;
        this.#renderActive = false;
        this.#rafId = null;
        this.#clearSwipeAnimationEffects();
        this.#applyTransform({ immediate: true });
        return;
      }
      this.#rafId = requestAnimationFrame(() => this.#renderLoop());
    }

    #startPinchOverlayFade(fromBgOpacity, fromRadius) {
      this.#cancelSwipeFade();
      const fromUiOpacity = this.#readSwipeReturnUiStart();
      const startRadius =
        fromRadius > SWIPE_PINCH_RADIUS_SNAP_PX ? fromRadius : 0;
      if (startRadius === 0) {
        this.#setSwipeRadius(0, 1);
      }
      if (
        prefersReducedMotion() ||
        (fromBgOpacity >= 1 && startRadius <= 0 && fromUiOpacity === null)
      ) {
        this.#clearSwipeAnimationEffects();
        return;
      }
      const token = this.#swipeFadeToken;
      const startTime = window.performance.now();
      const tick = (now) => {
        if (token !== this.#swipeFadeToken || !this.nodes) {
          return;
        }
        const t = clamp((now - startTime) / SWIPE_RETURN_DURATION, 0, 1);
        const eased = evalSharedBezier(t);
        const bgOpacity = lerp(fromBgOpacity, 1, eased);
        const radius = lerp(startRadius, 0, eased);
        const uiOpacity =
          fromUiOpacity !== null ? lerp(fromUiOpacity, 1, eased) : null;
        this.#applySwipeOverlayValues(
          bgOpacity,
          radius,
          this.renderState.scale,
          uiOpacity,
        );
        if (t >= 1) {
          this.#swipeFadeRafId = null;
          this.#clearSwipeAnimationEffects();
          return;
        }
        this.#swipeFadeRafId = requestAnimationFrame(tick);
      };
      this.#swipeFadeRafId = requestAnimationFrame(tick);
    }

    #restoreHudAfterSwipe() {
      if (
        !this.#glass ||
        !this.#glassActive ||
        this.#phase === PHASE.CLOSING ||
        this.#phase === PHASE.CLOSED
      ) {
        return;
      }
      if (this.#isUiVisible() && this.#hudAlpha < 1) {
        this.#startHudAnim(1);
      } else {
        this.#applyHudVisuals(this.#hudAlpha);
      }
    }

    #resetPageOpacityAfterSwipe() {
      if (
        this.#bodyBgActive &&
        this.#usePageBg &&
        this.state.open &&
        this.#phase !== PHASE.OPENING &&
        document.body
      ) {
        this.#setPageOpacityVar(document.body, '');
        if (document.body.classList) {
          document.body.classList.add(CLASS_PAGE_ANIM);
        }
      }
    }

    #clearSwipeAnimationEffects() {
      this.#cancelSwipeFade();
      this.#resetNodeOpacities();
      if (
        this.nodes &&
        this.nodes.bg &&
        this.state.open &&
        this.#phase !== PHASE.OPENING
      ) {
        this.nodes.bg.style.opacity = '1';
      }
      this.#resetPageOpacityAfterSwipe();
      this.#currentSwipeRadius = 0;
      this.#currentSwipeBgOpacity = 1;
      this.#swipeUiFactor = 1;
      this.#lastSwipeUiOpacity = '';
      this.#lastSwipeBgOpacity = '';
      this.#lastSwipeRadius = '';
      if (this.nodes && this.nodes.imgNode) {
        this.nodes.imgNode.style.borderRadius = '';
      }
      this.#restoreHudAfterSwipe();
    }

    #destroyGlassAndTheme() {
      this.#restoreBodyBg();
      if (this.#themeMedia && this.#themeChangeHandler) {
        this.#themeMedia.removeEventListener(
          'change',
          this.#themeChangeHandler,
        );
        this.#themeMedia = null;
        this.#themeChangeHandler = null;
      }
      if (this.#glass) {
        this.#glass.destroy();
        this.#glass = null;
      }
      this.#glassTried = false;
      this.#glassActive = false;
      this.#glassEls = [];
    }

    #syncSwipeUiOpacity(uiProgress, uiOpacityStr) {
      if (!this.#isUiVisible() || uiOpacityStr === this.#lastSwipeUiOpacity) {
        return;
      }
      this.#lastSwipeUiOpacity = uiOpacityStr;
      this.#applySwipeUiFactor(Math.max(0, 1 - uiProgress));
    }

    #updateSwipeVisuals(translateY) {
      if (this.#phase !== PHASE.SWIPE_CLOSE || !Number.isFinite(translateY)) {
        if (
          this.#currentSwipeRadius > 0 ||
          this.#currentSwipeBgOpacity < 1 ||
          this.#lastSwipeUiOpacity !== '' ||
          this.#lastSwipeBgOpacity !== ''
        ) {
          this.#clearSwipeAnimationEffects();
        }
        return;
      }
      const absY = Math.abs(translateY - this.#swipeCloseStartY);
      const bgProgress = Math.min(1, absY / SWIPE_DOWN_THRESHOLD);
      const morphProgress = Math.min(
        1,
        absY / (SWIPE_DOWN_THRESHOLD * SWIPE_CLOSE_TRIGGER_MULTIPLIER),
      );
      const uiProgress = Math.min(
        1,
        absY / (SWIPE_CLOSE_DIVISOR / SWIPE_CLOSE_UI_PROGRESS_RATIO),
      );
      const uiOpacityStr = String(Math.max(0, 1 - uiProgress));
      const bgOpacity = Math.max(0, 1 - bgProgress);
      const bgOpacityStr = String(bgOpacity);
      this.#currentSwipeBgOpacity = bgOpacity;

      this.#syncSwipeUiOpacity(uiProgress, uiOpacityStr);
      if (this.nodes.bg && bgOpacityStr !== this.#lastSwipeBgOpacity) {
        this.#lastSwipeBgOpacity = bgOpacityStr;
        this.nodes.bg.style.opacity = bgOpacityStr;
        this.#syncPageBgOpacity(bgOpacity);
      }

      const maxScaleRed =
        SWIPE_SCALE_REDUCTION_BASE * SWIPE_CLOSE_TRIGGER_MULTIPLIER;
      const scaleOffset = Math.max(0, 1 - morphProgress * maxScaleRed);
      const effectiveScale = this.renderState.scale * scaleOffset;
      this.#setStyle(
        this.nodes.transform.style,
        'transform',
        `translate3d(${this.renderState.translateX}px, ${this.renderState.translateY}px, 0) scale(${effectiveScale})`,
      );
      this.#syncGlassRect(this.renderState, effectiveScale);

      this.#currentSwipeRadius = this.#swipeTargetRadius * bgProgress;
      this.#setSwipeRadius(this.#currentSwipeRadius, effectiveScale);
    }

    #applyTransform(options = {}) {
      if (!this.nodes || !this.nodes.transform) {
        return;
      }
      const source = options.source || this.state;
      const { scale, translateX, translateY } = source;
      this.#setStyle(
        this.nodes.transform.style,
        'transition',
        options.immediate ? 'none' : '',
      );
      this.#setStyle(
        this.nodes.transform.style,
        'transform',
        `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`,
      );
      this.#syncGlassRect(source);
      this.#updateZoomDisplay(scale);
      this.#updateCursor(source);
    }

    #setButtonDisabled(btn, isDisabled) {
      if (!btn) {
        return;
      }
      btn.disabled = isDisabled;
      if (isDisabled) {
        btn.setAttribute('disabled', '');
      } else {
        btn.removeAttribute('disabled');
      }
    }

    #updateZoomDisplay(scale) {
      if (!this.nodes || !this.nodes.zoomDisplay) {
        return;
      }
      const safeScale = Number.isFinite(scale) && scale > 0 ? scale : MIN_SCALE;
      const pct = Math.round(safeScale * PERCENTAGE);
      if (pct !== this.#lastZoomPct) {
        this.#lastZoomPct = pct;
        this.nodes.zoomDisplay.textContent = `${pct}%`;
        this.nodes.zoomDisplay.title = `Reset zoom (${pct}%)`;
        this.#setButtonDisabled(
          this.nodes.zoomOut,
          safeScale <= MIN_SCALE + ZOOM_BTN_EPSILON,
        );
        this.#setButtonDisabled(
          this.nodes.zoomIn,
          safeScale >= MAX_SCALE - ZOOM_BTN_EPSILON,
        );
      }
    }

    #canZoomNow() {
      return (
        this.#phase !== PHASE.CLOSED &&
        this.#phase !== PHASE.OPENING &&
        this.#phase !== PHASE.CLOSING
      );
    }

    #syncRenderStateImmediate() {
      this.#stopRenderLoop();
      if (this.#swipeReturnAnim) {
        this.#swipeReturnAnim = null;
        this.#clearSwipeAnimationEffects();
      }
      this.renderState.scale = this.state.scale;
      this.renderState.translateX = this.state.translateX;
      this.renderState.translateY = this.state.translateY;
      this.#applyTransform({ immediate: true });
      if (this.#phase === PHASE.SWIPE_CLOSE) {
        this.#updateSwipeVisuals(this.renderState.translateY);
      }
    }

    #zoomBy(factor) {
      if (!this.#canZoomNow() || !Number.isFinite(factor) || factor <= 0) {
        return;
      }
      if (this.#carousel.active) {
        this.#abortCarouselToAnchor();
      }
      const prevScale = this.state.scale;
      const prevTx = this.state.translateX;
      const prevTy = this.state.translateY;
      const newScale = clamp(prevScale * factor, MIN_SCALE, MAX_SCALE);
      const ratio = prevScale > 0 ? newScale / prevScale : 1;
      this.state.scale = newScale;
      this.state.translateX = prevTx * ratio;
      this.state.translateY = prevTy * ratio;
      if (newScale < prevScale) {
        this.#constrainForZoomOut(prevScale, prevTx, prevTy);
      } else {
        this.#constrainForActiveZoom();
      }
      this.#startRenderLoop();
    }

    #toggleDoubleTapZoom(clientX, clientY) {
      if (!this.#canZoomNow() || this.calibrationActive) {
        return;
      }
      if (this.#carousel.active) {
        this.#abortCarouselToAnchor();
      }
      if (this.state.scale > MIN_SCALE + ZOOM_IDLE_EPSILON) {
        this.#resetZoom();
        return;
      }
      const factor = DOUBLE_TAP_ZOOM_SCALE / this.state.scale;
      this.#zoomAtPoint(factor, clientX, clientY);
      this.#constrainAndSync();
      this.#startRenderLoop();
    }

    #resetZoom() {
      if (!this.#canZoomNow()) {
        return;
      }
      if (this.#carousel.active) {
        this.#abortCarouselToAnchor();
      }
      this.state.scale = MIN_SCALE;
      this.state.translateX = 0;
      this.state.translateY = 0;
      this.#startRenderLoop();
    }

    #applyFriction(dx, dy, allowNegativeY = false) {
      let dDy = dy;
      let dDx = dx;
      const ty = this.state.translateY - this.#swipeCloseStartY;
      const tx = this.state.translateX - this.#swipeCloseStartX;
      const maxY = window.innerHeight / FRICTION_Y_MAX;
      const maxX = window.innerWidth / FRICTION_X_SCALE;
      const nextTy = ty + dDy;

      if (!allowNegativeY && nextTy < 0) {
        dDy *=
          Math.max(FRICTION_DAMPEN_MIN, Math.exp(nextTy / FRICTION_EXP_SCALE)) *
          FRICTION_MULTIPLIER;
      } else if (Math.abs(nextTy) > maxY) {
        const overflow = Math.abs(nextTy) - maxY;
        dDy *=
          Math.max(
            FRICTION_DAMPEN_MIN,
            Math.exp(-overflow / FRICTION_EXP_SCALE),
          ) * FRICTION_MULTIPLIER;
      }
      dDx *=
        Math.max(FRICTION_X_MIN, Math.exp(-Math.abs(tx + dDx) / maxX)) *
        FRICTION_X_MULTIPLIER;
      return { dx: dDx, dy: dDy };
    }

    #constrainAndSync() {
      const canvasRect = this.#getCanvasRect();
      const cw = canvasRect.width;
      const ch = canvasRect.height;
      if (this.state.scale < MIN_SCALE) {
        const limitX = cw * CENTER_OFFSET;
        const limitY = ch * CENTER_OFFSET;
        this.state.translateX = clamp(this.state.translateX, -limitX, limitX);
        this.state.translateY = clamp(this.state.translateY, -limitY, limitY);
        return;
      }
      const currentW = this.state.fittedWidth * this.state.scale;
      const currentH = this.state.fittedHeight * this.state.scale;
      const limitX = Math.max(0, (currentW - cw) * CENTER_OFFSET);
      const limitY = Math.max(0, (currentH - ch) * CENTER_OFFSET);
      this.state.translateX =
        clamp(this.state.translateX, -limitX, limitX) || 0;
      this.state.translateY =
        clamp(this.state.translateY, -limitY, limitY) || 0;
    }

    #isPositiveFinite(value) {
      return Number.isFinite(value) && value > 0;
    }

    #getValidZoomMetrics(factor, clientX, clientY) {
      const inputsValid =
        this.#isPositiveFinite(factor) &&
        Number.isFinite(clientX) &&
        Number.isFinite(clientY);
      const sizeValid =
        this.#isPositiveFinite(this.state.fittedWidth) &&
        this.#isPositiveFinite(this.state.fittedHeight) &&
        this.#isPositiveFinite(this.state.scale);
      if (!inputsValid || !sizeValid) {
        return null;
      }
      const canvasRect = this.#getCanvasRect();
      if (
        !this.#isPositiveFinite(canvasRect.width) ||
        !this.#isPositiveFinite(canvasRect.height)
      ) {
        return null;
      }
      return canvasRect;
    }

    #constrainForActiveZoom(prevTx = 0, prevTy = 0) {
      const canvasRect = this.#getCanvasRect();
      const cw = canvasRect.width;
      const ch = canvasRect.height;
      const currentW = this.state.fittedWidth * this.state.scale;
      const currentH = this.state.fittedHeight * this.state.scale;
      const overflowX = Math.max(0, (currentW - cw) * CENTER_OFFSET);
      const overflowY = Math.max(0, (currentH - ch) * CENTER_OFFSET);
      // Keep zoomed anchor locked even while image is still narrower/shorter than viewport.
      const limitX = Math.max(
        overflowX,
        Math.min(cw * CENTER_OFFSET, currentW * CENTER_OFFSET),
        Math.min(Math.abs(prevTx), cw * CENTER_OFFSET),
      );
      const limitY = Math.max(
        overflowY,
        Math.min(ch * CENTER_OFFSET, currentH * CENTER_OFFSET),
        Math.min(Math.abs(prevTy), ch * CENTER_OFFSET),
      );
      this.state.translateX = clamp(this.state.translateX, -limitX, limitX);
      this.state.translateY = clamp(this.state.translateY, -limitY, limitY);
    }

    #constrainForZoomOut(prevScale, prevTx, prevTy) {
      const canvasRect = this.#getCanvasRect();
      const cw = canvasRect.width;
      const ch = canvasRect.height;
      const currentW = this.state.fittedWidth * this.state.scale;
      const currentH = this.state.fittedHeight * this.state.scale;
      const overflowX = Math.max(0, (currentW - cw) * CENTER_OFFSET);
      const overflowY = Math.max(0, (currentH - ch) * CENTER_OFFSET);
      // Scale excess offset linearly to 0 at 100% so axes never snap sequentially.
      const ratioToMin =
        prevScale > MIN_SCALE
          ? clamp(
              (this.state.scale - MIN_SCALE) / (prevScale - MIN_SCALE),
              0,
              1,
            )
          : 0;
      const limitX = Math.max(overflowX, Math.abs(prevTx) * ratioToMin);
      const limitY = Math.max(overflowY, Math.abs(prevTy) * ratioToMin);
      this.state.translateX =
        clamp(this.state.translateX, -limitX, limitX) || 0;
      this.state.translateY =
        clamp(this.state.translateY, -limitY, limitY) || 0;
    }

    #zoomAtPoint(factor, clientX, clientY) {
      const canvasRect = this.#getValidZoomMetrics(factor, clientX, clientY);
      if (!canvasRect) {
        return;
      }
      const centerX = canvasRect.left + canvasRect.width * CENTER_OFFSET;
      const centerY = canvasRect.top + canvasRect.height * CENTER_OFFSET;
      const prevScale = this.state.scale;
      const prevTx = this.state.translateX;
      const prevTy = this.state.translateY;
      const minScale =
        this.#phase === PHASE.PINCHING ? MIN_PINCH_SCALE : MIN_SCALE;
      const newScale = clamp(prevScale * factor, minScale, MAX_SCALE);
      const ratio = newScale / prevScale;
      const ax = clientX - centerX;
      const ay = clientY - centerY;
      // Anchor zoom against state (not lagging renderState) to prevent drift.
      const targetTx = ax - (ax - prevTx) * ratio;
      const targetTy = ay - (ay - prevTy) * ratio;
      if (
        !Number.isFinite(newScale) ||
        !Number.isFinite(targetTx) ||
        !Number.isFinite(targetTy)
      ) {
        return;
      }

      this.state.scale = newScale;
      this.state.translateX = targetTx;
      this.state.translateY = targetTy;
      if (this.#phase === PHASE.PINCHING || factor > 1) {
        this.#constrainForActiveZoom(prevTx, prevTy);
      } else {
        this.#constrainForZoomOut(prevScale, prevTx, prevTy);
      }

      if (this.#phase === PHASE.PINCHING) {
        this.#syncRenderStateImmediate();
        return;
      }
      this.#startRenderLoop();
    }

    // --- Keyboard & Focus Trap ---

    #handleKeydown(e) {
      if (
        this.#phase === PHASE.CLOSED ||
        this.#phase === PHASE.CLOSING ||
        this.calibrationActive
      ) {
        return;
      }
      if (e.key === 'Escape' || e.key === 'Esc' || e.code === 'Escape') {
        this.close();
        return;
      }
      if (e.key === 'Tab') {
        this.#handleDialogFocusTrap(e);
        return;
      }
      if (this.#shouldIgnoreKeydown(e)) {
        return;
      }
      this.#handleKeydownAction(e.code, e.key, e.key.toLowerCase());
    }

    #handleDialogFocusTrap(e) {
      if (!this.nodes || !this.nodes.shell) {
        return;
      }
      if (this.nodes.ui.classList.contains(CLASS_UI_HIDDEN)) {
        this.#showUi();
      }
      const focusables = Array.from(
        this.nodes.shell.querySelectorAll(FOCUSABLE_SELECTOR),
      ).filter(
        (el) =>
          !el.hasAttribute('disabled') &&
          window.getComputedStyle(el).display !== 'none',
      );
      if (!focusables.length) {
        e.preventDefault();
        return;
      }
      trapFocus(e, focusables);
    }

    #shouldIgnoreKeydown(e) {
      if (!e || this.#isEditableTarget(e.target)) {
        return true;
      }
      return Boolean(e.ctrlKey || e.altKey || e.metaKey);
    }

    #handleKeydownAction(code, key, kLower) {
      if (this.#handleDirectionKey(code, kLower)) {
        return;
      }
      if (this.#handleZoomKey(code, key)) {
        return;
      }
      if (['Digit0', 'Numpad0'].includes(code) || ['0', ')'].includes(key)) {
        this.#bumpUiHideTimer();
        this.#resetZoom();
        return;
      }
      if (code === 'KeyF' || kLower === 'f') {
        this.#bumpUiHideTimer();
        this.#toggleFullscreen();
      }
    }

    #handleDirectionKey(code, kLower) {
      if (
        ['ArrowRight', 'KeyL', 'Right'].includes(code) ||
        ['arrowright', 'right', 'l'].includes(kLower)
      ) {
        this.#bumpUiHideTimer();
        this.next();
        return true;
      }
      if (
        ['ArrowLeft', 'KeyH', 'Left'].includes(code) ||
        ['arrowleft', 'left', 'h'].includes(kLower)
      ) {
        this.#bumpUiHideTimer();
        this.prev();
        return true;
      }
      return false;
    }

    #handleZoomKey(code, key) {
      if (['Equal', 'NumpadAdd'].includes(code) || ['+', '='].includes(key)) {
        this.#bumpUiHideTimer();
        this.#zoomBy(ZOOM_FACTOR);
        return true;
      }
      if (
        ['Minus', 'NumpadSubtract'].includes(code) ||
        ['-', '_'].includes(key)
      ) {
        this.#bumpUiHideTimer();
        this.#zoomBy(1 / ZOOM_FACTOR);
        return true;
      }
      return false;
    }

    // --- Public Helpers & Teardown ---

    attachImage(imgEl, collectionIndex, itemIndex) {
      if (!(imgEl instanceof window.HTMLImageElement)) {
        this._reportError(
          'attachImage.imgEl',
          new TypeError('imgEl must be an HTMLImageElement'),
        );
        return;
      }
      const safeCollectionIndex =
        this.#sanitizeCollectionIndex(collectionIndex);
      const safeItemIndex = this.#sanitizeCollectionIndex(itemIndex);
      if (safeCollectionIndex === null || safeItemIndex === null) {
        this._reportError(
          'attachImage.indices',
          new TypeError(
            'collectionIndex and itemIndex must be non-negative integers',
          ),
        );
        return;
      }
      this.#scannedImages.add(imgEl);
      this.#trackElement(imgEl);
      imgEl.dataset.spotlightCollection = String(safeCollectionIndex);
      imgEl.dataset.spotlightIndex = String(safeItemIndex);
      imgEl.style.cursor = 'zoom-in';

      const listener = (e) => {
        e.preventDefault();
        this.openCollection(safeCollectionIndex, safeItemIndex);
      };
      if (this.#attachedListeners.has(imgEl)) {
        imgEl.removeEventListener('click', this.#attachedListeners.get(imgEl));
      }
      this.#attachedListeners.set(imgEl, listener);
      imgEl.addEventListener('click', listener);
    }

    #trackElement(el) {
      if (el && typeof WeakRef === 'function') {
        this.#trackedElements.add(new WeakRef(el));
      }
    }

    #cleanupExpiredWeakRefs() {
      if (typeof WeakRef !== 'function') {
        return;
      }
      const validRefs = [];
      for (const ref of this.#trackedElements) {
        if (!(ref instanceof WeakRef) || ref.deref() !== undefined) {
          validRefs.push(ref);
        }
      }
      this.#trackedElements = new Set(validRefs);
    }

    #scheduleWeakRefCleanup() {
      this.#weakRefCleanupTimer = this.#clearTimer(this.#weakRefCleanupTimer);
      this.#weakRefCleanupTimer = this.#addTimer(() => {
        this.#cleanupExpiredWeakRefs();
        this.#scheduleWeakRefCleanup();
      }, WEAKREF_CLEANUP_INTERVAL);
    }

    #areStylesInjected() {
      const existing = document.getElementById('spotlight-styles');
      return Boolean(existing && existing.tagName === 'STYLE');
    }

    #injectStyles() {
      if (this.#areStylesInjected()) {
        return;
      }
      if (!document.head) {
        this._reportError(
          'injectStyles.noHead',
          new Error('document.head is not available'),
        );
        return;
      }
      try {
        const style = this.#createStyledElement(this.#getCSSContent());
        document.head.appendChild(style);
      } catch (err) {
        this._reportError('injectStyles.append', err);
      }
    }

    #createStyledElement(cssContent) {
      const style = create('style', {
        id: 'spotlight-styles',
        type: 'text/css',
      });
      const config = this.#getConfig();
      const autoNonceEl = document.querySelector('script[nonce]');
      const finalNonce = config.cspNonce || (autoNonceEl && autoNonceEl.nonce);
      if (finalNonce) {
        style.setAttribute('nonce', finalNonce);
      }
      style.appendChild(document.createTextNode(cssContent));
      return style;
    }

    #getCSSContent() {
      return `:root {
        --spot-bg: #0d0f14;
        --spot-ui-bg: rgba(28,30,36,0.72);
        --spot-ui-fg: #ffffff;
        --spot-muted: rgba(255,255,255,0.88);
        --spot-focus: #3291ff;
        --spot-pad: 16px;
        --spot-shadow: 0 6px 18px rgba(0,0,0,0.16);
        --spot-anim-dur: 300ms;
        --spot-anim: var(--spot-anim-dur) cubic-bezier(.32,.72,0,1);
        --spot-font: ui-sans-serif,-apple-system,BlinkMacSystemFont,'SF Pro Text','Inter',system-ui,sans-serif;
        --spot-topbar-hide-y: -14px;
        --spot-caption-hide-y: 14px;
      }
      @media (prefers-color-scheme: light) {
        :root {
          --spot-bg: #eef0f3;
          --spot-ui-bg: rgba(255,255,255,0.78);
          --spot-ui-fg: #111111;
          --spot-muted: #111111;
          --spot-shadow: 0 6px 18px rgba(0,0,0,0.08);
        }
      }
      #spot-overlay { all: initial; display:none; position:fixed; inset:0; z-index:2147483646; font-family:var(--spot-font); font-size:14px; font-weight:500; line-height:1.35; -webkit-font-smoothing:antialiased; touch-action:none; direction:ltr; pointer-events:auto; contain:layout style; isolation:isolate; }
      #spot-overlay, #spot-overlay *, #spot-overlay *::before, #spot-overlay *::after { box-sizing:border-box; }
      #spot-overlay, #spot-overlay * { -webkit-user-select:none; user-select:none; }
      #spot-bg { position:fixed; inset:0; background:var(--spot-bg); opacity:0; will-change:opacity; }
      body.spot-page-bg #spot-bg { background:transparent; }
      body.spot-page-anim > :not(#spot-overlay):not(script):not(style):not(link):not(template) { transition:opacity ${SHARED_ELEMENT_TRANSITION_DURATION}ms cubic-bezier(${BEZIER_X1},${BEZIER_Y1},${BEZIER_X2},${BEZIER_Y2}) !important; }
      body.spot-page-dim > :not(#spot-overlay):not(script):not(style):not(link):not(template) { opacity:var(--spot-page-opacity, 0) !important; }
      #spot-shell { position:fixed; inset:0; pointer-events:none; outline:none; }
      #spot-stage { position:fixed; inset:0; display:flex; align-items:center; justify-content:center; pointer-events:none; z-index:1; }
      #spot-glass-canvas { position:fixed; inset:0; width:100%; height:100%; pointer-events:none; z-index:2; display:none; }
      #spot-overlay.spot-has-webgl #spot-glass-canvas { display:block; }
      #spot-canvas { position:absolute; inset:0; overflow:hidden; pointer-events:auto; display:flex; align-items:center; justify-content:center; touch-action:none; contain:layout style; }
      #spot-pager-layer { position:absolute; inset:0; overflow:hidden; pointer-events:none; display:none; z-index:5; contain:layout style; }
      #spot-pager-track { position:absolute; inset:0; will-change:transform; transform:translate3d(0px, 0px, 0); }
      .spot-pager-frame { position:absolute; top:0; height:100%; overflow:hidden; background:transparent; display:flex; align-items:center; justify-content:center; z-index:1; }
      .spot-pager-img { width:auto; height:auto; max-width:100%; max-height:100%; object-fit:contain; object-position:center; display:block; user-select:none; -webkit-user-drag:none; pointer-events:none; }
      #spot-transform { touch-action:none; transform-origin:center center; cursor:default; will-change:transform; }
      #spot-transform img { display:block; width:auto; height:auto; max-width:none; max-height:none; object-fit:contain; user-select:none; -webkit-user-drag:none; pointer-events:auto; }
      #spot-img { image-rendering:auto; }
      #spot-overlay [data-glass] { position:relative; display:inline-flex; align-items:center; justify-content:center; color:#111111; -webkit-font-smoothing:auto; -webkit-tap-highlight-color:transparent; transition:color 200ms ease, text-shadow 200ms ease; }
      #spot-overlay [data-glass][data-tone="dark"] { color:#ffffff; -webkit-font-smoothing:antialiased; text-shadow:0 1px 2px rgba(0,0,0,0.28); }
      #spot-overlay [data-glass][data-tone="dark"] svg { filter:drop-shadow(0 1px 1.5px rgba(0,0,0,0.24)); }
      #spot-overlay.spot-glass-fallback [data-glass] { background:rgba(255,255,255,0.78); border:1px solid rgba(0,0,0,0.09); box-shadow:0 2px 10px rgba(0,0,0,0.08); backdrop-filter:blur(10px) saturate(140%); -webkit-backdrop-filter:blur(10px) saturate(140%); }
      #spot-overlay.spot-glass-fallback [data-glass][data-tone="dark"] { background:rgba(28,30,36,0.72); border-color:rgba(255,255,255,0.16); box-shadow:0 2px 10px rgba(0,0,0,0.22); }
      @media (prefers-reduced-transparency: reduce) {
        #spot-overlay.spot-glass-fallback [data-glass] { background:rgba(245,246,248,0.96); backdrop-filter:none; -webkit-backdrop-filter:none; }
        #spot-overlay.spot-glass-fallback [data-glass][data-tone="dark"] { background:rgba(22,24,30,0.96); }
      }
      #spot-ui { position:fixed; inset:0; pointer-events:none; display:flex; flex-direction:column; justify-content:space-between; gap:10px; z-index:3; }
      .spot-topbar, .spot-bottombar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:var(--spot-pad); pointer-events:none; will-change:opacity, transform; }
      .spot-topbar { padding-top:max(var(--spot-pad), env(safe-area-inset-top, 0px)); transform-origin:center top; }
      .spot-bottombar { justify-content:center; padding-bottom:max(var(--spot-pad), env(safe-area-inset-bottom, 0px)); transform-origin:center bottom; }
      .spot-controls { display:inline-flex; align-items:center; gap:8px; margin-left:auto; }
      .spot-topbar > *, .spot-controls > *, .spot-bottombar > *, .spot-nav { pointer-events:auto; }
      .spot-counter-pill { height:40px; padding:0 15px; border-radius:9999px; font-weight:600; font-size:14px; font-variant-numeric:tabular-nums; letter-spacing:-0.015em; white-space:nowrap; }
      .spot-counter { display:inline-block; line-height:1; font-variant-numeric:tabular-nums; -webkit-font-feature-settings:"tnum" 1; font-feature-settings:"tnum" 1; }
      .spot-zoom-group { height:40px; padding:4px; border-radius:9999px; gap:1px; }
      .spot-btn { display:inline-flex; align-items:center; justify-content:center; min-width:32px; height:32px; padding:0 9px; border:0; border-radius:9999px; background:transparent; color:inherit; font:inherit; font-weight:600; font-variant-numeric:tabular-nums; cursor:pointer; -webkit-font-feature-settings:"tnum" 1; font-feature-settings:"tnum" 1; }
      .spot-btn:disabled { opacity:0.34; cursor:not-allowed; }
      .spot-btn svg { width:16px; height:16px; display:block; }
      .spot-zoom-val { min-width:56px; padding:0 6px; font-size:14px; letter-spacing:-0.015em; }
      .spot-circle-btn { width:40px; height:40px; min-width:40px; padding:0; border:0; border-radius:9999px; }
      .spot-circle-btn svg { width:17px; height:17px; display:block; }
      #spot-overlay .spot-nav { position:fixed; top:50%; z-index:3; width:44px; height:44px; margin-top:-22px; padding:0; border:0; border-radius:9999px; background:transparent; color:inherit; cursor:pointer; will-change:opacity; }
      #spot-overlay .spot-nav-prev { left:max(16px, env(safe-area-inset-left, 0px)); }
      #spot-overlay .spot-nav-next { right:max(16px, env(safe-area-inset-right, 0px)); }
      #spot-overlay .spot-nav svg { width:20px; height:20px; display:block; }
      #spot-overlay #spot-caption { min-height:40px; max-width:min(86vw, 580px); padding:9px 18px; border-radius:20px; font-weight:500; font-size:14px; line-height:1.4; letter-spacing:-0.005em; text-align:center; user-select:text; -webkit-user-select:text; }
      #spot-overlay #spot-caption.spot-caption-empty { display:none; }
      #spot-overlay [data-glass]:focus-visible, #spot-overlay .spot-btn:focus-visible { outline:2px solid var(--spot-focus); outline-offset:2px; }
      #spot-overlay.spot-nav-hidden .spot-nav { pointer-events:none; }
      #spot-ui.spot-ui-hidden .spot-topbar > *, #spot-ui.spot-ui-hidden .spot-controls > *, #spot-ui.spot-ui-hidden .spot-bottombar > * { pointer-events:none; }
      #spot-overlay.spot-glass-fallback .spot-nav { transition:opacity var(--spot-anim), transform var(--spot-anim), visibility 0s linear 0s, color 200ms ease, text-shadow 200ms ease; }
      #spot-overlay.spot-glass-fallback .spot-nav-prev { --nav-offset: -14px; }
      #spot-overlay.spot-glass-fallback .spot-nav-next { --nav-offset: 14px; }
      #spot-overlay.spot-glass-fallback.spot-nav-hidden .spot-nav { opacity:0; visibility:hidden; transform:translateX(var(--nav-offset)); transition:opacity var(--spot-anim), transform var(--spot-anim), visibility 0s linear var(--spot-anim-dur), color 200ms ease, text-shadow 200ms ease; }
      #spot-overlay.spot-glass-fallback #spot-ui .spot-topbar, #spot-overlay.spot-glass-fallback #spot-ui .spot-bottombar { transition:opacity var(--spot-anim), transform var(--spot-anim), visibility 0s linear var(--spot-anim-dur); }
      #spot-overlay.spot-glass-fallback #spot-ui.spot-ui-hidden .spot-topbar { opacity:0; visibility:hidden; transform:translateY(var(--spot-topbar-hide-y)); }
      #spot-overlay.spot-glass-fallback #spot-ui.spot-ui-hidden .spot-bottombar { opacity:0; visibility:hidden; transform:translateY(var(--spot-caption-hide-y)); }
      #spot-overlay.spot-glass-fallback #spot-ui.spot-ui-visible .spot-topbar, #spot-overlay.spot-glass-fallback #spot-ui.spot-ui-visible .spot-bottombar { opacity:1; visibility:visible; transform:translateY(0); transition:opacity var(--spot-anim), transform var(--spot-anim), visibility 0s linear 0s; }
      #spot-overlay.spot-has-webgl .spot-nav, #spot-overlay.spot-has-webgl #spot-ui .spot-topbar, #spot-overlay.spot-has-webgl #spot-ui .spot-bottombar { transition:none; }
      #spot-overlay.spot-has-webgl.spot-nav-hidden .spot-nav { opacity:0; }
      #spot-overlay.spot-has-webgl #spot-ui.spot-ui-hidden .spot-topbar, #spot-overlay.spot-has-webgl #spot-ui.spot-ui-hidden .spot-bottombar { opacity:0; }
      @media (max-width:600px) {
        :root {
          --spot-pad: 12px;
          --spot-topbar-hide-y: 14px;
          --spot-caption-hide-y: -14px;
        }
        #spot-ui { flex-direction:column-reverse; }
        .spot-topbar { padding-top:var(--spot-pad); padding-bottom:max(var(--spot-pad), env(safe-area-inset-bottom, 0px)); transform-origin:center bottom; }
        .spot-bottombar { padding-top:max(var(--spot-pad), env(safe-area-inset-top, 0px)); padding-bottom:var(--spot-pad); transform-origin:center top; }
        #spot-overlay #spot-fullscreen { display:none; }
        #spot-overlay .spot-nav { display:none; }
        .spot-controls { gap:8px; }
        .spot-counter-pill { height:48px; padding:0 16px; font-size:15px; }
        .spot-zoom-group { height:48px; padding:4px; gap:2px; }
        .spot-btn { min-width:38px; height:40px; padding:0 8px; }
        .spot-btn svg { width:20px; height:20px; }
        .spot-zoom-val { min-width:56px; padding:0 6px; font-size:15px; }
        .spot-circle-btn { width:48px; height:48px; min-width:48px; padding:0; }
        .spot-circle-btn svg { width:21px; height:21px; }
        #spot-overlay #spot-caption { min-height:44px; max-width:min(92vw, 480px); padding:10px 18px; border-radius:22px; font-size:15px; }
      }
      @media (prefers-reduced-motion: reduce) {
        :root { --spot-anim-dur: 0s; }
      }
      .spot-calibration { position:fixed; inset:0; z-index:10; background:rgba(0,0,0,0.85); display:flex; align-items:center; justify-content:center; opacity:0; pointer-events:none; transition:opacity 0.3s ease; }
      .spot-calibration.visible { opacity:1; pointer-events:auto; }
      .spot-calibration-content { background:var(--spot-ui-bg); color:var(--spot-ui-fg); padding:40px; border-radius:12px; text-align:center; max-width:400px; box-shadow:var(--spot-shadow); backdrop-filter:blur(10px); }
      .spot-calibration h3 { margin:0 0 15px; font-size:20px; }
      .spot-calibration p { margin:0; opacity:0.8; }
      .trackpad-container { transform:scale(0.6); margin:0 auto; width:400px; }
      .trackpad { width:400px; height:250px; background:#fff; border-radius:20px; border:2px solid #ccc; position:relative; overflow:hidden; box-shadow:0 10px 15px -3px rgba(0,0,0,0.1); margin:0 auto; }
      .finger { width:32px; height:32px; background:#007AFF; box-shadow:0 2px 10px rgba(0,122,255,0.4); border-radius:50%; position:absolute; }
      .spot-progress-bar { width:100%; height:9px; background:rgba(128,128,128,0.2); border-radius:6px; overflow:hidden; }
      .spot-progress-value { width:0%; height:100%; background:#007AFF; transition:width 0.1s linear; }
      #spot-calibration-skip { position:absolute; top:15px; right:20px; opacity:0.25; transition:opacity 150ms ease; z-index:10; cursor:pointer; background:transparent; border:none; padding:0; margin:0; color:var(--spot-ui-fg); font-weight:600; font-size:14px; }
      #spot-calibration-skip:hover { opacity:1; }
      #spot-calibration-skip:focus { outline:none; }
      #spot-calibration-skip:focus-visible { outline:2px solid var(--spot-ui-fg); outline-offset:2px; border-radius:3px; }
      #spot-calibration-skip:active { transform:scale(0.98); }
      .finger.swipe-down { left:50%; transform:translateX(-50%); animation:swipeDown 2s cubic-bezier(0.4,0,0.2,1) infinite; }
      @keyframes swipeDown { 0% { top:40px; opacity:0; transform:translateX(-50%) scale(0.8); } 10% { opacity:1; transform:translateX(-50%) scale(1); } 60% { top:180px; opacity:1; transform:translateX(-50%) scale(1); box-shadow:0 2px 10px rgba(0,122,255,0.4); } 75% { top:180px; opacity:0; transform:translateX(-50%) scale(1.5); box-shadow:0 0 0 20px rgba(0,122,255,0); } 100% { top:180px; opacity:0; } }`;
    }

    destroy() {
      this.#cancelActiveMotion();
      this.#closeCleanupToken += 1;
      this.#resetInteractionPointers();
      this.#resetWheelGesture();
      if (this.#inertiaCleanup) {
        this.#inertiaCleanup();
      }
      this.#exitFullscreen();
      this.#resetCalibrationState();
      this.#setPhase(PHASE.CLOSED);
      document.documentElement.style.overflow = '';

      if (this.#abortController) {
        this.#abortController.abort();
      }
      this.#cleanupManagedListeners();
      uninitAuto();

      this.#openThumbnailSnapshot = null;
      if (this.#activeThumbnail) {
        this.#activeThumbnail.style.visibility = '';
        this.#activeThumbnail = null;
      }

      this.collections.forEach((collection) => {
        if (
          collection &&
          collection.container &&
          collection.container.dataset
        ) {
          delete collection.container.dataset.spotlightCollectionIndex;
        }
      });

      this.#trackedElements.forEach((ref) => {
        const el = ref.deref();
        if (!el) {
          return;
        }
        if (this.#attachedListeners.has(el)) {
          el.removeEventListener('click', this.#attachedListeners.get(el));
        }
        delete el.dataset.spotlightCollection;
        delete el.dataset.spotlightIndex;
        if (el.style.cursor === 'zoom-in') {
          el.style.cursor = '';
        }
      });

      this.#trackedElements.clear();
      this.#scannedImages = new WeakSet();
      this.#attachedListeners = new WeakMap();
      this.#destroyGlassAndTheme();
      if (this.#observer) {
        this.#observer.disconnect();
        this.#observer = null;
      }
      if (this.#resizeObserver) {
        this.#resizeObserver.disconnect();
        this.#resizeObserver = null;
      }
      this.#canvasRectCache = null;
      this.#pendingTimers.forEach((id) => clearTimeout(id));
      this.#pendingTimers.clear();
      this.#uiHideTimer = null;
      this.#uiHideDeadline = 0;
      this.#weakRefCleanupTimer = null;

      if (this.overlay && this.overlay.parentNode) {
        this.overlay.parentNode.removeChild(this.overlay);
      }
      const styleEl = document.getElementById('spotlight-styles');
      if (styleEl && styleEl.parentNode) {
        styleEl.parentNode.removeChild(styleEl);
      }
      this.#pagingPrefetchCache.clear();
      this.#pagingPrefetchInFlight.clear();
      this.#lastFocusedBeforeCalibration = null;
      this.#lastFocused = null;
      if (__spotlight_instance === this) {
        __spotlight_instance = null;
      }
      this.liveRegion = null;
      this.#fadeableNodesCache = null;
      this.#carousel = createEmptyCarouselState();
      this.overlay = null;
      this.nodes = null;
    }
  }

  let autoHandler = null;

  function resolveAutoClickTarget(e) {
    if (!e || !e.target || typeof e.target.closest !== 'function') {
      return null;
    }
    const target = e.target.closest('img');
    if (!target) {
      return null;
    }
    const container = closestSelectorSafe(target, getAutoRootSelector());
    return container ? { target, container } : null;
  }

  function initAuto() {
    if (autoHandler) {
      return;
    }

    autoHandler = (e) => {
      const hit = resolveAutoClickTarget(e);
      if (!hit) {
        return;
      }
      const { target, container } = hit;
      e.preventDefault();
      const inst = initSpotlight();
      if (
        !target.dataset.spotlightCollection ||
        container.dataset.spotlightCollectionIndex === undefined
      ) {
        inst.scanContainer(container);
      }
      const collStr = target.dataset.spotlightCollection;
      if (!collStr) {
        return;
      }
      const collIndex = Number.parseInt(collStr, 10);
      const itemIndex = Number.parseInt(
        target.dataset.spotlightIndex || '0',
        10,
      );
      if (Number.isInteger(collIndex) && Number.isInteger(itemIndex)) {
        inst.openCollection(collIndex, itemIndex);
      }
    };

    document.addEventListener('click', autoHandler);
  }

  function uninitAuto() {
    if (!autoHandler) {
      return;
    }
    document.removeEventListener('click', autoHandler);
    autoHandler = null;
  }

  function initSpotlight() {
    if (__spotlight_instance) {
      return __spotlight_instance;
    }
    const inst = new Spotlight();
    __spotlight_instance = inst;
    return inst;
  }

  /*__SPOTLIGHT_AUTO_INIT_START__*/
  initAuto();
  /*__SPOTLIGHT_AUTO_INIT_END__*/

  window.Spotlight = {
    init: () => initAuto(),
    uninit: () => uninitAuto(),
    get instance() {
      return __spotlight_instance || null;
    },
    get config() {
      return __spotlight_config;
    },
    set config(val) {
      if (val && typeof val === 'object') {
        __spotlight_config = normalizeConfig(val);
      }
    },
    get debug() {
      return (__spotlight_instance && __spotlight_instance.debug) || false;
    },
    set debug(val) {
      const v = Boolean(val);
      __spotlight_debug__ = v;
      if (__spotlight_instance) {
        __spotlight_instance.debug = v;
      }
    },
    open: (collectionIndex = 0, itemIndex = 0) => {
      if (!__spotlight_instance) {
        initSpotlight();
      }
      __spotlight_instance.openCollection(collectionIndex, itemIndex);
    },
    rescan: () => {
      const wasAutoActive = Boolean(autoHandler);
      const inst = __spotlight_instance;
      if (inst) {
        try {
          inst.destroy();
        } catch (err) {
          if (typeof inst._reportError === 'function') {
            inst._reportError('rescan.destroy', err);
          }
        }
      }
      __spotlight_instance = null;
      const nextInst = initSpotlight();
      if (wasAutoActive) {
        initAuto();
      }
      return nextInst;
    },
    getCapturedErrors: () =>
      (__spotlight_instance && __spotlight_instance._getCapturedErrors()) || [],
    clearCapturedErrors: () => {
      if (__spotlight_instance) {
        __spotlight_instance._clearCapturedErrors();
      }
    },
  };
})();
