/* The page's render loop: which screen is on, and the small helpers every
   screen uses to redraw one piece of markup instead of the whole tab.

   What belongs here is the frame — the animation-frame coalescing, the
   in-place grid morph, the swap-if-changed helper, the render dispatch, and
   the three scroll helpers (ytop, anch, lockS). What the page still owns (the
   current tab, the loading flag, the live store, the tab animation flag and
   the screens themselves) comes in through the surface below, so this file
   never reads a page variable directly. Behaviour is unchanged. */

import { stockState, resetStockMode } from './stock';

export interface RenderDeps {
  $: (sel: string) => any;
  ready: () => boolean;
  /** which screens a tab listens to, for the change check in rnc */
  RELV: () => any;
  tab: () => string;
  db: () => any;
  tabAnim: () => boolean;
  setTabAnim: (v: boolean) => void;
  movePill: () => void;
  bkBan: () => void;
  grid: () => void;
  salesList: () => void;
  renderInv: () => void;
  renderSales: () => void;
  renderStock: () => void;
}

export function createRender(d: RenderDeps) {
  let rAF=0;
  function rnc(c){if(d.ready()&&d.RELV()[d.tab()]&&!d.RELV()[d.tab()].includes(c))return;if(rAF)return;rAF=requestAnimationFrame(()=>{rAF=0;render()})}
  function morphGrid(g,tmp,dk,bind){
    const nk=[...tmp.children];
    if(!nk.length||!nk[0].dataset||!nk[0].dataset[dk]){g.replaceChildren(...nk);return}
    const cur=new Map();[...g.children].forEach(el=>{if(el.dataset&&el.dataset[dk])cur.set(el.dataset[dk],el);else el.remove()});
    const want=new Set(nk.map(e=>e.dataset[dk]));
    cur.forEach((el,id)=>{if(!want.has(id)){el.remove();cur.delete(id)}});
    let prev=null;
    nk.forEach(n=>{const id=n.dataset[dk],h=n.outerHTML;let el=cur.get(id);
      if(!el||el._h!==h){n._h=h;bind(n);if(el)el.replaceWith(n);el=n}
      const nx=prev?prev.nextSibling:g.firstChild;if(el!==nx)g.insertBefore(el,nx);prev=el})}
  function setH(el,h,after){const t=document.createElement('div');t.innerHTML=h;if(t.innerHTML===el.innerHTML)return;el.innerHTML=h;if(after)after(el)}
  function render(){
    if(window.__drag)return;if(d.tab()!=='stk'&&(stockState.mode||stockState.sel.size))resetStockMode()
    d.$('#t1').className=d.tab()==='inv'?'on':'';d.$('#t2').className=d.tab()==='sales'?'on':'';d.$('#t3').className=d.tab()==='stk'?'on':'';d.movePill();
    if(!d.db())return;d.bkBan();
    if(document.activeElement&&document.activeElement.id==='sq'){d.grid();return}
    if(document.activeElement&&document.activeElement.id==='sq2'){d.salesList();return}
    d.tab()==='inv'?d.renderInv():d.tab()==='sales'?d.renderSales():d.renderStock();
    if(d.tabAnim()){const v=d.$('#view');v.classList.remove('fadein');void v.offsetWidth;v.classList.add('fadein');d.setTabAnim(false)}
  }
  const ytop=id=>{const a=d.$(id);return a?a.getBoundingClientRect().top:null};
  const anch=(y0,id)=>{const sh=d.$('.sh'),a=d.$(id);if(y0==null||!sh||!a)return;sh.scrollTop+=a.getBoundingClientRect().top-y0};
  const lockS=on=>{const v=on?'hidden':'';document.documentElement.style.overflow=v;document.body.style.overflow=v};

  return { rnc, morphGrid, setH, render, ytop, anch, lockS };
}
