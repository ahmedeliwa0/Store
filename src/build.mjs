// Builds app.js from the TypeScript parts in src/parts.
//
// Step 1 of the migration: the parts are plain scripts, not modules, and they
// share one top-level scope — exactly like the two inline <script> blocks they
// were cut from. So the build is a plain concatenation in file-name order: the
// output is the same code the page used to carry inline, nothing is rewritten,
// reordered, minified or wrapped. (A wrapper would hide the page-scope names
// that native.js and the scan card reach for, and that would change behaviour.)
//
// Later steps move areas into real modules under src/data and src/screens; from
// then on this file bundles them with esbuild and the parts shrink to the glue
// that has not moved yet.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const dir = new URL('./parts/', import.meta.url);
const parts = readdirSync(dir)
  .filter(f => f.endsWith('.ts'))
  .sort();
if (!parts.length) throw new Error('no parts in src/parts');

let body = '';
for (const [i, f] of parts.entries()) {
  const text = readFileSync(new URL(f, dir), 'utf8');
  // A part that does not end with a newline would be glued to the next one's
  // first line. Fail loudly instead of producing code that still parses.
  if (i < parts.length - 1 && !text.endsWith('\n')) {
    throw new Error(`${f} does not end with a newline; the concatenation would join two lines`);
  }
  body += text;
}

writeFileSync(new URL('../app.js', import.meta.url), body);

/* The page asks for app.js?v=<version> so a new build is never served from a
   stale cache. Keep that number equal to the version the app reports, so the
   two can never drift apart. */
const ver = /const APP_VER='([^']+)'/.exec(body);
const htmlPath = new URL('../index.html', import.meta.url);
const html = readFileSync(htmlPath, 'utf8');
if (ver) {
  const next = html.replace(/(<script src="app\.js\?v=)[^"]*(")/, `$1${ver[1]}$2`);
  if (next !== html) writeFileSync(htmlPath, next);
}

console.log(`app.js: ${parts.length} parts, ${body.length} bytes, v${ver ? ver[1] : '?'}`);
