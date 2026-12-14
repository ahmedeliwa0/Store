// The frame inside the real APK: where the tab bar sits, what the page may paint above
// it, and the two gestures that share the screen.
//
// On Android 15 the system draws the page under the status bar for an app built on
// targetSdk 35+ (this one is 36). The page then took that inset twice — once as padding
// on html, once as the sticky header's top — so while scrolling, content moved through
// the strip above the tabs and the tabs floated over the page. The web never showed it
// (a browser has no status bar inside the page), and the API 34 emulator never showed it
// either (it is not edge to edge), which is why it reached the phone.
//
// The API 35 job turns on Android's display-cutout emulation before installing, so this
// check runs with a real status-bar inset and sees exactly what the phone sees.
//
// It also holds the two gestures apart: the back/exit swipe belongs to the screen edge
// and must not start in the status bar strip above the frame, and a horizontal drag
// across the content changes the tab.
//
// Run it on a booted emulator with the APK installed:  node scripts/e2e-layout.mjs
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const PKG = 'com.ahmedeliwa.store';

const adb = (...args) => execFileSync('adb', args, { encoding: 'utf8' }).trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log('[layout]', ...a);
const fail = (msg) => { console.error('[layout] FAIL:', msg); process.exit(1); };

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

  await waitFor("typeof render==='function' && typeof items!=='undefined' && typeof goTab==='function'",
    30000, 'the app script and the shell');

  // The app reads prefers-reduced-motion once, when it loads, and keeps its gestures off
  // under it — so emulating the media query afterwards would change nothing. Read it here,
  // before anything else touches it, and let the gesture checks below know.
  const reduced = await evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches");
  log('reduced motion at load:', reduced);

  const dims = JSON.parse(await evaluate('JSON.stringify({w:window.innerWidth,h:window.innerHeight,dpr:window.devicePixelRatio||1})'));
  const px = (v) => Math.round(v * dims.dpr);
  log('screen:', dims.w + 'x' + dims.h + ' css at dpr ' + dims.dpr);

  // This machine has no shop account, so the app shows its login lock; the same stand-in
  // inventory the gallery check uses is drawn underneath it, because the frame check is
  // about content that scrolls under the tabs.
  await evaluate("(function(){const l=document.getElementById('lock');if(l)l.style.display='none';return true})()");
  await evaluate(`items=[
    {id:'l1',name:'تيشيرت قطن',cat:'تيشيرتات',loc:'أ',price:250,photo:'',code:'629104150021',color:'أحمر',
      sizes:[{s:'M',t:'size',q:3,cq:[{c:'أحمر',q:3}]}]},
    {id:'l2',name:'بنطلون جينز',cat:'بناطيل',loc:'ب',price:450,photo:'',code:'629104150022',color:'كحلي',
      sizes:[{s:'L',t:'size',q:4,cq:[{c:'كحلي',q:4}]}]},
    {id:'l3',name:'طقم أطفال',cat:'أطفال',loc:'ج',price:180,photo:'',code:'629104150023',color:'وردي',
      sizes:[{s:'S',t:'size',q:2,cq:[{c:'وردي',q:2}]}]},
    {id:'l4',name:'جاكيت شتوي',cat:'جواكت',loc:'أ',price:700,photo:'',code:'629104150024',color:'كحلي',
      sizes:[{s:'XL',t:'size',q:0,cq:[]}]},
    {id:'l5',name:'كاب',cat:'إكسسوار',loc:'ب',price:90,photo:'',code:'629104150025',color:'أسود',
      sizes:[{s:'M',t:'size',q:1,cq:[{c:'أسود',q:1}]}]}
  ];true`);
  await evaluate("(function(){try{goTab('inv')}catch(e){};try{render()}catch(e){};window.scrollTo(0,0);return true})()");
  await waitFor("document.querySelectorAll('#grid .card[data-id]').length>0", 15000, 'the gallery cards');

  const frame = () => evaluate(`(function(){
    /* the login lock comes back on its own when the app hears from Firestore again */
    const lk=document.getElementById('lock'); if(lk) lk.style.display='none';
    const h=document.querySelector('header'), t=document.querySelector('.tabs');
    const probe=document.createElement('div');
    probe.style.cssText='position:fixed;left:0;top:0;width:0;height:0;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)';
    document.body.appendChild(probe);
    const cs=getComputedStyle(probe);
    const inset={top:parseFloat(cs.paddingTop)||0,bottom:parseFloat(cs.paddingBottom)||0};
    probe.remove();
    const hr=h?h.getBoundingClientRect():null, tr=t?t.getBoundingClientRect():null;
    const top=document.elementFromPoint(Math.round(innerWidth/2),1);
    return JSON.stringify({
      inset:inset,
      scrollY:Math.round(window.scrollY),
      headerTop:hr?Math.round(hr.top*10)/10:null,
      headerBottom:hr?Math.round(hr.bottom*10)/10:null,
      tabsTop:tr?Math.round(tr.top*10)/10:null,
      topPixel:top?(top.closest&&top.closest('header')?'header':(top.id||top.tagName)):null,
      page:Math.round(document.documentElement.scrollHeight),
      innerHeight:Math.round(innerHeight)
    })})()`).then(JSON.parse);

  const scrollDown = () => evaluate('window.scrollTo(0,Math.min(260,document.documentElement.scrollHeight-innerHeight-10))');
  const scrollTop = () => evaluate('window.scrollTo(0,0)');

  // 1) the tab bar sits at the top of the frame, below whatever the status bar takes,
  //    and the header covers the first pixel of the frame while the page scrolls
  const checkFrame = async (when, inset) => {
    await scrollTop();
    await sleep(300);
    const atTop = await frame();
    log(when + ' at the top:', JSON.stringify(atTop));
    if (atTop.tabsTop === null || atTop.headerTop === null) fail('the header or the tab bar is not on the page');
    if (atTop.tabsTop < inset - 0.5) fail(when + ': the tab bar is under the status bar (tabs at ' + atTop.tabsTop + ', status bar ' + inset + ')');
    if (atTop.headerTop < -0.5) fail(when + ': the header starts above the frame at ' + atTop.headerTop);
    await shot('shot-layout-top.png');

    await scrollDown();
    await sleep(400);
    const scrolled = await frame();
    log(when + ' scrolled:', JSON.stringify(scrolled));
    if (scrolled.scrollY < 100) fail('the page did not scroll, so this check proves nothing');
    if (scrolled.headerTop > 0.5) fail(when + ': the header stops ' + scrolled.headerTop + 'px below the top of the frame; content moves above the tabs there');
    if (scrolled.topPixel !== 'header') fail(when + ': the first pixel of the frame is not the header but ' + scrolled.topPixel + '; content is painted above the tabs');
    await shot('shot-layout-scrolled.png');
    await scrollTop();
    await sleep(250);
    return { atTop, scrolled };
  };

  const shipped = await checkFrame('as shipped', 0);
  const insetTop = shipped.atTop.inset.top;
  log('status bar inset the page reads:', insetTop);
  if (!insetTop) {
    log('NOTE: this emulator reports no status bar inset, so the page has nothing to get wrong here; the API 35 job enables a cutout so this is not the phone\'s case');
  } else {
    await checkFrame('with the status bar', insetTop);
  }

  // 2) the same measurement with the shell's frame fix switched off, which is what the
  //    page did before: the header stops at the inset and content moves above the tabs.
  const old = await evaluate(`(function(){
    const st=document.getElementById('shell-frame');
    if(!st) return 'no-shell-frame';
    st.disabled=true;
    window.scrollTo(0,Math.min(260,document.documentElement.scrollHeight-innerHeight-10));
    const h=document.querySelector('header').getBoundingClientRect();
    const t=document.elementFromPoint(Math.round(innerWidth/2),1);
    const out={headerTop:Math.round(h.top*10)/10, topPixel:t?(t.closest&&t.closest('header')?'header':(t.id||t.tagName)):null};
    window.scrollTo(0,0);
    st.disabled=false;
    return JSON.stringify(out);
  })()`);
  log('with the shell frame switched off (the old page):', old);
  if (old === 'no-shell-frame') fail('the shell did not add its frame style, so the APK is running an old native.js');
  if (insetTop) {
    const o = JSON.parse(old);
    if (o.headerTop <= 0.5 || o.topPixel === 'header') {
      log('NOTE: the old page measured the same here; this device cannot show the difference');
    } else {
      log('confirmed: without the fix the header stops at ' + o.headerTop + 'px and the first pixel is ' + o.topPixel);
    }
  }

  // The gestures below need the root screen, with nothing open and nothing on the stack.
  // A runner with animations disabled reports reduced motion, and the app then has its
  // gestures off; the API 35 job puts the animation scales back, so they run there.
  if (reduced) {
    log('NOTE: this emulator reports reduced motion, so the app has its gestures off; the frame checks above still ran and the gestures are checked in the API 35 job');
    await evaluate("(function(){try{closeNow()}catch(e){};try{NAVSTK.length=0}catch(e){};try{items=[]}catch(e){};try{render()}catch(e){};return true})()");
    try { c.ws.close(); } catch (e) {}
    adb('shell', 'am', 'force-stop', PKG);
    log('app closed for the next check');
    log('done');
    return;
  }
  const toRoot = () => evaluate("(function(){try{closeNow()}catch(e){};try{NAVSTK.length=0}catch(e){};window.scrollTo(0,0);return true})()");
  const dialogUp = () => evaluate("!!document.getElementById('exy')");
  const dismiss = async () => { adb('shell', 'input', 'keyevent', '4'); await sleep(900); };

  // A real touch from adb; the WebView's own touch pipeline is the fallback, because an
  // injected touch does not always reach the page's pointer listeners on an emulator.
  // Only one of the two is ever sent for a gesture: a second swipe would answer the very
  // question the first one asked.
  const adbSwipe = async (x0, y0, x1, y1, ms) => {
    adb('shell', 'input', 'swipe', String(px(x0)), String(px(y0)), String(px(x1)), String(px(y1)), String(ms));
    await sleep(800);
  };
  const cdpSwipe = async (x0, y0, x1, y1, ms) => {
    const X0 = px(x0), Y0 = px(y0), X1 = px(x1), Y1 = px(y1), steps = 12;
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: X0, y: Y0, id: 1 }] });
    for (let i = 1; i <= steps; i++) {
      await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: Math.round(X0 + (X1 - X0) * i / steps), y: Math.round(Y0 + (Y1 - Y0) * i / steps), id: 1 }] });
      await sleep(Math.max(8, Math.round(ms / steps)));
    }
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await sleep(800);
  };
  // Run one gesture, look at the result, and only try the other pipeline if the page did
  // not react at all.
  const gesture = async (x0, y0, x1, y1, ms, check, what) => {
    await adbSwipe(x0, y0, x1, y1, ms);
    if (await check()) return 'adb';
    await cdpSwipe(x0, y0, x1, y1, ms);
    if (await check()) return 'webview';
    fail(what);
  };

  // 3) a swipe started in the status bar strip is outside the frame: no exit question
  if (insetTop > 0) {
    await toRoot();
    const y = Math.max(2, Math.round(insetTop / 2));
    log('swipe inside the status bar strip at y=' + y + ' (status bar ' + insetTop + ')');
    await adbSwipe(40, y, dims.w * 0.7, y, 220);
    if (await dialogUp()) {
      await dismiss();
      fail('a swipe started above the frame, in the status bar strip, still asked to leave');
    }
    await cdpSwipe(40, y, dims.w * 0.7, y, 220);
    if (await dialogUp()) {
      await dismiss();
      fail('a swipe started above the frame, in the status bar strip, still asked to leave');
    }
    log('PASS: a swipe above the frame does nothing');
  } else {
    log('NOTE: no status bar inset on this device, so the strip above the frame was not exercised');
  }

  // 4) a swipe from the screen edge inside the frame still asks to leave
  await toRoot();
  const fy = Math.round(dims.h * 0.55);
  const via = await gesture(40, fy, dims.w * 0.7, fy, 240, dialogUp,
    'a swipe from the edge inside the frame did not ask to leave');
  log('PASS: the edge swipe still works inside the frame (through ' + via + ')');
  await shot('shot-layout-edge-swipe.png');
  await dismiss();
  await toRoot();

  // 5) a horizontal drag across the content changes the tab, both ways
  const tabNow = () => evaluate('String(window.tab)');
  const dragTab = async (dir) => {
    const before = await tabNow();
    const y = Math.round(dims.h * 0.62);
    const x0 = Math.round(dims.w * (dir < 0 ? 0.72 : 0.28));
    const x1 = Math.round(dims.w * (dir < 0 ? 0.28 : 0.72));
    log('dragging ' + (dir < 0 ? 'left' : 'right') + ' from ' + x0 + ' to ' + x1 + ' at y=' + y);
    const want = dir < 0 ? 'sales' : 'inv';
    const how = await gesture(x0, y, x1, y, 260, async () => (await tabNow()) === want,
      'dragging ' + (dir < 0 ? 'left' : 'right') + ' did not change the tab (now ' + (await tabNow()) + ', wanted ' + want + ')');
    log('tab: ' + before + ' -> ' + want + ' (through ' + how + ')');
    return want;
  };
  await dragTab(-1);
  await shot('shot-layout-tab-drag.png');
  await dragTab(1);
  log('PASS: dragging the screen left and right changes the tab');

  // A drag must not open the piece it started on.
  await evaluate("(function(){try{goTab('inv')}catch(e){};try{render()}catch(e){};return true})()");
  await sleep(500);
  const card = JSON.parse(await evaluate(`(function(){
    const all=[...document.querySelectorAll('#grid .card[data-id]')];
    const c=all[Math.floor(all.length/2)]||all[0];
    if(!c) return JSON.stringify({none:true});
    const r=c.getBoundingClientRect();
    return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()`));
  if (card.none) fail('no card to start the drag on');
  const cardSwipe = async () => {
    await adbSwipe(card.x, card.y, card.x - dims.w * 0.4, card.y, 260);
    const sheet = await evaluate("!!document.querySelector('#modal .sh')");
    if (!sheet) { await cdpSwipe(card.x, card.y, card.x - dims.w * 0.4, card.y, 260); }
    return await evaluate("!!document.querySelector('#modal .sh')");
  };
  if (await cardSwipe()) fail('a drag that changed the tab also opened the piece under the finger');
  log('PASS: the drag that changes the tab does not open the piece under the finger');

  // Leave the app the way the next check expects it: closed, so the check after this one
  // starts it and gets its own WebView devtools socket instead of inheriting this session's.
  await evaluate("(function(){try{closeNow()}catch(e){};try{NAVSTK.length=0}catch(e){};try{items=[]}catch(e){};try{goTab('inv')}catch(e){};try{render()}catch(e){};return true})()");
  try { c.ws.close(); } catch (e) {}
  adb('shell', 'am', 'force-stop', PKG);
  log('app closed for the next check');
  log('done');
}

main().then(() => process.exit(0)).catch((e) => { console.error('[layout] FAIL:', e.message); process.exit(1); });
