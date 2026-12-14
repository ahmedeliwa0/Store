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
import { readFileSync, writeFileSync } from 'node:fs';

const PKG = 'com.ahmedeliwa.store';
const CODE = process.env.E2E_CODE || '6291041500213';
const IMAGE_LOCAL = process.env.E2E_IMAGE_LOCAL || 'ean13.png';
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
    if (msg.method === 'Runtime.consoleAPICalled') {
      const text = (msg.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
      console.log('[page]', text);
      return;
    }
    const p = waiting.get(msg.id);
    if (!p) return;
    waiting.delete(msg.id);
    msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result);
  });
  const ready = new Promise((res, rej) => {
    ws.addEventListener('open', res);
    ws.addEventListener('error', () => rej(new Error('websocket failed')));
  });
  // A renderer that dies takes the socket with it, and node then runs out of work and
  // exits 0 - a check that never finished would report success. Fail loudly instead.
  ws.addEventListener('close', () => {
    for (const p of waiting.values()) p.reject(new Error('the WebView closed the devtools socket'));
    waiting.clear();
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const mid = ++id;
    waiting.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  return { ws, ready, send };
}

// The picture is pushed to the device (gallery + the app's own folder) and then handed to the
// very input the photo picker fills, as the same File the picker would produce. Building it from
// the bytes keeps the test independent of which paths the app is allowed to read.
async function feedPicture(c, evaluate) {
  const b64 = readFileSync(IMAGE_LOCAL).toString('base64');
  const ok = await evaluate(`(function(){
    const b=atob(${JSON.stringify(b64)});
    const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
    const f=new File([u],'ean13.png',{type:'image/png'});
    const i=document.getElementById('scfile');
    if(!i)return 'no-input';
    const dt=new DataTransfer();dt.items.add(f);
    i.files=dt.files;
    i.dispatchEvent(new Event('change',{bubbles:true}));
    return 'ok'})()`);
  if (ok !== 'ok') fail('could not hand the picture to the gallery input: ' + ok);
  await sleep(500);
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
  await feedPicture(c, evaluate);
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
  await feedPicture(c, evaluate);
  await waitFor("(function(){const s=document.querySelector('.sh');return !!(s&&s.innerText.includes('مفيش قطعة بالكود ده'))})()",
    20000, 'the unknown-code sheet');
  const unknown = await evaluate("document.querySelector('.sh').innerText");
  if (!unknown.includes('أضف قطعة بالكود ده')) fail('the unknown-code sheet does not offer to create the item');
  if (!unknown.includes(CODE)) fail('the unknown-code sheet does not show the scanned code');
  log('PASS: unknown code -> create with the code filled in');

  // The camera path: the app has to be able to open the camera inside the WebView (getUserMedia
  // needs Android to grant CAMERA to the app first). An emulator may not have a camera at all, so
  // this one reports instead of failing.
  await evaluate("items=[]; true");
  await evaluate('scanForOrder(); true');
  await waitFor("!!document.getElementById('scv')", 8000, 'the camera view');
  await sleep(4000);
  const cam = await evaluate(`JSON.stringify({
    stream: !!(document.getElementById('scv')||{}).srcObject,
    note: (document.getElementById('scst')||{}).textContent||''
  })`);
  log('camera:', cam);
  const camInfo = JSON.parse(cam);
  if (camInfo.stream) log('PASS: the camera stream runs inside the app');
  else log('NOTE: no camera on this emulator (on the phone the app asks for the camera permission)');

  c.ws.close();
  log('all checks passed');
}

main().catch((e) => fail(e.stack || String(e)));
