/* Boots the real page in jsdom.
   The page is read from index.html and its own scripts run in order, exactly
   as a browser would run them, so the harness keeps working when the script
   moves out of the page into a built file. Everything the browser provides
   that jsdom does not (matchMedia, a canvas, the clock, randomness) is
   stubbed here so two runs of the same data produce the same screen.

   Firebase is the one thing replaced: window.__getFs answers with an
   in-memory store (fake-fs.mjs) instead of Firestore. The app's own local-
   first layer, role gate and screens are untouched. */

import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createFakeFs } from './fake-fs.mjs';

/* The shop is in Egypt and the app prints times and day boundaries in local
   time, so the baseline is captured in the shop's timezone wherever the tests
   run. Without this the same data renders a different screen on a UTC runner. */
process.env.TZ = 'Africa/Cairo';

const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, '../..');
export const NOW = Date.UTC(2026, 11, 12, 12, 0, 0);

function prng(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* The page loads its own scripts by URL. Serve them from the repo, and leave
   anything on another origin (the Firebase SDK) unloaded: the fake store stands
   in for it. */
class LocalFiles extends ResourceLoader {
  fetch(url) {
    let u;
    try {
      u = new URL(url);
    } catch (e) {
      return null;
    }
    const path = decodeURIComponent(u.pathname).replace(/^\/Store\//, '').split('?')[0];
    const file = join(ROOT, path);
    return existsSync(file) ? Promise.resolve(readFileSync(file)) : null;
  }
}

function installStubs(w, fakeFs, opts, saved) {
  const RealDate = w.Date;
  class FixedDate extends RealDate {
    constructor(...a) {
      if (a.length === 0) super(NOW);
      else super(...a);
    }
    static now() {
      return NOW;
    }
  }
  w.Date = FixedDate;
  w.Math.random = prng(20261212);

  /* Reduced motion on: the counters in the sales screen animate otherwise, and
     a screen captured mid-animation is not the same screen twice. */
  w.matchMedia = q => ({
    matches: /prefers-reduced-motion/.test(String(q)),
    media: q,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent() {
      return false;
    },
  });
  const define = (obj, key, value) => {
    try {
      Object.defineProperty(obj, key, { value, configurable: true, writable: true });
    } catch (e) {
      try {
        obj[key] = value;
      } catch (_) {}
    }
  };
  define(w.navigator, 'vibrate', () => true);
  define(w.navigator, 'clipboard', { writeText: async () => {} });
  define(w.navigator, 'onLine', true);
  define(w.document, 'hidden', false);
  define(w.document, 'visibilityState', 'visible');
  define(w, 'scrollTo', () => {});
  define(w, 'print', () => {});
  define(w, 'alert', () => {});
  define(w, 'confirm', () => true);
  define(w, 'prompt', () => '');
  define(w.URL, 'createObjectURL', () => 'blob:test');
  define(w.URL, 'revokeObjectURL', () => {});
  define(w, 'fetch', async () => ({ ok: false, status: 0, blob: async () => new w.Blob([]) }));
  define(w, 'requestIdleCallback', cb => w.setTimeout(() => cb({ didTimeout: false, timeRemaining: () => 0 }), 0));

  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: '',
    canvas: null,
    fillRect() {},
    clearRect() {},
    strokeRect() {},
    fillText() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    fill() {},
    drawImage() {},
    save() {},
    restore() {},
    translate() {},
    scale() {},
    rotate() {},
    measureText: () => ({ width: 0 }),
    getImageData: () => ({ data: new Uint8ClampedArray(4) }),
    putImageData() {},
  };
  w.HTMLCanvasElement.prototype.getContext = function () {
    ctx.canvas = this;
    return ctx;
  };
  w.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,';
  w.HTMLCanvasElement.prototype.toBlob = cb => cb(new w.Blob([]));

  /* Firebase is the one thing replaced. These two are defined as getters on
     purpose: the page's own bootstrap assigns them while it loads, and an
     assignment to a getter-only property does nothing, so the fake store wins
     without the harness having to race the page. */
  const fixed = (name, value) => Object.defineProperty(w, name, { get: () => value, configurable: true });
  fixed('__getFs', async () => fakeFs);
  fixed('claude', {
    use: async name =>
      name === 'downloads'
        ? {
            save: async ({ filename, data }) => {
              saved.push({ filename, data });
            },
          }
        : null,
  });
  fixed('__roleGate', async () => {
    /* what the page's own gate sets when the role document says admin */
    w.ROLE = opts.role || 'admin';
    w.__myUid = 'uid-test-owner';
    w.UID = w.__myUid;
    w.USEREMAIL = 'owner@example.com';
    return true;
  });
  w.__rawFs = () => fakeFs;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function boot(opts = {}) {
  /* opts.page lets a check run against another copy of the page (used once, to
     prove the build and the page it replaced render the same screens). */
  const html = readFileSync(opts.page || join(ROOT, 'index.html'), 'utf8');
  const fs = createFakeFs(opts.seed || {});
  const saved = [];
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push(String((e && e.message) || e)));
  const dom = new JSDOM(html, {
    url: 'https://ahmedeliwa0.github.io/Store/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
    resources: new LocalFiles(),
    beforeParse: w => installStubs(w, fs, opts, saved),
  });
  const w = dom.window;

  const ev = expr => w.eval(expr);
  const until = async (expr, ms = 4000, label = expr) => {
    const end = Date.now() + ms;
    for (;;) {
      let ok = false;
      try {
        ok = !!ev(expr);
      } catch (e) {
        ok = false;
      }
      if (ok) return true;
      if (Date.now() > end) throw new Error('timed out waiting for: ' + label);
      await sleep(5);
    }
  };

  await until('typeof ready!=="undefined" && ready===true', 5000, 'the app to finish loading');
  /* one more turn so the first snapshots have painted */
  await sleep(20);
  try {
    ev('render()');
  } catch (e) {
    /* render before the first paint is allowed to be a no-op */
  }

  const settle = async (ms = 3000) => {
    const end = Date.now() + ms;
    for (;;) {
      let pending = 0;
      try {
        pending = ev('typeof LF!=="undefined" ? LF.pending() : 0');
      } catch (e) {
        pending = 0;
      }
      if (!pending) break;
      if (Date.now() > end) throw new Error('timed out waiting for the write queue to empty');
      await sleep(5);
    }
    await sleep(10);
  };

  return {
    dom,
    window: w,
    fs,
    saved,
    errors,
    ev,
    until,
    settle,
    html: () => ev("document.getElementById('view').innerHTML + '\\n<!--MODAL-->\\n' + document.getElementById('modal').innerHTML + '\\n<!--SETTINGS-->\\n' + ((document.getElementById('setpg')||{}).outerHTML||'')"),
    click: sel => {
      const el = w.document.querySelector(sel);
      if (!el) throw new Error('no element for ' + sel);
      el.click();
    },
    setVal: (sel, value) => {
      const el = w.document.querySelector(sel);
      if (!el) throw new Error('no element for ' + sel);
      el.value = String(value);
      el.dispatchEvent(new w.Event('input', { bubbles: true }));
      el.dispatchEvent(new w.Event('change', { bubbles: true }));
    },
    close: () => dom.window.close(),
  };
}
