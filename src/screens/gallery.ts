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
  sellForm2: (id: string, i?: number) => void;
  printLabelItem: (it: any) => void;
  openOrder: () => void;
  scanSheet: (onCode: (code: string) => void, title: string) => void;
  findByCode: (code: string) => any;
}

export function createGallery(pg: GalleryDeps) {
  const $ = pg.$;
  const colorsOf = pg.colorsOf;
  const searchBlob = pg.searchBlob;

/* ---------- منيو دايرة بالضغطة الطويلة على كارت القطعة ----------
   ضغطة طويلة (٤٢٠ مللي) بتفتح أربع أزرار حوالين صباعك. تسحب على واحد وتسيب
   عليه يفتحه، وتسيب في النص يقفل من غير حاجة. الضغطة العادية زي ما هي:
   بتفتح القطعة.

   الحركة هنا مفيش فيها أي أنيميشن: الأزرار بتظهر وتختفي في نفس اللحظة،
   والاختيار بيتغيّر بلون بس. لو الكارت جنب حرف الشاشة، الأزرار بتتوزّع على
   القوس الفاضي بدل ما الحلقة كلها تتزح بعيد عن صباعك. */
const RING_MS=420, RING_BR=30, RING_HYST=14;
let ringEl:any=null, ringActs:any[]=[], ringHot=-1, ringCX=0, ringCY=0, ringR=0, ringAngs:number[]=[];
let lpTimer:any=0, lpFired=false, lpX=0, lpY=0, lpCard:any=null;

/* الزوايا اللي الزرار عندها بيبقى جوه الشاشة بالكامل، وأطول قوس منها */
function ringLayout(x:number,y:number,n:number){
  const W=innerWidth,H=innerHeight,pad=6,step=2;
  let R=Math.min(84,Math.max(56,Math.min(W,H)/2-RING_BR-14));
  for(let t=0;t<4;t++){
    const ok:boolean[]=[];
    for(let d=-180;d<180;d+=step){
      const a=d*Math.PI/180, bx=x+Math.cos(a)*R, by=y+Math.sin(a)*R;
      ok.push(bx-RING_BR>=pad&&bx+RING_BR<=W-pad&&by-RING_BR>=pad&&by+RING_BR<=H-pad);
    }
    const N=ok.length;
    let bs=-1,bl=0;
    if(ok.every(v=>v)){bs=0;bl=N}
    else for(let i=0;i<N;i++){
      if(!ok[i])continue;
      let j=0; while(j<N&&ok[(i+j)%N])j++;
      if(j>bl){bl=j;bs=i}
    }
    if(bl>=n){
      const angs:number[]=[];
      if(bl>=N-1){ for(let k=0;k<n;k++)angs.push(-90+k*(360/n)) }
      else{
        const a0=bs*step-180, span=(bl-1)*step, inset=Math.min(10,span/6);
        const from=a0+inset, to=a0+span-inset;
        for(let k=0;k<n;k++)angs.push(n===1?from:from+(to-from)*k/(n-1));
      }
      return {R,angs};
    }
    R=Math.max(46,R-12);
  }
  const angs:number[]=[]; for(let k=0;k<n;k++)angs.push(-90+k*(360/n));
  return {R,angs};
}

function ringBtn(k:number){
  const a=ringAngs[k]*Math.PI/180;
  return {x:ringCX+Math.cos(a)*ringR,y:ringCY+Math.sin(a)*ringR};
}

/* أقرب زرار، مع منطقة ميتة صغيرة: الصباع وهو ثابت بيرفّ حوالين الحدود،
   فمش بنغيّر الاختيار غير لما الزرار التاني يبقى أقرب بفرق واضح. */
function ringPt(x:number,y:number){
  let best=-1,bd=1e9;
  for(let k=0;k<ringActs.length;k++){
    const b=ringBtn(k), d=Math.hypot(x-b.x,y-b.y);
    if(d<bd){bd=d;best=k}
  }
  if(bd>RING_BR+24)return -1;
  if(ringHot>=0&&best!==ringHot){
    const c=ringBtn(ringHot);
    if(bd>Math.hypot(x-c.x,y-c.y)-RING_HYST)return ringHot;
  }
  return best;
}
function ringPaint(){ if(!ringEl)return;
  ringEl.querySelectorAll('.pieb').forEach((b:any,k:number)=>b.classList.toggle('hot',k===ringHot)) }

function ringBlock(e:any){ if(!ringEl)return; if(e.cancelable)e.preventDefault() }
function ringMove(e:any){ if(!ringEl)return; ringBlock(e);
  const h=ringPt(e.clientX,e.clientY);
  if(h!==ringHot){ringHot=h;ringPaint()} }
function ringUp(e:any){ if(!ringEl)return;
  const h=ringPt(e.clientX,e.clientY), a=h>=0?ringActs[h]:null;
  ringClose(); if(a&&a.run)setTimeout(a.run,0) }
function ringCancel(){ if(ringEl)ringClose() }

function ringClose(){
  if(!ringEl)return;
  const el=ringEl; ringEl=null; ringActs=[]; ringAngs=[]; ringHot=-1;
  window.removeEventListener('pointermove',ringMove,false);
  window.removeEventListener('pointerup',ringUp,false);
  window.removeEventListener('pointercancel',ringCancel,false);
  document.removeEventListener('touchmove',ringBlock,false);
  el.classList.add('off');            /* الأزرار تختفي في نفس اللحظة، والغيمة تخف ٩٠ مللي */
  setTimeout(()=>{ if(el.parentNode)el.remove() },90);
  setTimeout(()=>{lpFired=false},200);
}

async function copyCode(it:any){
  const c=(it&&it.code)||'';
  if(!c)return pg.toast('القطعة دي ملهاش كود');
  let ok=false;
  try{ await (navigator as any).clipboard.writeText(c); ok=true }catch(e){}
  if(!ok){  /* الويب فيو القديم مالوش clipboard API: الحيلة القديمة */
    try{ const t=document.createElement('textarea'); t.value=c; t.style.cssText='position:fixed;top:-999px;opacity:0';
      document.body.appendChild(t); t.select(); ok=document.execCommand('copy'); t.remove() }catch(e){}
  }
  pg.toast(ok?'اتنسخ الكود: '+c:'مش قادر أنسخ الكود')
}

function ringOpen(x:number,y:number,id:string){
  ringClose();
  const it=pg.items().find((i:any)=>i.id===id); if(!it)return;
  /* كل إجراء بيفتح شاشة بيمشي زي مسار الدوس بالظبط: شاشة القطعة بتتفتح
     الأول (من غير ما تبان، الشيت اللي بعدها بيحل مكانها في نفس اللحظة)
     عشان سجل الرجوع يبقى له نفس المستويات، وزرار الرجوع يشتغل زي العادي. */
  ringActs=[
    {ic:'cart',lb:'بيع',run:()=>{pg.show(id);pg.sellForm2(id)}},
    {ic:'pen',lb:'تعديل',run:()=>{pg.show(id);pg.edit(id)}},
    {ic:'bar',lb:'باركود',run:()=>{pg.show(id);pg.printLabelItem(it)}},
    {ic:'copy',lb:'كود',run:()=>copyCode(it)},
  ];
  const W=innerWidth,H=innerHeight;
  /* المركز على صباعك: مش بنزح الحلقة كلها، بس بنمنع صورة القطعة إنها تتقطع */
  ringCX=Math.min(Math.max(x,34),W-34); ringCY=Math.min(Math.max(y,34),H-34);
  const L=ringLayout(ringCX,ringCY,ringActs.length);
  ringR=L.R; ringAngs=L.angs;
  const el=document.createElement('div'); el.id='pie'; el.className='pie';
  el.innerHTML=`<div class="piesc"></div><div class="piering" style="left:${ringCX}px;top:${ringCY}px">`
    +`<div class="piec">${pg.coverH(pg.photosOf(it))}</div>`
    +ringActs.map((a,k)=>{const b=ringBtn(k);
      return `<button class="pieb" data-k="${k}" style="transform:translate(${Math.round(b.x-ringCX)}px,${Math.round(b.y-ringCY)}px)">${pg.ic(a.ic)}<span>${a.lb}</span></button>`}).join('')
    +`</div>`;
  document.body.appendChild(el);
  ringEl=el; ringHot=-1;
  requestAnimationFrame(()=>{ if(ringEl===el)el.classList.add('on') });
  window.addEventListener('pointermove',ringMove,{passive:false} as any);
  window.addEventListener('pointerup',ringUp,{passive:true} as any);
  window.addEventListener('pointercancel',ringCancel,{passive:true} as any);
  document.addEventListener('touchmove',ringBlock,{passive:false} as any);
}

/* الضغطة الطويلة: مستمع واحد على الصفحة، مش على كل كارت، عشان إعادة رسم
   الشبكة ما تكررش المستمعين. */
function lpInstall(){
  document.addEventListener('pointerdown',(e:any)=>{
    if(ringEl)return;
    const c=e.target&&e.target.closest?e.target.closest('#grid .card[data-id]'):null;
    if(!c||(e.button!=null&&e.button!==0))return;
    lpCard=c; lpX=e.clientX; lpY=e.clientY;
    clearTimeout(lpTimer);
    lpTimer=setTimeout(()=>{ lpTimer=0;
      const id=lpCard&&lpCard.dataset?lpCard.dataset.id:null;
      if(!id||!lpCard.isConnected)return;
      lpFired=true;
      ringOpen(lpX,lpY,id);
    },RING_MS);
  },{passive:true} as any);
  const stop=()=>{ if(lpTimer){clearTimeout(lpTimer);lpTimer=0} };
  document.addEventListener('pointermove',(e:any)=>{
    if(!lpTimer)return;
    if(Math.abs(e.clientX-lpX)+Math.abs(e.clientY-lpY)>12)stop();
  },{passive:true} as any);
  document.addEventListener('pointerup',stop,{passive:true} as any);
  document.addEventListener('pointercancel',stop,{passive:true} as any);
  document.addEventListener('contextmenu',(e:any)=>{
    if(e.target&&e.target.closest&&e.target.closest('#grid .card'))e.preventDefault();
  },{passive:false} as any);
}
lpInstall();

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

/* نقطة لون صغيرة بدل قائمة ألوان مكتوبة على ٣ سطور: اللون بيتعرف بالعين،
   والاسم كامل لسه موجود في title وفي شاشة القطعة */
const CHEX={'أبيض':'#f2f2f2','أسود':'#23232b','رمادي':'#9aa0a6','أزرق':'#2f5fa8','أزرق فاتح':'#6fa8dc',
  'أحمر':'#c0392b','بيج':'#d8c9a3','كحلي':'#22314f','موف':'#a4417a','أصفر':'#e8c33a','أخضر':'#2f7d6b',
  'وردي':'#d97ba0','بني':'#8a5a3b','برتقالي':'#e0752e','سماوي':'#57b6d6','زيتي':'#6b7d3a','كريمي':'#efe4cf'};
function dots(cs){
  if(!cs||!cs.length)return '';
  const show=cs.slice(0,4),more=cs.length-show.length;
  return show.map(c=>`<i class="dot" style="background:${CHEX[c]||'#6b6b80'}" title="${pg.esc(c)}"></i>`).join('')+(more>0?`<i class="dot more" title="${pg.esc(cs.slice(4).join('، '))}">+${more}</i>`:'');
}
  const t=pg.norm(pg.q());
  const l=pg.items().filter(i=>pg.matchesF(i)&&(!pg.lowF()||pg.tot(i)<=pg.LOW())&&(!t||pg.norm(searchBlob(i)).includes(t)));
  if(pg.lowF())l.sort((a,b)=>pg.tot(a)-pg.tot(b));
  const tmp=document.createElement('div');
  tmp.innerHTML=l.length?l.map(i=>{const t2=pg.tot(i);const cs=colorsOf(i);
    return `<div class="card" data-id="${i.id}" style="display:flex;flex-direction:column">
   ${pg.coverH(pg.photosOf(i))}
   <span class="tag ${t2===0?'z':t2<=2?'l':''}">${t2===0?'خلصت':t2+' متاح'}</span>
   <div class="b"><div class="nm">${pg.esc(i.name)}</div>
     <div class="mrow">${i.code?`<span class="cd-code">${pg.esc(i.code)}</span>`:''}<span class="pr">${N(i.price)} ج</span><span class="dots">${dots(cs)}</span></div>
     ${i.loc?`<div class="cd-loc">القسم ${pg.esc(i.loc)}</div>`:''}</div></div>`}).join(''):
   `<div class="empty" style="grid-column:1/-1">${pg.ready()?(pg.items().length?'مفيش نتائج':'لسه مفيش قطع. دوس "قطعة جديدة".'):'جاري التحميل…'}</div>`;
  pg.morphGrid(g,tmp,'id',c=>{c.onclick=()=>{if(lpFired){lpFired=false;return}pg.show(c.dataset.id)}})}


  return { invLive, renderInv, grid };
}
