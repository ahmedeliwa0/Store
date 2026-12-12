/* The stock screen: the boxes of pieces the shop photographs and keeps aside,
   with its own search, filter and selection mode.

   It used to reach into the page's shared variables. Now it owns what only it
   uses (the search text, the filter, the mode, the selection, the cached shell)
   and asks the page for the rest through the small surface below, so the screen
   can be read and tested on its own. Behaviour is unchanged. */

export interface StockDeps {
  /** the boxes, as the page currently has them (the page replaces the array) */
  stk: () => any[];
  ready: () => boolean;
  /** the draft the shop is building from photos, for the count on the add button */
  draft: () => any;
  photosOf: (x: any) => any[];
  stkCover: (x: any) => string;
  stkBody: (x: any) => string;
  szT: (x: any) => string;
  morphGrid: (grid: any, tmp: any, key: string, bind: (el: any) => void) => void;
  norm: (s: any) => string;
  esc: (s: any) => string;
  $: (sel: string) => any;
  dragTile: (t: any, drop: any) => void;
  stkMerge: (a: string, b: string) => void;
  boxOpen: (id: string) => void;
  stkShow: (id: string) => void;
  stkEditMenu: () => void;
  stkAdd: () => void;
  stkDelIds: (ids: string[]) => Promise<any>;
  toast: (m: string, undo?: any) => void;
}

/** Which mode the stock screen is in, and what is selected. The page resets it
    when it leaves the tab, and the edit menu sets it, so it lives here with two
    small functions instead of a bare variable everyone could change. */
export const stockState: { mode: string | null; sel: Set<string> } = { mode: null, sel: new Set() };

export const resetStockMode = (): void => {
  stockState.mode = null;
  stockState.sel.clear();
};

export const setStockMode = (m: string): void => {
  stockState.mode = m;
  stockState.sel.clear();
};

/* شريط التحديد/الترتيب ثابت فوق آخر الصفوف. الصفحة بتحجز 80px للأزرار الثابتة
   أصلاً، فلو الشريط أطول من كده (شاشة ضيقة + منطقة آمنة تحت) بيغطي آخر صف.
   بنحسب الفرق من ارتفاع الشريط الحقيقي ونحجزه في شبكة المخزون. */
export const MBAR_GAP=14,BODY_RESERVE=80;
export const mbarReserve=h=>Math.max(0,Math.ceil(+h||0)+MBAR_GAP-BODY_RESERVE);
function reserveBar(vw){const g=vw.querySelector('#sgrid');if(!g)return;
  const b=vw.querySelector('.mbar');
  if(!b){g.style.paddingBottom='';return}
  /* لو المتصفح لسه ماقاسش الشريط، بنحجز ارتفاعه المعتاد */
  const h=b.getBoundingClientRect().height||48;
  g.style.paddingBottom='calc('+mbarReserve(h)+'px + env(safe-area-inset-bottom,0px))'}


