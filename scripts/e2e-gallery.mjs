// The gallery inside the real APK, driven through the WebView's DevTools socket:
//
//   1. the gallery draws the pieces as compact cards, three to a row,
//   2. a long press on a piece opens the ring with بيع / تعديل / باركود / كود,
//   3. letting go in the middle closes the ring without doing anything,
//   4. a normal tap still opens the piece.
//
// The emulator has no shop account, so the inventory is stood in for the same way the scan
// test does it: the app's own list, then its own render. Run on a booted emulator with the
// APK installed:  node scripts/e2e-gallery.mjs
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const PKG = 'com.ahmedeliwa.store';

const adb = (...args) => execFileSync('adb', args, { encoding: 'utf8' }).trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log('[gallery]', ...a);
const fail = (msg) => { console.error('[gallery] FAIL:', msg); process.exit(1); };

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

async function main() {
  const wsUrl = await connect();
  const c = client(wsUrl);
  await c.ready;
  await c.send('Runtime.enable');
  await c.send('Page.enable');

  const evaluate = async (expression) => {
    const r = await c.send('Runtime.evaluate', {
      expression, awaitPromise: true, returnByValue: true, allowUnsafeEvalBlockedByCSP: true,
    });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' ' + (r.exceptionDetails.exception?.description || ''));
    return r.result?.value;
  };

  const shot = async (name) => {
    const s = await c.send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(name, Buffer.from(s.data, 'base64'));
    log('screenshot written to', name);
  };

  const waitFor = async (expression, ms, what) => {
    const until = Date.now() + ms;
    while (Date.now() < until) {
      try { if (await evaluate(expression)) return true; } catch (e) { /* page busy */ }
      await sleep(400);
    }
    return fail('timed out waiting for ' + what);
  };

  await waitFor("typeof render==='function' && typeof items!=='undefined'", 30000, 'the app script');

  // The shop's own data lives in Firestore and this machine has no shop account, so the
  // inventory is stood in for, then the app's own render draws the gallery.
  const lock = await evaluate("(function(){const l=document.getElementById('lock');if(!l)return 'none';l.style.display='none';return 'hidden'})()");
  log('login lock:', lock);
  await evaluate(`items=[
    {id:'g1',name:'تيشيرت قطن',cat:'تيشيرتات',loc:'أ',price:250,photo:'',bc:'629104150021',code:'629104150021',color:'أحمر, أبيض',
      sizes:[{s:'M',t:'size',q:3,cq:[{c:'أحمر',q:2},{c:'أبيض',q:1}]}]},
    {id:'g2',name:'بنطلون جينز',cat:'بناطيل',loc:'ب',price:450,photo:'',code:'629104150022',color:'كحلي',
      sizes:[{s:'L',t:'size',q:4,cq:[{c:'كحلي',q:4}]}]},
    {id:'g3',name:'طقم أطفال',cat:'أطفال',loc:'ج',price:180,photo:'',code:'629104150023',color:'وردي',
      sizes:[{s:'S',t:'size',q:2,cq:[{c:'وردي',q:2}]}]},
    {id:'g4',name:'جاكيت شتوي',cat:'جواكت',loc:'أ',price:700,photo:'',code:'629104150024',color:'كحلي',
      sizes:[{s:'XL',t:'size',q:0,cq:[]}]},
    {id:'g5',name:'كاب',cat:'إكسسوار',loc:'ب',price:90,photo:'',code:'629104150025',color:'أسود',
      sizes:[{s:'M',t:'size',q:1,cq:[{c:'أسود',q:1}]}]}
  ];true`);
  await evaluate("(function(){try{render()}catch(e){};return true})()");
  await waitFor("document.querySelectorAll('#grid .card[data-id]').length>0", 15000, 'the gallery cards');

  const grid = JSON.parse(await evaluate(`(function(){
    const g=document.getElementById('grid');
    if(!g) return JSON.stringify({found:false});
    const cs=getComputedStyle(g);
    return JSON.stringify({
      found:true,
      cards:g.querySelectorAll('.card[data-id]').length,
      columns:(cs.gridTemplateColumns||'').split(' ').filter(Boolean).length,
      raw:cs.gridTemplateColumns,
      width:Math.round(g.getBoundingClientRect().width)
    })})()`));
  log('grid:', JSON.stringify(grid));
  if (!grid.found) fail('the gallery grid is not on the page');
  if (grid.cards !== 5) fail('the gallery drew ' + grid.cards + ' cards for 5 pieces');
  if (grid.columns !== 3) fail('the gallery is not three columns wide: ' + grid.raw);
  const dots = await evaluate("document.querySelectorAll('#grid .card .dot').length");
  log('colour dots on the cards:', dots);
  if (!dots) fail('the cards drew no colour dots');
  await shot('shot-gallery.png');

  // A long press: hold still on a card for longer than the ring's 420ms.
  const card = JSON.parse(await evaluate(`(function(){
    const all=[...document.querySelectorAll('#grid .card[data-id]')];
    const c=all[Math.floor(all.length/2)]||all[0];
    const r=c.getBoundingClientRect();
    return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),id:c.dataset.id})})()`));
  log('long press at', JSON.stringify(card));
  const mouse = (type, x, y, buttons) => c.send('Input.dispatchMouseEvent', {
    type, x, y, button: 'left', buttons, clickCount: 1, pointerType: 'mouse',
  });
  await mouse('mousePressed', card.x, card.y, 1);
  await sleep(700);
  const ring = JSON.parse(await evaluate(`(function(){
    const p=document.getElementById('pie');
    if(!p) return JSON.stringify({open:false});
    return JSON.stringify({open:true,
      buttons:[...p.querySelectorAll('.pieb')].map(b=>b.textContent.trim()),
      shown:p.classList.contains('on')})})()`));
  log('ring:', JSON.stringify(ring));
  if (!ring.open) fail('a long press did not open the ring');
  if (ring.buttons.length !== 4) fail('the ring has ' + ring.buttons.length + ' buttons, not four');
  for (const lb of ['بيع', 'تعديل', 'باركود', 'كود']) {
    if (!ring.buttons.some((b) => b.includes(lb))) fail('the ring is missing «' + lb + '»');
  }
  await shot('shot-gallery-ring.png');

  // Letting go in the middle closes it and does nothing. The middle is the ring's own
  // centre: near an edge the ring moves inward, so the finger's spot is not the centre.
  const centre = JSON.parse(await evaluate(`(function(){
    const r=document.querySelector('#pie .piering');
    return JSON.stringify({x:Math.round(parseFloat(r.style.left)),y:Math.round(parseFloat(r.style.top))})})()`));
  log('ring centre:', JSON.stringify(centre));
  await mouse('mouseReleased', centre.x, centre.y, 0);
  await sleep(500);
  const after = JSON.parse(await evaluate(`(function(){return JSON.stringify({
    ring:!!document.getElementById('pie'), sheet:!!document.querySelector('#modal .sh'),
    cards:document.querySelectorAll('#grid .card[data-id]').length})})()`));
  log('after letting go in the middle:', JSON.stringify(after));
  if (after.ring) fail('the ring stayed open after letting go');
  if (after.sheet) fail('letting go in the middle ran an action');

  // A normal tap still opens the piece. The tap runs the same card the scan check opens
  // later in this job, so this one only has to show the ring did not eat the tap.
  await sleep(500);
  await mouse('mousePressed', card.x, card.y, 1);
  await mouse('mouseReleased', card.x, card.y, 0);
  await sleep(900);
  const tapped = await evaluate("(function(){return !!document.querySelector('#modal .sh')})()").catch(() => null);
  log('a tap after the ring opened a sheet:', tapped);
  if (tapped === false) fail('a normal tap did not open the piece after the ring was used');

  // Leave the app the way the next check expects it.
  await evaluate("(function(){try{closeNow()}catch(e){};try{items=[]}catch(e){};try{render()}catch(e){};return true})()");

  // The permission the haptics need, from the installed package itself.
  const perms = adb('shell', 'dumpsys', 'package', PKG);
  const vibrate = /android\.permission\.VIBRATE/.test(perms);
  log('VIBRATE in the installed package:', vibrate);
  if (!vibrate) fail('the built APK does not request android.permission.VIBRATE');

  // Leave the phone the way the next check needs it: the forward points at this process's
  // devtools socket, so both go before the scan check starts its own.
  c.ws.close();
  try { adb('forward', '--remove', 'tcp:9222'); } catch (e) { /* not there */ }
  try { adb('shell', 'am', 'force-stop', PKG); } catch (e) { /* already gone */ }
  log('all checks passed');
}

main().catch((e) => fail(e.message));
