/* Golden files: the screens and the saved documents the app produced before
   a move. Run the tests normally to compare; run with GOLDEN_UPDATE=1 to
   record a new baseline (only when a behaviour change is intended). */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const GOLDEN = join(HERE, '..', 'golden');

export const sha = s => createHash('sha256').update(s).digest('hex').slice(0, 16);

export function loadGolden(name) {
  const p = join(GOLDEN, name + '.json');
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null;
}

export function saveGolden(name, value) {
  mkdirSync(GOLDEN, { recursive: true });
  writeFileSync(join(GOLDEN, name + '.json'), JSON.stringify(value, null, 2) + '\n');
}

export const updating = () => process.env.GOLDEN_UPDATE === '1';

/* Generated ids carry a clock prefix and a random tail. They are stable
   because the harness freezes both, but they say nothing useful, so the
   golden names them id1, id2… in order of first appearance. */
export function labelIds(value) {
  const map = new Map();
  const walk = v => {
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') {
      const out = {};
      for (const [k, x] of Object.entries(v)) out[k] = walk(x);
      return out;
    }
    if (typeof v === 'string' && /^[a-z][0-9a-z]{8,}$/.test(v) && !/^[0-9a-f]{16}$/.test(v)) {
      if (!map.has(v)) map.set(v, 'id' + (map.size + 1));
      return map.get(v);
    }
    return v;
  };
  return walk(value);
}
