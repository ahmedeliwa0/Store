// The frame inside the real APK: where the tab bar sits, what the page may paint above
// it, and the two gestures that share the screen.
//
// On Android 15 the system draws the page under the status bar for an app built on
// targetSdk 35+ (this one is 36). The page then took that inset twice — once as padding
// on html, once as the sticky header's top — so while scrolling, content moved through
// the strip above the tabs, and the tabs floated over the page instead of sitting at the
// top of the frame. The API 34 emulator is not edge to edge, so only this check on
// API 35 can see it.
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

  // The emulator runs with animations off, which the WebView reports as reduced motion —
  // and the app turns its gestures off for that. The phone is not in that state.
  await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });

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

  // If this WebView can be told the screen has a status bar inset (CDP), the phone's
  // edge-to-edge condition can be reproduced even on an emulator without a cutout.
  const emulateInsets = async (topInset, bottomInset) => {
    try {
      await c.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: topInset, bottom: bottomInset, left: 0, right: 0 } });
    } catch (e) {
      log('NOTE: this WebView cannot emulate safe-area insets:', e.message);
      return 0;
    }
    await sleep(300);
    const got = await frame();
    log('emulated inset reads', JSON.stringify(got.inset));
    return got.inset.top;
  };

  const checkFrame = async (when) => {
    await evaluate('window.scrollTo(0,0)');
    await sleep(300);
    const atTop = await frame();
    log(when + ' at the top:', JSON.stringify(atTop));
    if (atTop.tabsTop === null || atTop.headerTop === null) fail('the header or the tab bar is not on the page');
    if (atTop.tabsTop < atTop.inset.top - 0.5) fail(when + ': the tab bar is under the status bar (tabs at ' + atTop.tabsTop + ', status bar ' + atTop.inset.top + ')');
    if (atTop.headerTop < -0.5) fail(when + ': the header starts above the frame at ' + atTop.headerTop);
    await shot('shot-layout-top' + (when === 'phone inset' ? '-inset' : '') + '.png');

    await evaluate('window.scrollTo(0,Math.min(260,document.documentElement.scrollHeight-innerHeight-10))');
    await sleep(400);
    const scrolled = await frame();
    log(when + ' scrolled:', JSON.stringify(scrolled));
    if (scrolled.scrollY < 100) fail('the page did not scroll, so this check proves nothing');
    if (scrolled.headerTop > 0.5) fail(when + ': the header stops ' + scrolled.headerTop + 'px below the top of the frame; content moves above the tabs there');
    if (scrolled.topPixel !== 'header') fail(when + ': the first pixel of the frame is not the header but ' + scrolled.topPixel + '; content is painted above the tabs');
    await shot('shot-layout-scrolled' + (when === 'phone inset' ? '-inset' : '') + '.png');
    await evaluate('window.scrollTo(0,0)');
    await sleep(250);
    return { atTop, scrolled };
  };

  // 1) as shipped, on this device's own insets
  const base = await checkFrame('device');
  const insetTop = base.atTop.inset.top;

  // 2) the phone's case: a real status bar inset. Where the emulator reports one itself
  //    this changes nothing; where it reports none (no cutout), it is emulated here.
  const emulated = insetTop > 0 ? insetTop : await emulateInsets(36, 24);
  if (emulated > 0) {
    await checkFrame('phone inset');
  } else {
    log('NOTE: no status bar inset could be produced on this emulator, so the strip above the tabs was not exercised');
  }

  // 3) the same measurement with the shell's frame fix switched off, which is what the
  //    page did before it: the header stops at the inset and content moves above the tabs.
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
  if (old !== 'no-shell-frame') {
    const o = JSON.parse(old);
    if (emulated > 0 && o.headerTop <= 0.5 && o.topPixel === 'header') {
      log('NOTE: the old page measured the same here, so this device cannot show the difference');
    }
  }

  // The gestures below need the root screen, with nothing open and nothing on the stack.
  const toRoot = () => evaluate("(function(){try{closeNow()}catch(e){};try{NAVSTK.length=0}catch(e){};window.scrollTo(0,0);return true})()");
  const dialogUp = () => evaluate("!!document.getElementById('exy')");
  const dismiss = async () => { adb('shell', 'input', 'keyevent', '4'); await sleep(900); };

  // A real touch from adb; the WebView's own pipeline is the fallback, because an injected
  // touch does not always reach the page's pointer listeners on this emulator.
  const cdpSwipe = async (x0, y0, x1, y1, ms) => {
    const steps = 12;
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0, id: 1 }] });
    for (let i = 1; i <= steps; i++) {
      await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: Math.round(x0 + (x1 - x0) * i / steps), y: Math.round(y0 + (y1 - y0) * i / steps), id: 1 }] });
      await sleep(Math.max(8, Math.round(ms / steps)));
    }
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const swipe = async (x0, y0, x1, y1, ms) => {
    adb('shell', 'input', 'swipe', String(px(x0)), String(px(y0)), String(px(x1)), String(px(y1)), String(ms));
    await sleep(700);
    return cdpSwipe(px(x0), px(y0), px(x1), px(y1), ms);
  };

  // 3) a swipe started in the status bar strip is outside the frame: no exit question
  if (emulated > 0) {
    await toRoot();
    const y = Math.max(2, Math.round(emulated / 2));
    log('swipe inside the status bar strip at y=' + y + ' (inset ' + emulated + ')');
    await swipe(40, y, dims.w * 0.7, y, 220);
    await sleep(700);
    if (await dialogUp()) fail('a swipe started above the frame (in the status bar strip) still asked to leave');
    log('PASS: a swipe above the frame does nothing');
  } else {
    log('NOTE: this device reports no status bar inset, so the strip above the frame cannot be tested here');
  }

  // 4) a swipe from the screen edge inside the frame still asks to leave
  await toRoot();
  const fy = Math.round(dims.h * 0.55);
  await swipe(40, fy, dims.w * 0.7, fy, 240);
  if (!await dialogUp()) {
    await swipe(40, fy, dims.w * 0.7, fy, 320);
  }
  if (!await dialogUp()) fail('a swipe from the edge inside the frame did not ask to leave');
  log('PASS: the edge swipe still works inside the frame');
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
    await swipe(x0, y, x1, y, 260);
    await sleep(900);
    const after = await tabNow();
    log('tab: ' + before + ' -> ' + after);
    return { before, after };
  };
  const left = await dragTab(-1);
  if (left.after !== 'sales') fail('a left drag did not move the gallery to the transactions tab: ' + left.before + ' -> ' + left.after);
  await shot('shot-layout-tab-drag.png');
  const right = await dragTab(1);
  if (right.after !== 'inv') fail('a right drag did not go back to the gallery: ' + right.before + ' -> ' + right.after);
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
  await swipe(card.x, card.y, card.x + dims.w * 0.4, card.y, 260);
  await sleep(800);
  const sheet = await evaluate("!!document.querySelector('#modal .sh')");
  if (sheet) fail('a drag that changed the tab also opened the piece under the finger');
  log('PASS: the drag that changes the tab does not open the piece under the finger');

  // Leave the app the way the next check expects it.
  await evaluate("(function(){try{closeNow()}catch(e){};try{NAVSTK.length=0}catch(e){};try{items=[]}catch(e){};try{goTab('inv')}catch(e){};try{render()}catch(e){};return true})()");
  log('done');
}

main().then(() => process.exit(0)).catch((e) => { console.error('[layout] FAIL:', e.message); process.exit(1); });