export function createStockScreen(d: StockDeps) {
  let search = '', filter = 'all', shellCache: string | null = null;

  function render() {
  const m=stockState.mode,n=d.stk().length,t=d.norm(search);
  const filtered=()=>{const qq=d.norm(search);return d.stk().filter(x=>{
    if(filter==='det'&&!x.item)return false;
    if(filter==='code'&&!(x.code&&!x.item))return false;
    if(filter==='noph'&&d.photosOf(x).length)return false;
    if(!qq)return true;
    const blob=[x.note,x.code,x.item&&x.item.name,x.item&&x.item.code,x.item&&x.item.color,x.item&&x.item.cat,(x.item&&x.item.sizes||[]).map(d.szT).join(' ')].filter(Boolean).join(' ');
    return d.norm(blob).includes(qq)})};
  const base=filtered();
  const cardH=x=>{const on=stockState.sel.has(x.id),np=d.photosOf(x).length;
    return `<div class="card" data-s="${x.id}" style="${m==='del'&&on?'outline:3px solid var(--red);outline-offset:-3px;':''}">${d.stkCover(x)}${m==='del'?`<span style="position:absolute;top:8px;inset-inline-start:8px;width:26px;height:26px;border-radius:50%;border:2px solid #fff;background:${on?'var(--red)':'rgba(0,0,0,.4)'};color:#fff;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700">${on?'✓':''}</span>`:''}${m==='org'&&np>1?`<span style="position:absolute;top:8px;inset-inline-start:8px;background:var(--ac);color:var(--acx);border-radius:10px;padding:1px 8px;font-size:12px;font-weight:700">${np} صور</span>`:''}${d.stkBody(x)}</div>`};
  const top=!m?`<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><input id="stkq" placeholder="ابحث في المخزون بالكود أو الاسم…" value="${d.esc(search)}" style="flex:1 1 0;min-width:0">${n?`<button class="btn g" id="sedit" style="padding:7px 12px;font-size:13px;border-radius:18px;white-space:nowrap">تعديل</button>`:''}</div>
    <div class="chips" style="padding:0 0 8px">${[['all','الكل ('+n+')'],['det','بتفاصيل'],['code','كود بس'],['noph','من غير صور']].map(([k,l])=>`<button class="chip ${filter===k?'on':''}" data-sf="${k}">${l}</button>`).join('')}</div>`
    :`<div class="sub" style="margin-bottom:10px">${m==='del'?'اضغط على القطع اللي عايز تحذفها':'اضغط ضغطة طويلة على مربع واسحبه فوق مربع تاني علشان يتجمعوا. واضغط على أي مربع لفتحه ونقل صوره.'}</div>`;
  const bar=m==='del'?`<div class="mbar"><span class="grow" style="font-size:14px">${stockState.sel.size} مختار</span><button class="btn g" id="sall" style="padding:7px 12px;font-size:13px">${stockState.sel.size===n?'إلغاء التحديد':'تحديد الكل'}</button><button class="btn r" id="sdelsel" style="padding:7px 14px;font-size:13px" ${stockState.sel.size?'':'disabled'}>حذف</button><button class="btn" id="sdone" style="padding:7px 14px;font-size:13px">تم</button></div>`
    :m==='org'?`<div class="mbar"><span class="grow" style="font-size:14px">وضع الترتيب</span><button class="btn" id="sdone" style="padding:7px 18px;font-size:13px">تم</button></div>`
    :`<button class="fab" id="addS">+ إضافة${d.draft()&&d.draft().items.length?' ('+d.draft().items.length+')':''}</button>`;
  const gh=base.length?base.map(cardH).join(''):`<div class="empty" style="grid-column:1/-1">${d.ready()?(n?'مفيش نتائج':'المخزون فاضي. دوس "+ إضافة".'):'جاري التحميل…'}</div>`;
  const bindCard=c=>{const id=c.dataset.s;c.onclick=()=>{if(m==='del'){stockState.sel.has(id)?stockState.sel.delete(id):stockState.sel.add(id);render()}else if(m==='org')d.boxOpen(id);else d.stkShow(id)};if(m==='org')d.dragTile(c,d.stkMerge)};
  const shell=top+'\u0001'+bar,vw=d.$('#view'),g0=vw.querySelector('#sgrid');
  if(g0&&shellCache===shell){const tmp=document.createElement('div');tmp.innerHTML=gh;d.morphGrid(g0,tmp,'s',bindCard)}
  else{vw.innerHTML=`${top}<div class="grid" id="sgrid">${gh}</div>${bar}`;shellCache=shell;vw.querySelectorAll('#sgrid>[data-s]').forEach(e=>{e._h=e.outerHTML;bindCard(e)})}
  reserveBar(vw);
  const done=()=>{stockState.mode=null;stockState.sel.clear();render()};
  if(d.$('#stkq')){d.$('#stkq').oninput=e=>{search=e.target.value;const g1=d.$('#sgrid');if(!g1)return;
    const l2=filtered(),tmp=document.createElement('div');
    tmp.innerHTML=l2.length?l2.map(cardH).join(''):`<div class="empty" style="grid-column:1/-1">مفيش نتائج</div>`;
    d.morphGrid(g1,tmp,'s',bindCard)}}
  document.querySelectorAll('[data-sf]').forEach(b=>b.onclick=()=>{filter=b.dataset.sf;shellCache=null;render()});
  if(d.$('#sedit'))d.$('#sedit').onclick=d.stkEditMenu;
  if(d.$('#sdone'))d.$('#sdone').onclick=done;
  if(d.$('#addS'))d.$('#addS').onclick=d.stkAdd;
  if(d.$('#sall'))d.$('#sall').onclick=()=>{if(stockState.sel.size===d.stk().length)stockState.sel.clear();else d.stk().forEach(x=>stockState.sel.add(x.id));render()};
  if(d.$('#sdelsel'))d.$('#sdelsel').onclick=async()=>{const ids=[...stockState.sel];if(!ids.length)return;d.$('#sdelsel').disabled=true;
    try{await d.stkDelIds(ids);stockState.sel.clear();stockState.mode=null;render()}catch(e){d.toast('الحذف فشل، جرب تاني');render()}};
}

  return { render };
}
