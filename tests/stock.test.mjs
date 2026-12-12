/* The bulk-delete bar in the stock screen is fixed to the bottom of the window.
   The page already reserves 80px for the fixed buttons, so a bar that is taller
   than that (a narrow screen wraps its buttons, and a phone adds a bottom safe
   area) used to sit on top of the last row of cards. The stock grid now reserves
   the difference, measured from the bar itself. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './lib/dom.mjs';
import { seedData } from './lib/seed.mjs';

let app;
test.before(async () => {
  app = await boot({ seed: seedData() });
});
test.after(() => app.close());
const ev = expr => app.ev(expr);

test('the reserve is the bar height that the page does not already hold', () => {
  assert.equal(ev('mbarReserve(48)'), 0, 'a 48px bar fits inside the 80px the page reserves');
  assert.equal(ev('mbarReserve(80)'), 14, 'the bar also sits 14px off the bottom');
  assert.equal(ev('mbarReserve(96)'), 30);
  assert.equal(ev('mbarReserve(120)'), 54);
  assert.equal(ev('mbarReserve(0)'), 0);
});

test('the stock grid reserves the bar while the bar is there, and not otherwise', () => {
  ev("tab='stk';stkMode='del';stkSel.add('stk-1');render()");
  const on = ev("document.getElementById('sgrid').style.paddingBottom");
  assert.match(String(on), /calc\(/, 'the grid must reserve room for the bar');
  assert.match(String(on), /safe-area-inset-bottom/, 'and for the phone bottom safe area');

  ev("stkMode=null;stkSel.clear();stkShell=null;render()");
  assert.equal(ev("document.getElementById('sgrid').style.paddingBottom"), '', 'no bar, no reserve');
});
