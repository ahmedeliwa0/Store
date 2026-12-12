// End-to-end check of the exit flow inside the real APK, driven through the WebView's
// DevTools socket (the same protocol chrome://inspect uses) and real back presses / touches:
//
//   1. back at the root asks «هل تريد الخروج حقًا؟» instead of closing the app,
//   2. back again dismisses the question and the app is still running,
//   3. a swipe from the edge of the screen at the root asks the same question,
//   4. leaving from there really closes the app: the process is gone afterwards, so the
//      APK is not falling back to the browser's "close it from the home button" message.
//
// Run it on a booted emulator with the APK installed:  node scripts/e2e-exit.mjs
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const PKG = 'com.ahmedeliwa.store';

const adb = (...args) => execFileSync('adb', args, { encoding: 'utf8' }).trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log('[exit]', ...a);
const fail = (msg) => { console.error('[exit] FAIL:', msg); process.exit(1); };

// pidof exits non-zero when the app is not running, which is exactly what step 4 wants.
function running() {
  try { return adb('shell', 'pidof', PKG) !== ''; } catch (e) { return false; }
}

async function connect() {
  adb('shell', 'am', 'start', '-n', `${PKG}/.MainActivity`);
  let pid = '';
  for (let i = 0; i < 20 && !pid; i++) {
    pid = running() ? adb('shell', 'pidof', PKG) : '';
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

  const dialogUp = () => evaluate("!!document.getElementById('exy')");
  // the root: nothing open and nothing left in the navigation stack
  const toRoot = () => evaluate("(function(){try{closeNow()}catch(e){};try{NAVSTK.length=0}catch(e){};return true})()");
  const swipe = () => adb('shell', 'input', 'swipe', '25', '1200', '520', '1200', '150');

  await waitFor("typeof rootSwipe==='function' && typeof exitSwipe==='function' && typeof window.__storeExitApp==='function'",
    30000, 'the app script and the shell exit hook');

  const shell = JSON.parse(await evaluate(`JSON.stringify({
    native: !!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()),
    loaded: !!window.__storeShell,
    exitHook: typeof window.__storeExitApp,
    closeIsOurs: String(window.close).indexOf('__storeExitApp')>=0
  })`));
  log('shell:', JSON.stringify(shell));
  if (!shell.loaded) fail('native.js did not run inside the APK');
  if (!shell.closeIsOurs) fail('window.close is not wired to the real exit, the APK would show the browser message');
  try { log('navigation mode:', adb('shell', 'settings', 'get', 'secure', 'navigation_mode')); } catch (e) { /* not readable */ }

  // 1) back at the root asks before leaving
  await toRoot();
  adb('shell', 'input', 'keyevent', '4');
  await sleep(1600);
  if (!await dialogUp()) fail('back at the root did not ask before leaving');
  if (!running()) fail('back at the root closed the app instead of asking');
  await shot('shot-exit-back-question.png');
  log('PASS: back at the root asks the question and the app stays open');

  // 2) back again dismisses the question, the app stays
  adb('shell', 'input', 'keyevent', '4');
  await sleep(1400);
  if (await dialogUp()) fail('back did not dismiss the question');
  if (!running()) fail('the app closed when the question was dismissed');
  log('PASS: back dismisses the question and the app stays open');

  // 3) a swipe from the edge at the root asks the same question
  await toRoot();
  swipe();
  await sleep(1600);
  const asked = await dialogUp();
  if (!asked) fail('the edge swipe at the root did not ask before leaving');
  await shot('shot-exit-swipe-question.png');
  log('PASS: the edge swipe at the root asks the question');

  // 4) leaving from the question really closes the app. The swipe is a real touch first;
  //    if this device hands edge swipes to the system instead of the page, the question
  //    stays up and نعم closes it — either way the app itself has to be gone at the end.
  let by = 'swipe';
  swipe();
  for (let i = 0; i < 10 && running(); i++) await sleep(500);
  if (running()) {
    if (!await dialogUp()) fail('the app is still running and the question is gone');
    by = 'نعم';
    log('NOTE: this device did not deliver the swipe to the page (system edge gesture); tapping نعم instead');
    await evaluate("document.getElementById('exy').click(); true");
    for (let i = 0; i < 10 && running(); i++) await sleep(500);
  }
  if (running()) fail('the app is still running after leaving: the exit did not close it');
  log(`PASS: leaving closed the app for real (${by}); the process is gone`);

  c.ws.close();
  log('all checks passed');
}

main().catch((e) => fail(e.message));
