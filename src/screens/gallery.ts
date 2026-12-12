/* The gallery: the inventory screen, the search box, the category chips, the
   filter bar and the piece cards.

   Everything this screen shows it reads from the page — the pieces, the search
   text, the low-stock flag, the open-section flag — and everything it draws it
   draws through the filter engine, the shortages banner and the order draft.
   It owns no state of its own, so the whole surface comes in below. Behaviour
   is unchanged. */

export interface GalleryDeps {
  $: (sel: string) => any;
  items: () => any[];
  ready: () => boolean;
  LOW: () => number;
  q: () => string;
  setQ: (v: string) => void;
  lowF: () => boolean;
  lOpen: () => boolean;
  getOrd: () => any[];
  tot: (it: any) => number;
  norm: (s: any) => string;
  esc: (s: any) => string;
  szT: (x: any) => string;
  colorsOf: (it: any) => string[];
  coverH: (photos: any[]) => string;
  photosOf: (x: any) => any[];
  ic: (n: string) => string;
  toast: (m: string, undo?: any) => void;
  setH: (el: any, html: string, after?: any) => void;
  morphGrid: (g: any, tmp: any, key: string, bind: (el: any) => void) => void;
  facetDefs: () => any[];
  FQV: (k: string) => Set<string>;
  matchesF: (it: any) => boolean;
  searchBlob: (it: any) => string;
  dropF: (k: string) => void;
  toggleF: (k: string, v: string) => void;
  fBar: () => string;
  bindC: () => void;
  fRows: () => string[];
  bindF: () => void;
  lowBanH: () => string;
  lowBanBind: () => void;
  show: (id: string) => void;
  edit: (id: string | null) => void;
  openOrder: () => void;
  scanSheet: (onCode: (code: string) => void, title: string) => void;
  findByCode: (code: string) => any;
}

export function createGallery(pg: GalleryDeps) {
  const $ = pg.$;
  const colorsOf = pg.colorsOf;
  const searchBlob = pg.searchBlob;

/* ---------- 4) المعرض: نفس التفاعل القديم + فلتر بيغطي كل خصائص القطعة ---------- */
function invLive(){
  const cats=(pg.facetDefs().find(f=>f.k==='cat')||{vals:[]}).vals;
  const sel=pg.FQV('cat');
  const ch=`<button class="chip ${!sel.size?'on':''}" data-fk="cat" data-fv="">الكل (${pg.items().filter(pg.matchesF).reduce((a,i)=>a+pg.tot(i),0)})</button>`+
    cats.map(c=>`<button class="chip ${sel.has(c.v)?'on':''}" data-fk="cat" data-fv="${pg.esc(c.v)}">${pg.esc(c.label)} (${c.n})</button>`).join('');
  pg.setH(pg.$('#chipsw'),ch,el=>el.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{const k=b.dataset.fk;if(b.dataset.fv==='')pg.dropF(k);else pg.toggleF(k,b.dataset.fv);renderInv()}));
  pg.setH(pg.$('#fbar'),pg.fBar(),pg.bindC);
  {const f=pg.fRows();pg.setH(pg.$('#gchips'),f[0],pg.bindF);pg.setH(pg.$('#lchips'),f[1],pg.bindF)}
  pg.setH(pg.$('#lowban'),pg.lowBanH(),pg.lowBanBind);
  pg.setH(pg.$('#ordb'),`${pg.ic('rcpt')}أوردر${pg.getOrd().length?' ('+pg.getOrd().reduce((a,l)=>a+l.n,0)+')':''}`);
  grid()}

