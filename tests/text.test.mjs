/* src/data/text.ts: the normalisation the shop's search depends on, the number
   the screens print, the piece count, and the CSV cell. */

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

test('norm folds the Arabic a search should ignore', () => {
  assert.equal(ev("norm('أحمد')"), 'احمد');
  assert.equal(ev("norm('إبراهيم')"), 'ابراهيم');
  assert.equal(ev("norm('مصطفى')"), 'مصطفي');
  assert.equal(ev("norm('مدرسة')"), 'مدرسه');
  assert.equal(ev("norm('  تيشيرت   قطن ')"), 'تيشيرت قطن');
  assert.equal(ev("norm('٢٥٠')"), '250');
  assert.equal(ev("norm(null)"), '');
});

test('a search for a piece finds it with either spelling', () => {
  assert.equal(ev("norm('بنطلون جينز').includes(norm('جينز'))"), true);
  assert.equal(ev("norm('أبيض') === norm('ابيض')"), true);
});

test('N prints a number the way the shop reads it', () => {
  assert.equal(ev('N(1234.567)'), '1,234.57');
  assert.equal(ev('N(0)'), '0');
  assert.equal(ev("N('')"), '0');
  assert.equal(ev('N(null)'), '0');
});

test('tot counts every size and colour of a piece', () => {
  assert.equal(ev("tot(items.find(i=>i.id==='it-tee'))"), 7);
  assert.equal(ev("tot(items.find(i=>i.id==='it-jacket'))"), 0);
});

test('csvEsc quotes only what has to be quoted', () => {
  assert.equal(ev("csvEsc('عادي')"), 'عادي');
  assert.equal(ev('csvEsc("a,b")'), '"a,b"');
  assert.equal(ev('csvEsc(\'say "hi"\')'), '"say ""hi"""');
  assert.equal(ev('csvEsc(null)'), '');
});
