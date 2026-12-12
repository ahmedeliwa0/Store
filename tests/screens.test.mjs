/* One hash per screen, taken from the page as it renders today.
   A move that changes any pixel of any screen fails here with the exact
   before/after HTML in the assertion message. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './lib/dom.mjs';
import { seedData } from './lib/seed.mjs';
import { loadGolden, saveGolden, sha, updating } from './lib/golden.mjs';

const SCREENS = [
  { name: 'inventory', open: ev => ev("tab='inv';render()") },
  { name: 'inventory-search', open: ev => ev("tab='inv';setQ('جينز');render()") },
  { name: 'inventory-filter-loc', open: ev => ev("tab='inv';setQ('');lowF=false;setFQ({loc:new Set(['أ'])});render()") },
  { name: 'inventory-filter-size', open: ev => ev("tab='inv';setFQ({__size:new Set(['M'])});render()") },
  { name: 'inventory-shortages-filter', open: ev => ev("tab='inv';setFQ({});lowF=true;render()") },
  { name: 'sales-accounts', open: ev => ev("tab='sales';stab='e';sview='n';render()") },
  { name: 'sales-orders', open: ev => ev("tab='sales';stab='s';sview='o';render()") },
  { name: 'sales-orders-returns', open: ev => ev("tab='sales';stab='r';sview='o';render()") },
  { name: 'sales-orders-days', open: ev => ev("tab='sales';stab='d';sview='o';render()") },
  { name: 'sales-week', open: ev => ev("tab='sales';stab='e';sview='n';range='week';render()") },
  { name: 'sales-all', open: ev => ev("tab='sales';stab='e';sview='n';range='all';render()") },
  { name: 'stock', open: ev => ev("tab='stk';render()") },
  /* the filter and the mode belong to the stock screen now, so the screens are
     opened the way the shop opens them: by pressing the chip and the menu */
  { name: 'stock-filter-code', open: ev => ev("tab='stk';render();document.querySelector('[data-sf=\"code\"]').click()") },
  { name: 'stock-edit-mode', open: ev => ev("tab='stk';setStockMode('del');stockState.sel.add('stk-1');render()") },
  { name: 'stock-add', open: ev => ev("tab='stk';render();stkAdd()") },
  { name: 'stock-item-sheet', open: ev => ev("tab='stk';render();stkShow('stk-1')") },
  { name: 'item-sheet', open: ev => ev("show('it-tee')") },
  { name: 'item-sheet-colors', open: ev => ev("show('it-jeans')") },
  { name: 'order-picker', open: ev => ev("tab='inv';render();openOrder()") },
  { name: 'order-with-lines', open: ev => ev("addLine('it-tee',0,'أبيض');addLine('it-jeans',1,'');drawOrder()") },
  { name: 'order-split', open: ev => ev("addLine('it-tee',0,'أبيض');setOrdPay('split');drawOrder()") },
  { name: 'order-discount', open: ev => ev("addLine('it-tee',0,'أبيض');getOrd()[0].p='200';setOrdAuto(false);setOrdT('200');drawOrder()") },
  { name: 'day-end', open: ev => ev('dayEnd()') },
  { name: 'tools', open: ev => ev('toolsSheet()') },
  { name: 'reports', open: ev => ev('openReports()') },
  { name: 'sale-detail', open: ev => ev("tab='sales';stab='s';render();saleDetail('o-seed-1')") },
  { name: 'return-sheet', open: ev => ev("tab='sales';stab='s';render();retOrder('o-seed-1')") },
  { name: 'scan-card', open: ev => ev("openScanResult('629104150021')") },
  { name: 'scan-unknown-code', open: ev => ev("openScanResult('1111111111111')") },
  { name: 'users', open: ev => ev('openUsers()') },
  { name: 'labels', open: ev => ev("openLabels()") },
  { name: 'advanced', open: ev => ev('openAdvanced()') },
  { name: 'stock-count', open: ev => ev('countSheet()') },
  { name: 'reorder-shortages', open: ev => ev('openReorder()') },
  { name: 'csv-export', open: ev => ev('openCsv()') },
  { name: 'sizes', open: ev => ev('openSizes()') },
  { name: 'days-log', open: ev => ev('daysSheet()') },
];

async function capture(s) {
  const app = await boot({ seed: seedData() });
  try {
    s.open(app.ev);
    await app.settle(2000);
    return app.html();
  } finally {
    app.close();
  }
}

test('every screen renders exactly as the baseline', async t => {
  const golden = loadGolden('screens') || {};
  const next = {};
  const failures = [];
  for (const s of SCREENS) {
    const html = await capture(s);
    next[s.name] = { sha: sha(html), html };
    if (updating() || !golden[s.name]) continue;
    if (golden[s.name].sha !== next[s.name].sha) {
      failures.push(s.name);
      const a = golden[s.name].html;
      let i = 0;
      while (i < a.length && i < html.length && a[i] === html[i]) i++;
      assert.fail(
        `screen "${s.name}" changed at char ${i}\n  before: ${JSON.stringify(a.slice(Math.max(0, i - 60), i + 120))}\n  after:  ${JSON.stringify(html.slice(Math.max(0, i - 60), i + 120))}`,
      );
    }
  }
  if (updating() || Object.keys(golden).length === 0) saveGolden('screens', next);
  assert.deepEqual(failures, [], 'screens changed: ' + failures.join(', '));
  t.diagnostic(`${SCREENS.length} screens match the baseline`);
});
