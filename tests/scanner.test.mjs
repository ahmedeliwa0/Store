/* The scanner sheet: when there is no camera (a desktop browser, or a phone
   that refused permission) the shop types the code instead, and what comes back
   must be the normalised code — the same normalisation every lookup uses. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './lib/dom.mjs';
import { seedData } from './lib/seed.mjs';

let app;
test.before(async () => {
  app = await boot({ seed: seedData() });
});
test.after(() => app.close());

test('a typed code comes back normalised and the sheet closes', async () => {
  app.ev("window.__got=null;scanSheet(c=>{window.__got=c},'مسح تجربة')");
  assert.ok(app.ev("!!document.getElementById('scm')"), 'the sheet must offer the manual code box');
  app.setVal('#scm', ' ٦٢٩١٠٤١٥٠٠٢١ ');
  app.click('#scgo');
  await app.settle(1000);
  assert.equal(app.ev('window.__got'), '629104150021');
  assert.equal(app.ev("document.getElementById('modal').innerHTML"), '', 'the sheet must close after a code');
});

test('an empty code keeps the sheet open and does not call back', async () => {
  app.ev("window.__got=null;scanSheet(c=>{window.__got=c})");
  app.setVal('#scm', '   ');
  app.click('#scgo');
  await app.settle(300);
  assert.equal(app.ev('window.__got'), null);
  assert.ok(app.ev("!!document.getElementById('scm')"), 'the sheet stays for another try');
  app.ev('close()');
});
