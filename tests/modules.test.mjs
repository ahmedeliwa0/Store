/* The modules under src/screens and src/data must not reach a page name through
   a dependency object by accident.

   When a part moves into a module, every page name it reads is rewritten to
   `pg.<name>()`. That rewrite is textual, and it has three ways to hit a name it
   must not touch:
     - a property read:        r.sales      becomes r.pg.sales()
                               d.close      becomes d.pg.close
     - an object key:          sales: x     becomes pg.sales(): x
                               close: x     becomes pg.close: x
     - a double prefix:        pg.pg.x()    from rewriting twice
   None of them is a syntax error, so nothing fails until a screen happens to run
   that line — which is how the backup restore and the reports table broke while
   they were being moved. This test fails on the shapes themselves. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const files = [
  ...readdirSync(join(ROOT, 'src/screens')).filter(f => f.endsWith('.ts')).map(f => join('src/screens', f)),
  ...readdirSync(join(ROOT, 'src/data')).filter(f => f.endsWith('.ts')).map(f => join('src/data', f)),
];

const BAD = [
  { re: /[\w$]\.pg\.[\w$]+/g, why: 'a property read rewritten into a dependency' },
  { re: /[{,]\s*pg\.[\w$]+(?:\(\))?\s*:/g, why: 'an object key rewritten into a dependency' },
  { re: /\bpg\.pg\./g, why: 'a name rewritten twice' },
];

test('no moved module reaches a page name through a property or a key', () => {
  const hits = [];
  for (const f of files) {
    const text = readFileSync(join(ROOT, f), 'utf8');
    for (const { re, why } of BAD) {
      for (const m of text.matchAll(re)) {
        const line = text.slice(0, m.index).split('\n').length;
        hits.push(`${f}:${line} ${why}: ${m[0]}`);
      }
    }
  }
  assert.deepEqual(hits, [], 'rewritten names that can only be a mistake:\n  ' + hits.join('\n  '));
});
