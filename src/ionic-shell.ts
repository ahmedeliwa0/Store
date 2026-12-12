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
import { defineCustomElement as defineHeader } from '@ionic/core/components/ion-header.js';
import { defineCustomElement as defineToolbar } from '@ionic/core/components/ion-toolbar.js';
import { defineCustomElement as defineTitle } from '@ionic/core/components/ion-title.js';
import { defineCustomElement as defineContent } from '@ionic/core/components/ion-content.js';
import { defineCustomElement as defineButtons } from '@ionic/core/components/ion-buttons.js';
import coreCss from '@ionic/core/css/core.css';
import mdCss from '@ionic/core/css/palettes/dark.always.css';
import utilsCss from '@ionic/core/css/utils.bundle.css';

[defineNav, defineHeader, defineToolbar, defineTitle, defineContent, defineButtons].forEach((f) => f());

const style = document.createElement('style');
style.id = 'ionic-shell-css';
style.textContent = coreCss + mdCss + utilsCss + `
  #ionic-shell{position:fixed;inset:0;z-index:40;background:var(--bg,#07070c);display:none;direction:rtl}
  #ionic-shell.on{display:block}
  #ionic-shell ion-content{--background:var(--bg,#07070c);--color:var(--tx,#efeef8)}
  #ionic-shell ion-toolbar{--background:var(--bg,#07070c);--color:var(--tx,#efeef8);
    --border-color:var(--bd,#252437);--min-height:52px;flex-direction:row-reverse}
  #ionic-shell ion-title{font:inherit;font-weight:700;font-size:16px;padding-inline:4px}
  #ionic-shell .iback{background:none;border:0;color:var(--tx,#efeef8);font:inherit;font-size:15px;
    display:flex;align-items:center;gap:6px;padding:8px 10px;border-radius:10px}
  #ionic-shell .iback:active{background:rgba(255,255,255,.07)}
  #ionic-shell .app-page{padding:4px 16px calc(28px + env(safe-area-inset-bottom,0px))}
  #ionic-shell .app-page .nm{font-size:19px}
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
    this.innerHTML = `<ion-header><ion-toolbar>
        <ion-buttons slot="start"><button class="iback" type="button">رجوع</button></ion-buttons>
        <ion-title>${title}</ion-title>
      </ion-toolbar></ion-header>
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
  depth++;
  if (depth === 1) nav.setRoot(el); else nav.push(el);
  return true;
};

window.__ionicPop = function () {
  if (depth <= 0) return false;
  depth--;
  titles.length = depth;
  if (depth === 0) { show(false); return true; }
  nav.pop();
  return true;
};

window.__ionicDepth = function () { return depth; };
window.__ionicReady = true;
