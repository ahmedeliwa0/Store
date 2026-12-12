/* The shop's real operations, driven through the real UI: a cash sale, a sale
   split between cash and the wallet, a return, closing the day, a barcode
   scan that ends in a sale, and a backup out and back in.

   What is compared is what the app SAVED: the ordered log of writes plus the
   documents that ended up in the store. A move that changes a price, a
   rounding, a restock amount or the order of writes fails here even if the
   screen still looks right. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './lib/dom.mjs';
import { seedData } from './lib/seed.mjs';
import { loadGolden, saveGolden, updating, labelIds } from './lib/golden.mjs';

async function withApp(fn) {
  const app = await boot({ seed: seedData() });
  try {
    app.fs.clearLog();
    const out = await fn(app);
    return labelIds(out);
  } finally {
    app.close();
  }
}

const saved = app => ({
  writes: app.fs.writes(),
  state: app.fs.state(),
  toast: app.ev("document.getElementById('toast').textContent"),
});

/* one piece of the tee, size M in white, into a fresh order */
async function addTee(app) {
  app.ev("tab='inv';render()");
  app.click('#ordb');
  app.click('[data-pk="it-tee"]');
  app.click('[data-cs="0"]');
  app.click('[data-cc="أبيض"]');
  app.click('#cvo');
  await app.settle();
}

const OPS = {
  'sell-cash': app =>
    withApp(async a => {
      await addTee(a);
      a.click('#ok');
      await a.settle();
      return saved(a);
    }),

  'sell-split-payment': app =>
    withApp(async a => {
      await addTee(a);
      a.click('[data-pay="split"]');
      a.setVal('#spw', '100');
      await a.settle();
      a.click('#ok');
      await a.settle();
      return saved(a);
    }),

  'sell-with-discount': app =>
    withApp(async a => {
      await addTee(a);
      a.setVal('#odp', '20');
      await a.settle();
      a.click('#ok');
      await a.settle();
      return saved(a);
    }),

  'return-one-piece': app =>
    withApp(async a => {
      a.ev("tab='sales';stab='s';sview='o';render()");
      a.ev("retOrder('o-seed-1')");
      a.setVal('.rn[data-i="0"]', '1');
      a.click('#rok');
      await a.settle();
      return saved(a);
    }),

  'close-day': app =>
    withApp(async a => {
      a.ev('dayEnd()');
      a.setVal('#cc', '1500');
      a.click('#ce');
      a.click('#yes');
      await a.settle();
      return saved(a);
    }),

  'scan-barcode-then-sell': app =>
    withApp(async a => {
      a.ev("openScanResult('629104150021')");
      a.click('#sadd');
      a.click('[data-cs="0"]');
      a.click('[data-cc="أسود"]');
      a.click('#cvo');
      await a.settle();
      const order = a.ev("document.querySelectorAll('.sz').length");
      a.click('#ok');
      await a.settle();
      return { order, ...saved(a) };
    }),

  'backup-export': app =>
    withApp(async a => {
      await a.ev('doBackup()');
      await a.settle();
      assert.equal(a.saved.length, 1, 'the backup must be written exactly once');
      const { filename, data } = a.saved[0];
      return { filename, backup: JSON.parse(data), ...saved(a) };
    }),

  'backup-import': app =>
    withApp(async a => {
      const payload = seedData();
      payload.items[0].price = 275;
      payload.sales.push({
        id: 's-import-1',
        itemId: 'it-jeans',
        name: 'بنطلون جينز',
        color: '',
        code: '629104150022',
        size: '42',
        st: 'size',
        list: 450,
        price: 430,
        oid: 'o-import-1',
        ts: Date.UTC(2026, 11, 11, 10, 0, 0),
        pay: 'cash',
      });
      a.ev('window.__imp=' + JSON.stringify({ app: 'jard-almahal', v: 2, ts: Date.UTC(2026, 11, 12, 9, 0, 0), ...payload }));
      a.ev("doRestore(new File([JSON.stringify(window.__imp)],'backup.json',{type:'application/json'}))");
      await a.until("!!document.getElementById('yes')", 3000, 'the restore confirmation');
      a.click('#yes');
      await a.settle();
      return saved(a);
    }),
};

test('the shop operations save exactly what the baseline recorded', async () => {
  const golden = loadGolden('ops') || {};
  const next = {};
  const failures = [];
  for (const [name, run] of Object.entries(OPS)) {
    const got = await run();
    next[name] = got;
    if (updating() || !golden[name]) continue;
    try {
      assert.deepEqual(got, golden[name]);
    } catch (e) {
      failures.push(name);
      assert.fail(`operation "${name}" changed:\n${e.message}`);
    }
  }
  if (updating() || Object.keys(golden).length === 0) saveGolden('ops', next);
  assert.deepEqual(failures, [], 'operations changed: ' + failures.join(', '));
});
