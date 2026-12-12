/* Every name a part declares at the top level must still be declared under the
   same name in the built page.

   esbuild renames a page binding when a moved module happens to use that name
   itself, and the rename is silent: the app keeps working except the lines that
   read the renamed name, which now read a different value. That is how the day
   auto-close lost `days` and how the expense sheet lost `close()` while every
   screen still rendered. This test compares the names the parts declare with the
   names the built file declares, and fails on any that quietly changed. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DECL = /^(?:export\s+)?(?:async\s+)?(?:function|const|let|var|class)\s+([A-Za-z_$][\w$]*)/;

function declared(text) {
  const out = new Set();
  for (const line of text.split('\n')) {
    const m = DECL.exec(line);
    if (m) out.add(m[1]);
  }
  return out;
}

test('no page name is silently renamed by the build', () => {
  const parts = new Set();
  for (const f of readdirSync(join(ROOT, 'src/parts')).filter(f => f.endsWith('.ts'))) {
    for (const n of declared(readFileSync(join(ROOT, 'src/parts', f), 'utf8'))) parts.add(n);
  }
  const built = declared(readFileSync(join(ROOT, 'app.js'), 'utf8'));
  /* A name the parts declare and the build never emits is dead code the
     bundler dropped, which is harmless. A name that comes back with a number on
     the end is the rename this test is for. */
  const renamed = [...parts]
    .filter(n => !built.has(n) && [...built].some(b => new RegExp(`^${n.replace(/\$/g, '\\$')}\\d+$`).test(b)))
    .sort();
  assert.deepEqual(renamed, [], `renamed by the build: ${renamed.join(', ')}`);
});
