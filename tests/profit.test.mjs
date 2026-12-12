/* The profit tab is switched off in the shop, so no screen golden ever renders
   it. That left the tab and the fixed-cost list under it untested while the
   sales screen was being moved. This turns the tab on, opens it on the seeded
   day, and checks the numbers it prints against the page's own maths. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './lib/dom.mjs';
import { seedData } from './lib/seed.mjs';

test('the profit tab shows the profit of the seeded day', async () => {
  const app = await boot({ seed: seedData() });
  try {
    const expected = app.ev(`(() => {
      PROFIT_ON = true;
      const S = sales.filter(s => !s.ret);
      return N(profitOf(S).p) + ' ج';
    })()`);
    app.ev("tab='sales';stab='e';sview='p';range='all';render()");
    await app.settle(2000);
    const shown = app.ev("document.getElementById('v10') ? document.getElementById('v10').textContent : null");
    assert.equal(shown, expected, 'the profit figure on the tab');
    assert.ok(app.ev("!!document.getElementById('ae')"), 'the fixed-cost list rendered its add button');
    assert.ok(
      app.ev("!!document.querySelector('#slist .sub')"),
      'the fixed-cost list rendered its note',
    );
  } finally {
    app.close();
  }
});
