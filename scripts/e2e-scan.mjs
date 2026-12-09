// End-to-end check of the scan flow inside the real APK, driven through the WebView's
// DevTools socket (the same protocol chrome://inspect uses):
//
//   1. stand in for the inventory list (the app normally reads it from Firestore, and this
//      machine has no login for his shop's data),
//   2. open the scanner from the order sheet,
//   3. hand the gallery input a real EAN-13 picture that was pushed to the phone's gallery,
//   4. wait for the app to decode it, look it up and open the item card,
//   5. check the card shows the item, and that an unknown code offers to create the item.
//
// Run it on a booted emulator with the APK installed:  node scripts/e2e-scan.mjs
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const PKG = 'com.ahmedeliwa.store';
// The picture is pushed to the app's own folder: an app may read its own files without the
// media permissions a photo in /sdcard/Pictures would need, and this machine cannot tap
// through the system photo picker. It is the same file input the picker fills.
const IMAGE = process.env.E2E_IMAGE || '/sdcard/Android/data/com.ahmedeliwa.store/files/ean13.png';
const CODE = process.env.E2E_CODE || '6291041500213';
const ITEM = 'تيشيرت تجريبي';

const adb = (...args) => execFileSync('adb', args, { encoding: 'utf8' }).trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log('[e2e]', ...a);
const fail = (msg) => { console.error('[e2e] FAIL:', msg); process.exit(1); };

