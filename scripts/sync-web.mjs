// Copies the web app that lives at the repo root into www/, the folder Capacitor
// packages into the Android app. The root copy stays untouched: it is what GitHub
// Pages serves at https://ahmedeliwa0.github.io/Store/.
import { mkdirSync, copyFileSync, readFileSync, writeFileSync, rmSync } from 'node:fs';

const FILES = [
  'index.html',
  'app.js',
  'native.js',
  'scan.js',
  'zxing.min.js',
  'sw.js',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'apple-touch-icon.png',
];

rmSync('www', { recursive: true, force: true });
mkdirSync('www', { recursive: true });
for (const f of FILES) copyFileSync(f, `www/${f}`);

// native.js is the APK-only shim (back button, printing, downloads). It is added to
// the copy in www/ so the page served from GitHub Pages stays exactly as it was.
const html = readFileSync('www/index.html', 'utf8');
if (!html.includes('native.js')) {
  const tag = '<script src="native.js"></script>';
  const i = html.lastIndexOf('</body>');
  writeFileSync('www/index.html', i >= 0 ? html.slice(0, i) + tag + html.slice(i) : html + tag);
}

console.log(`www/ ready (${FILES.length} files): ${FILES.join(', ')}`);
