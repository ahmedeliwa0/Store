// The stocktake apply, checked at the write itself rather than at the toast.
//
// 3.12 and the builds before it queued every «تطبيق الفروق» to a collection called
// "d.items()" - a string a refactor mangled - so the correction was denied, dropped, and
// the shop silently kept its old numbers. A toast said it worked either way, so the toast
// proves nothing. This check stands at the Firestore boundary the app writes through,
// records the write, and asserts the collection, the document and the counted value.
//
// Run it on a booted emulator with the APK installed:  node scripts/e2e-stocktake.mjs
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const PKG = 'com.ahmedeliwa.store';

const adb = (...args) => execFileSync('adb', args, { encoding: 'utf8' }).trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log('[stocktake]', ...a);
const fail = (msg) => { console.error('[stocktake] FAIL:', msg); process.exit(1); };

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
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const mid = ++id;
    waiting.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  return { ws, ready, send };
}

async function main() {
  const c = client(await connect());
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

  await waitFor("typeof LF==='object' && !!LF && !!LF.db && typeof render==='function'", 30000, 'the app and its local-first layer');

  await evaluate("(function(){const l=document.getElementById('lock');if(l)l.style.display='none';return true})()");
  // one piece, one size row, three on the shelf
  await evaluate(`items=[{id:'st1',name:'تيشيرت جرد',cat:'تيشيرتات',loc:'أ',price:250,photo:'',code:'900001',color:'أحمر',
    sizes:[{s:'M',t:'size',q:3,cq:[{c:'أحمر',q:3}]}]}];render();true`);
  await sleep(300);

  // Stand at the boundary the app writes through: every collection().doc().set/update/delete
  // is recorded before it is handed to the local-first layer.
  const hooked = await evaluate(`(function(){
    window.__writes=[];
    if(!window.LF||!LF.db) return 'no-db';
    const db=LF.db, orig=db.collection;
    db.collection=function(name){
      const col=orig.call(db,name);
      const od=col.doc;
      col.doc=function(id){
        const doc=od.call(col,id);
        ['set','update','delete'].forEach(function(m){
          const f=doc[m];
          if(typeof f!=='function')return;
          doc[m]=function(data){ window.__writes.push({c:String(name),id:String(id),m:m,data:data===undefined?null:data}); return f.call(doc,data) };
        });
        return doc;
      };
      return col;
    };
    return 'hooked'})()`);
  log('write recorder:', hooked);
  if (hooked !== 'hooked') fail('could not stand at the write boundary: ' + hooked);

  // the count sheet, through the app's own buttons
  await evaluate("document.getElementById('tools').click(); true");
  await waitFor("!!document.getElementById('tcnt')", 8000, 'the tools sheet');
  await evaluate("document.getElementById('tcnt').click(); true");
  await waitFor("document.querySelectorAll('#cl .cr').length>0", 8000, 'the count rows');

  const before = JSON.parse(await evaluate(`(function(){
    const row=document.querySelector('#cl .cr');
    return JSON.stringify({rec:row.dataset.r, k:row.dataset.k})})()`));
  log('the row being counted:', JSON.stringify(before));

  // count one less than the record: 3 on the shelf becomes 2 counted
  const typed = await evaluate(`(function(){
    const row=document.querySelector('#cl .cr');
    row.click();
    const inp=document.querySelector('.cin');
    if(!inp) return 'no-input';
    inp.value=String(Math.max(0, (+row.dataset.r)-1));
    inp.dispatchEvent(new Event('input',{bubbles:true}));
    inp.blur();
    return inp.value})()`);
  log('counted value typed:', typed);
  if (typed === 'no-input') fail('the count row did not open an input');
  await sleep(400);
  await shot('shot-count-sheet.png');

  await evaluate("document.getElementById('cap').click(); true");
  await waitFor("!!document.getElementById('yes')", 8000, 'the confirmation');
  await evaluate("document.getElementById('yes').click(); true");
  await sleep(1200);

  const writes = JSON.parse(await evaluate('JSON.stringify(window.__writes||[])'));
  log('writes the app made:', JSON.stringify(writes));
  if (!writes.length) fail('applying the differences wrote nothing at all');

  const bad = writes.filter((w) => w.c !== 'items');
  if (bad.length) fail('a write went to a collection other than items: ' + JSON.stringify(bad));

  const w = writes.find((x) => x.id === 'st1' && x.m === 'update');
  if (!w) fail('no update to items/st1: ' + JSON.stringify(writes));
  const sizes = (w.data && w.data.sizes) || [];
  const q = sizes.length ? sizes[0].q : null;
  log('items/st1 now carries quantity', q);
  if (q !== Number(typed)) fail('the counted value did not reach the write: wrote ' + q + ', counted ' + typed);

  // and the app reads it back through its own store: the snapshot the screens are drawn
  // from, which is the server copy plus the writes still in flight, not the sheet it drew.
  const readBack = await evaluate(`new Promise(function(res){
    var done=false;
    function finish(v){ if(done)return; done=true; res(v) }
    try{
      LF.db.collection('items').onSnapshot(function(s){
        var d=(s.docs||[]).filter(function(x){return x.id==='st1'})[0];
        finish(d?JSON.stringify(d.data()):'none');
      });
    }catch(e){ finish('err:'+e.message) }
    setTimeout(function(){ finish('timeout') },4000);
  })`);
  log('the store reads items/st1 back as:', readBack);
  let back = null;
  try { back = JSON.parse(readBack); } catch (e) { /* 'none' / 'timeout' */ }
  const backQ = back && back.sizes && back.sizes[0] ? back.sizes[0].q : null;
  if (String(backQ) !== String(typed)) fail('the store does not hold the counted value: ' + readBack);

  c.ws.close();
  try { adb('forward', '--remove', 'tcp:9222'); } catch (e) { /* not there */ }
  try { adb('shell', 'am', 'force-stop', PKG); } catch (e) { /* already gone */ }
  log('all checks passed');
}

main().catch((e) => fail(e.message));
