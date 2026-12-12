/* The item editor's save: one tap saves one piece. A second tap while the first
   is still saving must not create another piece, and a retry after a failed
   save must write to the same document instead of making a new one. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './lib/dom.mjs';
import { seedData } from './lib/seed.mjs';

const openEditor = app =>
  app.ev("edit(null);const d=getEd();d.sizes=[{s:'M',t:'size',q:1}];d.cat='تيشيرتات';d.price='100';drawEd()");

const itemWrites = app => app.fs.writes().filter(w => w.c === 'items' && w.op === 'set');

test('a fast double tap saves the new piece once', async () => {
  const app = await boot({ seed: seedData() });
  try {
    openEditor(app);
    app.fs.clearLog();
    /* two taps in the same turn: the second lands while the first is still saving */
    app.ev("document.getElementById('sv').click();document.getElementById('sv').click()");
    await app.settle();
    const writes = itemWrites(app);
    assert.equal(writes.length, 1, 'the piece must be written once, not ' + writes.length + ' times');
    assert.equal(app.ev('items.length'), seedData().items.length + 1);
  } finally {
    app.close();
  }
});

test('a retry after a failed save reuses the same id', async () => {
  const app = await boot({ seed: seedData() });
  try {
    openEditor(app);
    app.fs.clearLog();
    /* make the first write fail, the way a dropped connection would */
    const realSet = app.fs.collection;
    app.ev('window.__failNext = true');
    app.ev(`(() => { const d = LF.db.collection('items'); const doc = d.doc.bind(d);
      LF.db.collection = c => c === 'items'
        ? { ...d, doc: id => { const h = doc(id); return { ...h, set: x => (window.__failNext ? (window.__failNext = false, Promise.reject(new Error('offline'))) : h.set(x)) } } }
        : LF.db.collection(c); })()`);
    app.ev("document.getElementById('sv').click()");
    await new Promise(r => setTimeout(r, 60));
    app.ev("document.getElementById('sv').click()");
    await app.settle();
    const writes = itemWrites(app);
    assert.equal(writes.length, 1, 'the retry must write the same piece again, not a second one');
    assert.equal(app.ev('items.length'), seedData().items.length + 1);
  } finally {
    app.close();
  }
});
