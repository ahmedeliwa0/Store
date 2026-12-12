/* The theme paints the page through a data attribute on <html>, which the screen
   goldens do not capture (they compare the view's HTML). This checks the theme
   still applies at boot and still saves the choice. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './lib/dom.mjs';
import { seedData } from './lib/seed.mjs';

test('the theme paints at boot and a change is saved', async () => {
  const app = await boot({ seed: seedData() });
  try {
    const at = app.ev('document.documentElement.dataset.jt');
    assert.equal(at, 'dark', 'the page paints the saved theme at boot');
    app.ev("setTheme('light')");
    assert.equal(app.ev('document.documentElement.dataset.jt'), 'light', 'the new theme painted');
    assert.equal(app.ev("localStorage.getItem('jard-theme')"), 'light', 'the choice was saved');
  } finally {
    app.close();
  }
});
