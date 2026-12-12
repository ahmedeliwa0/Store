// The typecheck gate. It covers every file in src on every run — not only the
// parts that have already been moved — because that is what caught the bugs in
// يومي: a name that does not exist, and a function written twice.
//
// The code is still one page of plain scripts, so most of what tsc reports is
// inference noise: `$('#x').onclick` on an Element, a function whose parameter
// types were guessed from its first call. Those are listed as NOISE and
// reported, but they do not fail the build; they disappear area by area as the
// parts become typed modules.
//
// SIGNAL codes are the mistakes that are bugs in any style of code:
//   2304 cannot find name           2448 used before it is declared
//   2393 duplicate implementation   2451 cannot redeclare a block variable
//   2551/2552 name or property typo
//
// A signal error that is already known (today: the eight functions the page
// defines twice) is listed in tests/typecheck-known.json by its source line, so
// moving that line between files does not change its identity. Any signal error
// that is not in that list fails the run.

import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SIGNAL = new Set([2304, 2393, 2448, 2451, 2551, 2552]);
const KNOWN = join(ROOT, 'tests/typecheck-known.json');

let out = '';
try {
  out = execFileSync('npx', ['tsc', '-p', 'tsconfig.json', '--pretty', 'false'], {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
} catch (e) {
  out = String(e.stdout || '') + String(e.stderr || '');
}

const errors = [];
for (const line of out.split('\n')) {
  const m = /^(.+?)\((\d+),(\d+)\): error TS(\d+): (.*)$/.exec(line.trim());
  if (m) errors.push({ file: m[1], line: +m[2], col: +m[3], code: +m[4], msg: m[5] });
}

/* A known issue is identified by the code plus the source line itself, so a
   move that shifts line numbers or changes the file keeps the same identity. */
const keyOf = e => {
  let text = '';
  try {
    text = readFileSync(join(ROOT, e.file), 'utf8').split('\n')[e.line - 1] || '';
  } catch (_) {}
  return e.code + ':' + text.trim();
};

const known = existsSync(KNOWN) ? JSON.parse(readFileSync(KNOWN, 'utf8')) : { known: [], noise: 0 };
const knownKeys = new Set(known.known);

const signal = errors.filter(e => SIGNAL.has(e.code));
const noise = errors.filter(e => !SIGNAL.has(e.code));
const unexpected = signal.filter(e => !knownKeys.has(keyOf(e)));

const seen = new Set(signal.map(keyOf));
const stale = known.known.filter(k => !seen.has(k));

for (const e of noise.slice(0, 3)) console.log(`  noise: ${e.file}(${e.line}): TS${e.code} ${e.msg}`);
console.log(`${errors.length} errors: ${signal.length} signal, ${noise.length} inference noise (not gated)`);
for (const k of [...seen]) console.log('  known: ' + k.slice(0, 160));

if (stale.length) {
  console.log(`${stale.length} known issue(s) no longer occur — remove them from tests/typecheck-known.json:`);
  for (const k of stale) console.log('  stale: ' + k.slice(0, 160));
}

if (unexpected.length) {
  console.error(`\n${unexpected.length} new typecheck error(s):`);
  for (const e of unexpected) console.error(`  ${e.file}(${e.line},${e.col}): TS${e.code} ${e.msg}`);
  process.exit(1);
}
console.log('typecheck: no new errors');
