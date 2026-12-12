/* The Ionic shell, loaded only when the app is opened with ?shell=ionic.
   It is built as its own file so the default app never downloads or runs any
   of it: src/parts/35-shell.ts imports this file dynamically, and only when
   the flag is present.

   It owns the settings group's navigation only (settings -> tools -> advanced
   -> users/rules). The markup of those screens is untouched: the app's own
   sheet html is placed inside an ion-nav page exactly as it renders today. */

/* Only the elements this shell actually uses are registered, so the file stays
   small instead of pulling in every Ionic component. */
import { defineCustomElement as defineNav } from '@ionic/core/components/ion-nav.js';
import { defineCustomElement as defineContent } from '@ionic/core/components/ion-content.js';
import coreCss from '@ionic/core/css/core.css';
import mdCss from '@ionic/core/css/palettes/dark.always.css';
import utilsCss from '@ionic/core/css/utils.bundle.css';

[defineNav, defineContent].forEach((f) => f());

const style = document.createElement('style');
style.id = 'ionic-shell-css';
style.textContent = coreCss + mdCss + utilsCss + `
  #ionic-shell{position:fixed;inset:0;z-index:1300;background:var(--bg,#07070c);display:none;direction:rtl}
  #ionic-shell.on{display:block}
  #ionic-shell ion-content{--background:var(--bg,#07070c);--color:var(--tx,#efeef8)}
  /* هيدر من عندنا مش ion-toolbar: صف واحد، RTL، وبيعمل stick فوق المحتوى */
  #ionic-shell .ihead{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:6px;
    padding:calc(8px + env(safe-area-inset-top,0px)) 8px 8px;
    background:var(--bg,#07070c);border-bottom:1px solid var(--bd,#252437)}
  #ionic-shell .ititle{flex:1;min-width:0;font-weight:700;font-size:16px;white-space:nowrap;
    overflow:hidden;text-overflow:ellipsis;text-align:start;padding-inline:4px}
  #ionic-shell .iback{flex:none;background:none;border:0;color:var(--tx,#efeef8);font:inherit;
    font-size:15px;display:flex;align-items:center;gap:6px;padding:8px 10px;border-radius:10px}
  #ionic-shell .iback:active{background:rgba(255,255,255,.07)}
  #ionic-shell .iwarn{position:absolute;inset-inline:12px;bottom:calc(16px + env(safe-area-inset-bottom,0px));
    padding:12px 14px;border-radius:12px;background:#3a1220;border:1px solid #7d2b3f;color:#ffd9e2;
    font-size:13px;line-height:1.7;opacity:0;transform:translateY(8px);transition:opacity .18s,transform .18s;pointer-events:none;z-index:5}
  #ionic-shell .iwarn.on{opacity:1;transform:none}
  #ionic-shell .app-page{padding:4px 16px calc(28px + env(safe-area-inset-bottom,0px))}
  /* العنوان مكتوب في الهيدر، فالسطر اللي جوه الشاشة بيتشال بدل ما يتكرر */
  #ionic-shell .app-page>.nm:first-child{display:none}
`;
document.head.appendChild(style);

/* One Ionic page. The app's html goes in unchanged; the only thing added is the
   frame around it (header with a back button, scrollable content). */
class AppPage extends HTMLElement {
  static get observedAttributes() { return ['data-html', 'data-title']; }
  attributeChangedCallback() { this.render(); }
  connectedCallback() { if (!this.firstChild) this.render(); }
  render() {
    const html = this.getAttribute('data-html') || '';
    const title = this.getAttribute('data-title') || '';
    this.innerHTML = `<div class="ihead">
        <button class="iback" type="button">رجوع</button>
        <div class="ititle">${title}</div>
      </div>
      <ion-content><div class="app-page">${html}</div></ion-content>`;
    const back = this.querySelector('.iback');
    if (back) back.onclick = () => window.__ionicPop();
  }
}
if (!customElements.get('app-page')) customElements.define('app-page', AppPage);

const shell = document.createElement('div');
shell.id = 'ionic-shell';
shell.innerHTML = '<ion-nav></ion-nav>';
document.body.appendChild(shell);
const nav = shell.querySelector('ion-nav');

/* A page has to be in the document the moment sheet() returns: every screen
   wires its own buttons by looking them up right after the call. So the page is
   built into this staging box first, and ion-nav then moves it into its own
   container (a move keeps the handlers). */
const stage = document.createElement('div');
stage.id = 'ionic-stage';
stage.style.cssText = 'position:absolute;inset:0;visibility:hidden;pointer-events:none';
shell.appendChild(stage);

let depth = 0;
const titles: string[] = [];
function show(on) { shell.classList.toggle('on', on); }

window.__ionicPush = function (html, title) {
  /* A screen that redraws itself (the theme switch on the tools list) must not
     stack a second copy of itself. */
  if (depth && title && title === titles[depth - 1]) {
    const page = nav.getActiveSync ? nav.getActiveSync() : null;
    const el = page && page.element;
    if (el && el.tagName === 'APP-PAGE') {
      el.setAttribute('data-html', html);
      return true;
    }
  }
  const el = document.createElement('app-page');
  el.setAttribute('data-html', html);
  el.setAttribute('data-title', title || '');
  titles[depth] = title || '';
  show(true);
  stage.appendChild(el);
  depth++;
  const moved = depth === 1 ? nav.setRoot(el, undefined, { animated: false }) : nav.push(el, undefined, { animated: false });
  if (moved && moved.catch) moved.catch(() => {});
  rise(el, false);
  return true;
};

let popping = false;
window.__ionicPop = function () {
  if (depth <= 0) return false;
  if (popping) return true;
  const page = nav.getActiveSync ? nav.getActiveSync() : null;
  const el = page && page.element;
  depth--;
  titles.length = depth;
  popping = true;
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    popping = false;
    if (depth === 0) show(false); else nav.pop({ animated: false });
  };
  if (!rise(el, true)) finish();
  else setTimeout(finish, 340);
  return true;
};

/* نفس إحساس الشيت اللي في التطبيق: الشاشة تطلع من تحت بـ 260ms. Ionic بيعمل
   fade صغير بدل ده، فبنشيل انتقاله إحنا بنحرّك الصفحة بنفس منحنى الشيت. */
function rise(el: HTMLElement | null, down: boolean): boolean {
  if (!el || typeof (el as any).animate !== 'function') return false;
  const from = down ? 'translate3d(0,0,0)' : 'translate3d(0,100%,0)';
  const to = down ? 'translate3d(0,100%,0)' : 'translate3d(0,0,0)';
  try {
    const a = (el as any).animate([{ transform: from }, { transform: to }], {
      duration: down ? 240 : 260,
      easing: down ? 'cubic-bezier(.4,0,.7,.2)' : 'cubic-bezier(.2,.9,.25,1)',
      fill: 'both',
    });
    if (down && a && a.finished && a.finished.catch) a.finished.catch(() => {});
    return true;
  } catch { return false; }
}

/* شريط تحذير جوه الشل: شاشة رفضت تفتح ماتسيبش الشل فاضي من غير كلام */
let warnTimer = 0;
window.__ionicWarn = function (msg: string) {
  let bar = document.getElementById('ionic-warn');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'ionic-warn';
    bar.className = 'iwarn';
    shell.appendChild(bar);
  }
  bar.textContent = msg;
  bar.classList.add('on');
  clearTimeout(warnTimer);
  warnTimer = setTimeout(() => bar && bar.classList.remove('on'), 5000) as any;
  return true;
};

window.__ionicDepth = function () { return depth; };
window.__ionicReady = true;
