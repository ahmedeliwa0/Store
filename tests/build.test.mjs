/* The build must stay honest: app.js is what the page runs, and it has to be
   exactly the parts in src/parts, in order, with nothing added or wrapped.
   These checks fail on a hand edit to app.js, a forgotten build, a part that
   was renamed out of order, and a page that still carries code inline. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(ROOT, p), 'utf8');

test('app.js is exactly the parts, concatenated in file-name order', () => {
  const parts = readdirSync(join(ROOT, 'src/parts'))
    .filter(f => f.endsWith('.ts'))
    .sort();
  assert.ok(parts.length > 0, 'src/parts is empty');
  const built = parts.map(p => read('src/parts/' + p)).join('');
  assert.equal(read('app.js'), built, 'app.js is stale or was edited by hand: run npm run build');
});

test('the parts keep the page scope: no module wrapper, no imports', () => {
  for (const p of readdirSync(join(ROOT, 'src/parts'))) {
    if (!p.endsWith('.ts')) continue;
    const text = read('src/parts/' + p);
    assert.ok(!/^\s*import\s/m.test(text), `${p} imports something; the parts share one page scope`);
    assert.ok(!/^\s*export\s/m.test(text), `${p} exports something; the parts share one page scope`);
  }
});

test('index.html loads app.js and carries no app code inline', () => {
  const html = read('index.html');
  assert.match(html, /<script src="app\.js\?v=[^"]+"><\/script>/, 'index.html must load app.js');
  const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)]
    .map(m => m[1].trim())
    .filter(Boolean);
  assert.deepEqual(inline, [], 'index.html still carries inline script code');
});

test('the script tag asks for the version the app reports', () => {
  const ver = /const APP_VER='([^']+)'/.exec(read('app.js'));
  assert.ok(ver, 'APP_VER not found in app.js');
  const tag = /<script src="app\.js\?v=([^"]+)"><\/script>/.exec(read('index.html'));
  assert.equal(tag[1], ver[1], 'the ?v= cache-buster and APP_VER disagree: run npm run build');
});

test('the web copy that Capacitor packages includes app.js', () => {
  const sync = read('scripts/sync-web.mjs');
  assert.match(sync, /'app\.js'/, 'scripts/sync-web.mjs must copy app.js into www/');
});