async function connect() {
  adb('shell', 'am', 'start', '-n', `${PKG}/.MainActivity`);
  let pid = '';
  for (let i = 0; i < 20 && !pid; i++) {
    try { pid = adb('shell', 'pidof', PKG); } catch (e) { pid = ''; }
    if (!pid) await sleep(500);
  }
  if (!pid) fail('the app did not start');
  await sleep(1500);
  adb('forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`);
  for (let i = 0; i < 30; i++) {
    try {
      const targets = await (await fetch('http://127.0.0.1:9222/json')).json();
      const page = targets.find((t) => t.type === 'page' && /localhost/.test(t.url || ''));
      if (page) return page.webSocketDebuggerUrl;
    } catch (e) { /* not up yet */ }
    await sleep(500);
  }
  return fail('could not reach the WebView devtools socket');
}

function client(url) {
  const ws = new WebSocket(url);
  let id = 0;
  const waiting = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    const p = waiting.get(msg.id);
    if (!p) return;
    waiting.delete(msg.id);
    msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result);
  });
  const ready = new Promise((res, rej) => {
    ws.addEventListener('open', res);
    ws.addEventListener('error', () => rej(new Error('websocket failed')));
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const mid = ++id;
    waiting.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  return { ws, ready, send };
}

async function main() {
  const wsUrl = await connect();
  const c = client(wsUrl);
  await c.ready;
  await c.send('Runtime.enable');
  await c.send('DOM.enable');
  await c.send('Page.enable');

  const evaluate = async (expression) => {
    const r = await c.send('Runtime.evaluate', {
      expression, awaitPromise: true, returnByValue: true, allowUnsafeEvalBlockedByCSP: true,
    });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' ' + (r.exceptionDetails.exception?.description || ''));
    return r.result?.value;
  };

  const diagnose = async () => {
    try {
      const info = await evaluate(`JSON.stringify({
        sheet: (document.querySelector('.sh')||{}).innerText||'',
        gal: (document.getElementById('scgal')||{}).textContent||'',
        files: (document.getElementById('scfile')||{}).files ? document.getElementById('scfile').files.length : -1,
        modal: !!document.querySelector('#modal .sh')
      })`);
      log('page state:', info);
    } catch (e) { log('page state unavailable:', e.message); }
  };

  const waitFor = async (expression, ms, what) => {
    const until = Date.now() + ms;
    while (Date.now() < until) {
      try { if (await evaluate(expression)) return true; } catch (e) { /* page busy */ }
      await sleep(400);
    }
    await diagnose();
    return fail('timed out waiting for ' + what);
  };

  // the app's script has to be up before we poke at it
  await waitFor("typeof scanForOrder==='function' && typeof openScanResult==='function'", 30000, 'the app script');
  const shell = await evaluate("typeof window.StoreScan==='object'");
  log('StoreScan present:', shell);
  if (!shell) fail('scan.js did not load inside the app');

  // 1. stand-in inventory: one item whose barcode is the code in the picture
  // the barcode of a coloured variant lives on the colour entry (that is how the app stores it)
  await evaluate(`items=[{id:'e2e-1',name:${JSON.stringify(ITEM)},code:'',cat:'تيشيرت',loc:'أ',price:250,
    photo:'',bc:${JSON.stringify(CODE)},
    sizes:[{s:'M',t:'size',q:3,cq:[{c:'أحمر',q:3,bc:${JSON.stringify(CODE)}}]}]}];true`);
  log('inventory stubbed with one item for', CODE);

  // 2. open the scanner
  await evaluate('scanForOrder(); true');
  await waitFor("!!document.getElementById('scfile')", 8000, 'the scan sheet');

  // 3. give the gallery input the real picture (same input the photo picker fills)
  const doc = await c.send('DOM.getDocument', { depth: -1 });
  const { nodeId } = await c.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#scfile' });
  if (!nodeId) fail('the gallery input is missing');
  await c.send('DOM.setFileInputFiles', { files: [IMAGE], nodeId });
  await sleep(1200);
  // some builds set the files without firing change; the app starts by writing a note in #scgal
  const started = await evaluate("(function(){const g=document.getElementById('scgal');return !!(g&&g.textContent)})()");
  if (!started) {
    await evaluate("(function(){const i=document.getElementById('scfile');if(i)i.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
    log('fired the change event by hand');
  }
  log('handed the picture to the gallery input');

  // 4. the card has to open with the item that code belongs to
  await waitFor(`(function(){const s=document.querySelector('.sh');return !!(s&&s.innerText.includes(${JSON.stringify(ITEM)}))})()`,
    20000, 'the item card');
  const card = await evaluate("document.querySelector('.sh').innerText");
  log('card text:', JSON.stringify(card.replace(/\s+/g, ' ').slice(0, 220)));
  for (const needle of [ITEM, CODE, '250', 'أضف للأوردر', 'تعديل', 'ملصق']) {
    if (!card.includes(needle)) fail(`the card is missing "${needle}"`);
  }
  const qty = await evaluate("(document.querySelector('.sh').innerText.match(/\\b3\\b/)||[])[0]");
  if (!qty) fail('the card does not show the available quantity');
  log('PASS: gallery picture -> decode -> item card');

  // a screenshot of the card for the report (the login lock is only there because this
  // machine has no shop account; the card is what we are looking at)
  await evaluate("(function(){const l=document.getElementById('lock');if(l)l.style.display='none';return true})()");
  const shot = await c.send('Page.captureScreenshot', { format: 'png' });
  writeFileSync('scan-card.png', Buffer.from(shot.data, 'base64'));
  log('screenshot written to scan-card.png');

  // 5. a code that is not in the inventory offers to create the item
  await evaluate('items=[]; true');
  await evaluate('scanForOrder(); true');
  await waitFor("!!document.getElementById('scfile')", 8000, 'the scan sheet again');
  const doc2 = await c.send('DOM.getDocument', { depth: -1 });
  const q2 = await c.send('DOM.querySelector', { nodeId: doc2.root.nodeId, selector: '#scfile' });
  await c.send('DOM.setFileInputFiles', { files: [IMAGE], nodeId: q2.nodeId });
  await sleep(1200);
  const started2 = await evaluate("(function(){const g=document.getElementById('scgal');return !!(g&&g.textContent)})()");
  if (!started2) {
    await evaluate("(function(){const i=document.getElementById('scfile');if(i)i.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
  }
  await waitFor("(function(){const s=document.querySelector('.sh');return !!(s&&s.innerText.includes('مفيش قطعة بالكود ده'))})()",
    20000, 'the unknown-code sheet');
  const unknown = await evaluate("document.querySelector('.sh').innerText");
  if (!unknown.includes('أضف قطعة بالكود ده')) fail('the unknown-code sheet does not offer to create the item');
  if (!unknown.includes(CODE)) fail('the unknown-code sheet does not show the scanned code');
  log('PASS: unknown code -> create with the code filled in');

  c.ws.close();
  log('all checks passed');
}

main().catch((e) => fail(e.stack || String(e)));
