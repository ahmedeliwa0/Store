/* The photos of a piece: where they are saved, how big they are, and what
   happens to the pieces that were saved before the change.

   A piece used to carry its cover twice, once as `photo` and once as
   `photos[0]`, so every picture took double the room in the document. The
   save now writes the array only; these tests hold that line for the piece,
   the stock box and the move to stock, and they hold the other half of it:
   a document that still has only `photo` must keep showing its picture and
   must come out of the next save as an ordinary `photos` array. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './lib/dom.mjs';
import { seedData } from './lib/seed.mjs';

const PHOTO = 'data:image/jpeg;base64,AAAA';
const LEGACY = 'data:image/jpeg;base64,OLDONE';

const itemWrites = app => app.fs.writes().filter(w => w.c === 'items' && w.op === 'set');
const stockWrites = app => app.fs.writes().filter(w => w.c === 'stock' && w.op !== 'delete');

/* the piece form, filled enough to save: one size, a name, a price */
const draft = (photos, extra = '') =>
  `edit(null);{const d=getEd();d.sizes=[{s:'M',t:'size',q:1}];d.cat='تيشيرتات';d.price='100';` +
  `d.photos=${photos};${extra}drawEd()}`;

test('a saved piece carries its photos once, in the array', async () => {
  const app = await boot({ seed: seedData() });
  try {
    app.ev(draft(`['${PHOTO}']`));
    app.fs.clearLog();
    app.click('#sv');
    await app.settle();
    const w = itemWrites(app);
    assert.equal(w.length, 1, 'the piece is written once');
    assert.equal('photo' in w[0].data, false, 'the duplicate field is gone');
    assert.deepEqual(w[0].data.photos, [PHOTO], 'the array keeps the picture');
  } finally {
    app.close();
  }
});

test('an older piece keeps its picture and loses the duplicate field on the next save', async () => {
  const seed = seedData();
  seed.items[0].photo = LEGACY;
  delete seed.items[0].photos;
  const app = await boot({ seed });
  try {
    assert.deepEqual(
      app.ev("JSON.stringify(photosOf(items.find(i=>i.id==='it-tee')))"),
      JSON.stringify([LEGACY]),
      'a piece saved before the change still reads its one picture'
    );
    assert.equal(
      app.ev(`gal(items.find(i=>i.id==='it-tee')).includes(${JSON.stringify(LEGACY)})`),
      true,
      'and the piece card shows it'
    );

    app.ev("edit('it-tee')");
    app.fs.clearLog();
    app.click('#sv');
    await app.settle();
    const w = itemWrites(app);
    assert.equal(w.length, 1, 'the edit writes the piece once');
    assert.equal('photo' in w[0].data, false, 'the old field is not written again');
    assert.deepEqual(w[0].data.photos, [LEGACY], 'the picture moved into the array, not lost');
  } finally {
    app.close();
  }
});

test('a stock box is saved without the duplicate field', async () => {
  const app = await boot({ seed: seedData() });
  try {
    app.ev(`stkDraft={cam:true,mode:null,G:null,items:[
      {u:'blob:test',d:'${PHOTO}',err:false},
      {u:'blob:test',d:'${LEGACY}',err:false}]};`);
    app.fs.clearLog();
    await app.ev('draftSave([[0,1]])');
    await app.settle();
    const w = stockWrites(app);
    assert.equal(w.length, 1, 'one box for the two photos');
    assert.equal('photo' in w[0].data, false, 'the box carries no duplicate field');
    assert.deepEqual(w[0].data.photos, [PHOTO, LEGACY]);
  } finally {
    app.close();
  }
});

