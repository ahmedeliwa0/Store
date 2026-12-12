/* The page variables are one state object now. The screens still read and write
   them by their old names, so this proves the two directions agree and that a
   value survives leaving a screen and coming back - the failure the screen
   goldens cannot see, because they open every screen fresh. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './lib/dom.mjs';
import { seedData } from './lib/seed.mjs';

test('a value written on a screen is still there when you come back', async () => {
  const app = await boot({ seed: seedData() });
  try {
    /* open the sales screen, choose the returns tab, draw it */
    app.ev("goTab('sales');sview='o';stab='r';render()");
    assert.equal(app.ev('STATE.stab'), 'r', 'the write reached the state');
    assert.ok(app.ev("!!document.querySelector('[data-st=\"r\"].on')"), 'the returns tab is the chosen one');

    /* leave for another tab and come back */
    app.ev("goTab('inv');render()");
    assert.equal(app.ev('STATE.tab'), 'inv');
    app.ev("goTab('sales');render()");
    assert.equal(app.ev('STATE.stab'), 'r', 'the choice survived leaving the tab');
    assert.ok(app.ev("!!document.querySelector('[data-st=\"r\"].on')"), 'the returns tab is still the chosen one');

    /* and the other direction: a screen writing through the old name */
    app.ev("setQ('جينز')");
    assert.equal(app.ev('STATE.q'), 'جينز', 'a screen write lands in the state');
    assert.equal(app.ev('q'), 'جينز', 'the old name reads the same value');
  } finally {
    app.close();
  }
});
