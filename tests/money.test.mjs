/* The money math now lives in src/data/money.ts, so it can be checked on its own
   instead of only through a screen. These assertions pin the parts that the
   shop's numbers rest on: a total split across pieces adds up to the total, a
   split payment is read back exactly, and a colour's price beats the piece's. */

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
/* results are created inside the page's realm, so compare them as plain JSON
   instead of against this realm's Array/Object prototypes */
const j = expr => JSON.parse(JSON.stringify(app.ev(expr)));

test('splitC gives parts that add up to the amount, in whole piastres', () => {
  assert.deepEqual(j('splitC(100,3)'), [33.34, 33.33, 33.33]);
  assert.deepEqual(j('splitC(0.05,2)'), [0.03, 0.02]);
  assert.deepEqual(j('splitC(250,1)'), [250]);
  /* add the parts in piastres: adding floats drifts, the parts themselves do not */
  assert.equal(ev('splitC(1000,7).reduce((a,b)=>a+Math.round(b*100),0)'), 100000);
});

test('lpOf prefers the colour price, then the size price, then the piece price', () => {
  // it-tee: أسود is 260 in size M, أبيض is 250, size L أسود has no price of its own
  assert.equal(ev("lpOf(items.find(i=>i.id==='it-tee'),{i:0,c:'أسود'})"), 260);
  assert.equal(ev("lpOf(items.find(i=>i.id==='it-tee'),{i:0,c:'أبيض'})"), 250);
  assert.equal(ev("lpOf(items.find(i=>i.id==='it-jeans'),{i:1,c:''})"), 450);
});

test('alloc spreads a discounted total over the pieces and keeps the sum exact', () => {
  const r = j(`(() => {
    const tee = items.find(i => i.id === 'it-tee'), jeans = items.find(i => i.id === 'it-jeans');
    const L = [{ l: { i: 0, c: 'أبيض', n: 1, p: '' }, it: tee }, { l: { i: 1, c: '', n: 2, p: '' }, it: jeans }];
    const c = { L, isF: () => false, T: 1000 };
    const out = alloc(c);
    return { cents: out.map(e => e.cents), sum: out.reduce((a, e) => a + e.cents, 0) };
  })()`);
  assert.equal(r.sum, 100000);
  assert.equal(r.cents.length, 3);
});

test('a typed line price is kept exactly when the total is spread', () => {
  const r = j(`(() => {
    const tee = items.find(i => i.id === 'it-tee'), jeans = items.find(i => i.id === 'it-jeans');
    const L = [{ l: { i: 0, c: 'أبيض', n: 1, p: '200' }, it: tee }, { l: { i: 1, c: '', n: 1, p: '' }, it: jeans }];
    const c = { L, isF: l => l.p !== '' && +l.p >= 0, T: 500 };
    const out = alloc(c);
    return out.map(e => e.cents);
  })()`);
  assert.equal(r[0], 20000);
  assert.equal(r[1], 30000);
});

test('the wallet part of a sale is read back in proportion', () => {
  assert.equal(ev("walOf({pay:'wallet',price:100},40)"), 40);
  assert.equal(ev("walOf({pay:'split',price:100,wal:40},25)"), 10);
  assert.equal(ev("walOf({pay:'cash',price:100},40)"), 0);
});

test('cash and wallet totals subtract the returns', () => {
  const r = j(`payTot(
    [{price:250,pay:'cash'},{price:400,pay:'split',wal:100}],
    [{price:250,pay:'cash',refund:250}]
  )`);
  assert.deepEqual(r, { wallet: 100, cash: 300 });
});

test('the discount of a line is a percentage and an amount', () => {
  assert.deepEqual(j("dv(items.find(i=>i.id==='it-tee'),{i:0,c:'أبيض',n:1,p:'200'})"), { pct: 20, amt: 50 });
  assert.deepEqual(j("dv(items.find(i=>i.id==='it-tee'),{i:0,c:'أبيض',n:1,p:''})"), { pct: '', amt: '' });
});