test('the editor writes a stock box, and moving a piece to stock, without the duplicate field', async () => {
  const app = await boot({ seed: seedData() });
  try {
    /* the form opened on a new stock box */
    app.ev(`setEd({id:null,name:'تيشيرت',code:'',cat:'تيشيرتات',color:'',price:'100',photos:['${PHOTO}'],sizes:[{s:'M',q:1}],stockId:'stk-new',stockNew:true});drawEd()`);
    app.fs.clearLog();
    app.click('#sv');
    await app.settle();
    let w = stockWrites(app);
    assert.equal(w.length, 1, 'the box is written once');
    assert.equal('photo' in w[0].data, false, 'the box carries no duplicate field');
    assert.deepEqual(w[0].data.photos, [PHOTO]);

    /* the piece card's "send to stock" */
    app.fs.clearLog();
    await app.ev("toStock(items.find(i=>i.id==='it-jeans'))");
    await app.settle();
    w = stockWrites(app);
    assert.equal(w.length, 1, 'the move writes one box');
    assert.equal('photo' in w[0].data, false, 'the moved box carries no duplicate field');
    assert.deepEqual(w[0].data.photos, [], 'the piece had no picture, so the array is empty');
  } finally {
    app.close();
  }
});

test('the save guard stops a piece whose photos are too big and lets one under the cap through', async () => {
  const app = await boot({ seed: seedData() });
  try {
    app.ev(draft(`['x'.repeat(400000)]`));
    app.fs.clearLog();
    app.click('#sv');
    await app.settle();
    assert.equal(itemWrites(app).length, 0, 'nothing over the cap is saved');
    assert.match(app.ev("document.getElementById('toast').textContent"), /الصور كتيرة/);

    app.ev(draft(`['x'.repeat(390000)]`));
    app.fs.clearLog();
    app.click('#sv');
    await app.settle();
    assert.equal(itemWrites(app).length, 1, 'a piece under the cap still saves');
  } finally {
    app.close();
  }
});

/* the encoder: a stub for the canvas, so the ladder can be watched without a
   real JPEG. `cost` decides how heavy a picture comes back at a quality. */
const stubEncoder = app =>
  app.ev(`(() => {
    window.__enc = [];
    HTMLCanvasElement.prototype.toDataURL = function (type, q) {
      window.__enc.push({ w: this.width, h: this.height, q });
      const n = window.__cost ? window.__cost(q) : 5000;
      return 'data:image/jpeg;base64,' + 'x'.repeat(n);
    };
  })()`);
const calls = app => JSON.parse(app.ev('JSON.stringify(window.__enc)'));

test('the encoder keeps the longest side at 360 and steps down until the picture fits', async () => {
  const app = await boot({ seed: seedData() });
  try {
    stubEncoder(app);
    /* heavy at the top two qualities, light from .48 down */
    app.ev('window.__cost = q => q >= 0.5 ? 20000 : 9000');
    const out = app.ev('encodePhoto({width:1080,height:720})');
    const c = calls(app);
    assert.equal(c[0].w, 360, 'a 1080px photo is drawn at 360 first');
    assert.equal(c[0].h, 240, 'and keeps its shape');
    assert.equal(c.length, 3, 'it stopped at the first quality that fit');
    assert.ok(c[2].q < 0.5, 'the step that fit is a lighter quality than the two above it');
    assert.ok(out.length <= 12000, 'the picture fits the budget, got ' + out.length);

    /* a picture that is heavy at every quality is drawn smaller instead */
    app.ev('window.__enc = []; window.__cost = () => 20000');
    const small = app.ev('encodePhoto({width:1080,height:720})');
    const c2 = calls(app);
    assert.equal(c2.length, 7, 'the whole ladder is walked');
    assert.equal(c2[c2.length - 1].w, 224, 'the last step is the smallest one');
    assert.equal(small.slice(0, 23), 'data:image/jpeg;base64,', 'and it is still a data URL');
  } finally {
    app.close();
  }
});

test('a light picture is saved at the first step, and a small one is not enlarged', async () => {
  const app = await boot({ seed: seedData() });
  try {
    stubEncoder(app);
    app.ev('window.__cost = () => 5000');
    app.ev('encodePhoto({width:1080,height:1080})');
    assert.equal(calls(app).length, 1, 'a light picture stops at the first step');

    app.ev('window.__enc = []');
    app.ev('encodePhoto({width:200,height:150})');
    const c = calls(app);
    assert.equal(c[0].w, 200, 'a picture already under 360 is not blown up');
    assert.equal(c[0].h, 150);
  } finally {
    app.close();
  }
});