function renderInv(){
  if(pg.$('#grid')&&pg.$('#sq')&&pg.$('#chipsw')&&pg.$('#gchips')&&pg.$('#lchips')&&pg.$('#fbar')&&pg.$('#ordb')){invLive();return}
  pg.$('#view').innerHTML=`<div style="display:flex;gap:8px;align-items:center"><input id="sq" placeholder="ابحث بالاسم أو الكود أو اللون أو المقاس…" value="${pg.esc(pg.q())}" style="flex:1 1 0;min-width:0"><button class="btn g" id="sqs" aria-label="مسح باركود" style="padding:10px 12px">📷</button></div>
  <style>#lchips:empty{display:none}</style>
  <div class="chips" id="chipsw"></div>
  <div class="chips" id="gchips"></div><div class="chips" id="lchips"></div>
  <div id="fbar">${pg.fBar()}</div>
  <div style="display:flex;gap:8px;margin:0 0 10px"><button class="btn" id="add" style="padding:8px 16px;font-size:14px;border-radius:20px">+ قطعة جديدة</button></div>
  <div id="lowban">${pg.lowBanH()}</div>
  <div class="grid" id="grid"></div>
  <button class="fab sm" id="ordb" style="inset-inline-start:auto;inset-inline-end:18px">${pg.ic('rcpt')}أوردر${pg.getOrd().length?' ('+pg.getOrd().reduce((a,l)=>a+l.n,0)+')':''}</button>`;
  pg.$('#sq').oninput=e=>{pg.setQ(e.target.value);grid()};
  pg.$('#sqs').onclick=()=>pg.scanSheet(code=>{
    const hit=pg.findByCode(code);
    if(hit){pg.setQ(hit.it.code||hit.it.name);const s=pg.$('#sq');if(s)s.value=pg.q();grid();pg.toast('لقيت: '+hit.it.name+(hit.si>=0?' — '+pg.szT(hit.it.sizes[hit.si]):''))}
    else{pg.setQ(code);const s=pg.$('#sq');if(s)s.value=pg.q();grid();pg.toast('مفيش قطعة بالكود ده')}},'مسح للبحث');
  pg.$('#add').onclick=()=>pg.edit(null);pg.$('#ordb').onclick=pg.openOrder;
  invLive();
  pg.bindC();pg.bindF();pg.lowBanBind();grid()}

function grid(){
  const g=pg.$('#grid');if(!g)return;
  const t=pg.norm(pg.q());
  const l=pg.items().filter(i=>pg.matchesF(i)&&(!pg.lowF()||pg.tot(i)<=pg.LOW())&&(!t||pg.norm(searchBlob(i)).includes(t)));
  if(pg.lowF())l.sort((a,b)=>pg.tot(a)-pg.tot(b));
  const tmp=document.createElement('div');
  tmp.innerHTML=l.length?l.map(i=>{const t2=pg.tot(i);return `<div class="card" data-id="${i.id}" style="display:flex;flex-direction:column">
   ${pg.coverH(pg.photosOf(i))}
   <span class="tag ${t2===0?'z':t2<=2?'l':''}">${t2===0?'خلصت':t2+' متاح'}</span>
   <div class="b" style="flex:1;display:flex;flex-direction:column"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px"><div class="nm">${pg.esc(i.name)}</div>${i.code?`<span class="sub" style="font-size:12px;unicode-bidi:isolate;margin:0">${pg.esc(i.code)}</span>`:''}</div><div class="sub" style="display:grid;grid-template-rows:repeat(3,auto);grid-auto-flow:column;justify-content:start;column-gap:16px;row-gap:1px">${colorsOf(i).map(c=>`<span>${pg.esc(c)}</span>`).join('')}</div>${i.loc?`<div class="sub" style="margin-top:4px;font-weight:600">القسم ${pg.esc(i.loc)}</div>`:''}<div class="pr" style="white-space:nowrap;margin-top:auto;padding-top:8px;text-align:left">${N(i.price)} ج</div></div></div>`}).join(''):
   `<div class="empty" style="grid-column:1/-1">${pg.ready()?(pg.items().length?'مفيش نتائج':'لسه مفيش قطع. دوس "قطعة جديدة".'):'جاري التحميل…'}</div>`;
  pg.morphGrid(g,tmp,'id',c=>{c.onclick=()=>pg.show(c.dataset.id)})}


  return { invLive, renderInv, grid };
}
