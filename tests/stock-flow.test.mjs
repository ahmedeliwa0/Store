/* The stock photo flow and the drag, which the screen goldens do not reach.

   The goldens open the stock screen, the add sheet and the piece sheet, but they
   never build a draft from photos, never group them, and never drag a tile. This
   covers the grouping rule, the camera sheet's delete, the group sheet's split,
   and the drag helper handing the two boxes to the drop handler. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './lib/dom.mjs';
import { seedData } from './lib/seed.mjs';

const threePhotos = `stkDraft = { cam: true, mode: null, G: null, items: [
  { u: 'blob:test', d: 'data:image/png;base64,a', err: false },
  { u: 'blob:test', d: 'data:image/png;base64,b', err: false },
  { u: 'blob:test', d: 'data:image/png;base64,c', err: false },
] };`;

test('the grouping rule drops repeats and out of range indexes', async () => {
  const app = await boot({ seed: seedData() });
  try {
    assert.deepEqual(app.ev('JSON.stringify(normG([[0,1],[1,2],[5]],3))'), JSON.stringify([[0,1],[2]]));
    assert.deepEqual(app.ev('JSON.stringify(normG(null,3))'), JSON.stringify([[0],[1],[2]]), 'an empty choice is one group per photo');
    assert.deepEqual(app.ev('JSON.stringify(normG([[0,0,1],[2]],3))'), JSON.stringify([[0,0,1],[2]]), 'a repeat inside one group is left as it is');
  } finally {
    app.close();
  }
});

test('the camera sheet shows every photo and deletes one', async () => {
  const app = await boot({ seed: seedData() });
  try {
    app.ev(threePhotos + ' stkCam();');
    await app.settle(2000);
    assert.equal(app.ev("document.querySelectorAll('[data-cx]').length"), 3, 'three thumbnails');
    app.ev("document.querySelector('[data-cx=\"1\"]').click()");
    await app.settle(2000);
    assert.equal(app.ev("document.querySelectorAll('[data-cx]').length"), 2, 'one thumbnail deleted');
    assert.equal(app.ev('stkDraft.items.length'), 2, 'the draft lost the photo');
  } finally {
    app.close();
  }
});

test('the group sheet merges two photos by dragging and splits them again', async () => {
  const app = await boot({ seed: seedData() });
  try {
    app.ev(threePhotos + ' stkDraft.cam = false; stkGroup();');
    await app.settle(2000);
    assert.deepEqual(app.ev("JSON.stringify([...document.querySelectorAll('[data-m]')].map(b=>b.dataset.m))"), JSON.stringify(['sep','all','custom']), 'the mode buttons');
    app.ev("document.querySelector('[data-m=\"custom\"]').click()");
    await app.settle(2000);
    assert.equal(app.ev("document.querySelectorAll('.gt').length"), 3, 'custom starts with one photo each');

    /* drag tile 0 onto tile 1, the way a finger does it */
    app.ev(`(() => {
      const tiles = document.querySelectorAll('.gt');
      window.__t0 = tiles[0]; window.__t1 = tiles[1];
      const ev = (type, x, y) => {
        const e = new Event(type, { cancelable: true, bubbles: true });
        e.touches = [{ clientX: x, clientY: y }];
        return e;
      };
      window.__ev2 = ev;
      window.__t0.dispatchEvent(ev('touchstart', 10, 10));
    })()`);
    await new Promise(r => setTimeout(r, 400));
    app.ev(`document.elementFromPoint = () => window.__t1;
      window.__t0.dispatchEvent(window.__ev2('touchmove', 40, 40));
      window.__t0.dispatchEvent(window.__ev2('touchend', 40, 40));`);
    await new Promise(r => setTimeout(r, 100));
    assert.equal(app.ev('JSON.stringify(stkDraft.G)'), JSON.stringify([[1,0],[2]]), 'the drag merged the two photos into the one that was dropped on');
    assert.equal(app.ev("document.querySelectorAll('.gt').length"), 2, 'two groups left');

    app.ev("document.querySelector('[data-sp=\"0\"]').click()");
    await app.settle(2000);
    assert.equal(app.ev('JSON.stringify(stkDraft.G)'), JSON.stringify([[1],[0],[2]]), 'فك split the group again, in the order the group held them');
  } finally {
    app.close();
  }
});

test('dragging one tile onto another hands both boxes to the drop', async () => {
  const app = await boot({ seed: seedData() });
  try {
    app.ev(`(() => {
      const mk = id => { const d = document.createElement('div'); d.dataset.s = id; document.body.appendChild(d); return d; };
      const a = mk('box-a'), b = mk('box-b');
      window.__drop = null;
      dragTile(a, (from, to) => { window.__drop = [from, to]; });
      const ev = (type, x, y) => {
        const e = new Event(type, { cancelable: true, bubbles: true });
        e.touches = [{ clientX: x, clientY: y }];
        return e;
      };
      window.__a = a; window.__b = b; window.__ev = ev;
      a.dispatchEvent(ev('touchstart', 10, 10));
    })()`);
    await new Promise(r => setTimeout(r, 400));
    assert.equal(app.ev('window.__drag'), 1, 'the long press lifted the tile');
    app.ev(`document.elementFromPoint = () => window.__b;
      window.__a.dispatchEvent(window.__ev('touchmove', 40, 40));
      window.__a.dispatchEvent(window.__ev('touchend', 40, 40));`);
    await new Promise(r => setTimeout(r, 100));
    assert.equal(app.ev('JSON.stringify(window.__drop)'), JSON.stringify(['box-a', 'box-b']), 'the drop got both box ids');
  } finally {
    app.close();
  }
});
