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
  szT: (x: any) => string;
  morphGrid: (grid: any, tmp: any, key: string, bind: (el: any) => void) => void;
  norm: (s: any) => string;
  esc: (s: any) => string;
  $: (sel: string) => any;
  toast: (m: string, undo?: any) => void;
  /** the photos the shop is building, as a queue so two picks cannot race */
  draftQ: () => any;
  setDraft: (v: any) => void;
  setDraftQ: (v: any) => void;
  db: () => any;
  uid: (prefix: string) => string;
  ask: (msg: string, ok: string, fn: () => any) => void;
  sheet: (html: string, back?: any, lg?: boolean) => void;
  close: () => void;
  coverH: (photos: any[]) => string;
  delDoc: (coll: string, id: string) => any;
  hap: (pattern: any) => void;
  initGal: () => void;
  normCode: (s: any) => string;
  photoNew: (file: any) => Promise<any>;
  scanSheet: (cb: (code: string) => void, title?: string) => void;
  setEd: (v: any) => void;
  tot: (it: any) => number;
  grpName: (k: string) => string;
  szPr: (it: any, x: any) => string;
  ROLE: () => string;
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
    return `<div class="card" data-s="${x.id}" style="${m==='del'&&on?'outline:3px solid var(--red);outline-offset:-3px;':''}">${stkCover(x)}${m==='del'?`<span style="position:absolute;top:8px;inset-inline-start:8px;width:26px;height:26px;border-radius:50%;border:2px solid #fff;background:${on?'var(--red)':'rgba(0,0,0,.4)'};color:#fff;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700">${on?'✓':''}</span>`:''}${m==='org'&&np>1?`<span style="position:absolute;top:8px;inset-inline-start:8px;background:var(--ac);color:var(--acx);border-radius:10px;padding:1px 8px;font-size:12px;font-weight:700">${np} صور</span>`:''}${stkBody(x)}</div>`};
  const top=!m?`<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><input id="stkq" placeholder="ابحث في المخزون بالكود أو الاسم…" value="${d.esc(search)}" style="flex:1 1 0;min-width:0">${n?`<button class="btn g" id="sedit" style="padding:7px 12px;font-size:13px;border-radius:18px;white-space:nowrap">تعديل</button>`:''}</div>
    <div class="chips" style="padding:0 0 8px">${[['all','الكل ('+n+')'],['det','بتفاصيل'],['code','كود بس'],['noph','من غير صور']].map(([k,l])=>`<button class="chip ${filter===k?'on':''}" data-sf="${k}">${l}</button>`).join('')}</div>`
    :`<div class="sub" style="margin-bottom:10px">${m==='del'?'اضغط على القطع اللي عايز تحذفها':'اضغط ضغطة طويلة على مربع واسحبه فوق مربع تاني علشان يتجمعوا. واضغط على أي مربع لفتحه ونقل صوره.'}</div>`;
  const bar=m==='del'?`<div class="mbar"><span class="grow" style="font-size:14px">${stockState.sel.size} مختار</span><button class="btn g" id="sall" style="padding:7px 12px;font-size:13px">${stockState.sel.size===n?'إلغاء التحديد':'تحديد الكل'}</button><button class="btn r" id="sdelsel" style="padding:7px 14px;font-size:13px" ${stockState.sel.size?'':'disabled'}>حذف</button><button class="btn" id="sdone" style="padding:7px 14px;font-size:13px">تم</button></div>`
    :m==='org'?`<div class="mbar"><span class="grow" style="font-size:14px">وضع الترتيب</span><button class="btn" id="sdone" style="padding:7px 18px;font-size:13px">تم</button></div>`
    :`<button class="fab" id="addS">+ إضافة${d.draft()&&d.draft().items.length?' ('+d.draft().items.length+')':''}</button>`;
  const gh=base.length?base.map(cardH).join(''):`<div class="empty" style="grid-column:1/-1">${d.ready()?(n?'مفيش نتائج':'المخزون فاضي. دوس "+ إضافة".'):'جاري التحميل…'}</div>`;
  const bindCard=c=>{const id=c.dataset.s;c.onclick=()=>{if(m==='del'){stockState.sel.has(id)?stockState.sel.delete(id):stockState.sel.add(id);render()}else if(m==='org')boxOpen(id);else stkShow(id)};if(m==='org')dragTile(c,d.stkMerge)};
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
    try{await stkDelIds(ids);stockState.sel.clear();stockState.mode=null;render()}catch(e){d.toast('الحذف فشل، جرب تاني');render()}};
}

function dragTile(t,onDrop){
  let timer=null,sx=0,sy=0,act=false,cl=null,over=null,cw=0,chh=0;
  const clean=()=>{clearTimeout(timer);if(cl){cl.remove();cl=null}if(over){over.style.outline='';over=null}t.style.opacity='';act=false;window.__drag=0};
  t.addEventListener('touchstart',e=>{if(e.touches.length!==1)return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;act=false;clearTimeout(timer);
    timer=setTimeout(()=>{act=true;window.__drag=1;d.hap(15);const r=t.getBoundingClientRect();cw=r.width;chh=r.height;cl=t.cloneNode(true);
      cl.style.cssText='position:fixed;z-index:60;pointer-events:none;margin:0;width:'+cw+'px;left:'+r.left+'px;top:'+r.top+'px;opacity:.93;transform:scale(1.06);box-shadow:0 14px 32px rgba(0,0,0,.5)';
      document.body.appendChild(cl);t.style.opacity='.3'},220)},{passive:true});
  t.addEventListener('touchmove',e=>{const p=e.touches[0];
    if(!act){if(Math.hypot(p.clientX-sx,p.clientY-sy)>9)clearTimeout(timer);return}
    if(e.cancelable)e.preventDefault();
    cl.style.left=(p.clientX-cw/2)+'px';cl.style.top=(p.clientY-chh/2)+'px';
    if(p.clientY<150)window.scrollBy(0,-12);else if(p.clientY>innerHeight-90)window.scrollBy(0,12);
    const el=document.elementFromPoint(p.clientX,p.clientY),tg=el&&el.closest?el.closest('[data-s]'):null,nt=tg&&tg!==t?tg:null;
    if(nt!==over){if(over)over.style.outline='';over=nt;if(over){over.style.outline='3px solid var(--ac)';over.style.outlineOffset='-3px';d.hap(6)}}},{passive:false});
  t.addEventListener('touchend',e=>{if(!act){clean();return}if(e.cancelable)e.preventDefault();const tg=over;clean();if(tg)onDrop(t.dataset.s,tg.dataset.s)},{passive:false});
  t.addEventListener('touchcancel',clean)}
async function stkMerge(a,b){const s=d.stk().find(x=>x.id===a),t=d.stk().find(x=>x.id===b);if(!s||!t||a===b)return;
  if(s.item)return d.toast('القطعة دي ليها تفاصيل، افتحها وانقلها للمعرض الأول');
  if(s.code)return d.toast('القطعة دي ليها كود وعدد، مينفعش تتجمع');
  const old=d.photosOf(t),np=[...old,...d.photosOf(s)],{id:_,...sd}=s;
  try{await d.db().collection('stock').doc(b).update({photo:np[0],photos:np});await d.db().collection('stock').doc(a).delete();
    d.toast('اتجمّعوا ('+np.length+' صور)',async()=>{await d.db().collection('stock').doc(a).set(sd);await d.db().collection('stock').doc(b).update({photo:old[0]||'',photos:old})})}
  catch(e){d.toast('فشل، جرب تاني')}}
async function stkDelIds(ids){if(d.ROLE()==='staff')return d.toast('مش مسموح للموظف');
  const snap=ids.map(id=>d.stk().find(x=>x.id===id)).filter(Boolean).map(x=>{const {id,...d}=x;return[id,d]});
  await Promise.all(snap.map(([id])=>d.db().collection('stock').doc(id).delete()));
  d.toast('اتحذف '+snap.length+(snap.length===1?' مربع':' مربعات'),()=>Promise.all(snap.map(([id,d])=>d.db().collection('stock').doc(id).set(d))))}
function stkEditMenu(){
  d.sheet(`<div class="nm" style="font-size:18px">تعديل المخزن</div>
  <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">
  <button class="btn g" id="m1" style="padding:14px;font-size:16px;text-align:start">ترتيب الصور وتجميعها<br><small class="mut" style="font-weight:400">اسحب مربع فوق مربع، أو افتح مربع وانقل صوره</small></button>
  <button class="btn g" id="m2" style="padding:14px;font-size:16px;text-align:start">اختيار وحذف<br><small class="mut" style="font-weight:400">حدد القطع اللي عايز تحذفها</small></button>
  <button class="btn r" id="m3" style="padding:14px;font-size:16px;text-align:start">حذف كل المخزن<br><small style="font-weight:400">${d.stk().length} مربع</small></button></div>
  <button class="btn g" id="m0" style="margin-top:12px;width:100%">إغلاق</button>`);
  d.$('#m0').onclick=d.close;
  d.$('#m1').onclick=()=>{d.close();setStockMode('org');render()};
  d.$('#m2').onclick=()=>{d.close();setStockMode('del');render()};
  d.$('#m3').onclick=()=>d.ask('تمسح كل المخزن ('+d.stk().length+' مربع)؟ هيظهر زر تراجع لثواني بعد المسح.','أيوه، امسح الكل',()=>stkDelIds(d.stk().map(x=>x.id)))}
async function boxMove(x,idxs,mode,tg){
  const ph=d.photosOf(x),picked=idxs.map(i=>ph[i]),rest=ph.filter((_,i)=>!idxs.includes(i));
  if(!rest.length&&x.item){d.toast('القطعة دي ليها تفاصيل، سيب فيها صورة واحدة على الأقل');return false}
  const {id:xid,...xd}=x,created=[],t=Date.now();let tOld=null;
  try{
    if(mode==='new'){const k=d.uid('k');created.push(k);await d.db().collection('stock').doc(k).set({photo:picked[0],photos:picked,note:'',ts:t})}
    else if(mode==='each')await Promise.all(picked.map((p,j)=>{const k=d.uid('k');created.push(k);return d.db().collection('stock').doc(k).set({photo:p,photos:[p],note:'',ts:t+j})}));
    else if(mode==='to'){tOld=d.photosOf(tg);const np=[...tOld,...picked];await d.db().collection('stock').doc(tg.id).update({photo:np[0],photos:np})}
    if(rest.length)await d.db().collection('stock').doc(xid).update({photo:rest[0],photos:rest});else await d.db().collection('stock').doc(xid).delete();
    d.toast(mode==='del'?'اتحذفت '+picked.length+(picked.length===1?' صورة':' صور'):'اتنقلت '+picked.length+(picked.length===1?' صورة':' صور'),async()=>{
      await d.db().collection('stock').doc(xid).set(xd);await Promise.all(created.map(k=>d.db().collection('stock').doc(k).delete()));
      if(tOld)await d.db().collection('stock').doc(tg.id).update({photo:tOld[0]||'',photos:tOld})});
    return true}catch(e){d.toast('فشل، جرب تاني');return false}}
function boxOpen(id,sel){const x=d.stk().find(i=>i.id===id);if(!x)return d.close();const ph=d.photosOf(x);sel=sel||new Set();const ns=sel.size;
  d.sheet(`<div class="nm" style="font-size:18px">${d.esc((x.item&&x.item.name)||x.note||'مربع')} (${ph.length} ${ph.length===1?'صورة':'صور'})</div><div class="sub" style="margin-top:2px">اضغط على الصور اللي عايزها وبعدين اختار</div>
  <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">${ph.map((u,i)=>`<div data-bi="${i}" style="position:relative;aspect-ratio:1;border-radius:10px;overflow:hidden;outline:${sel.has(i)?'3px solid var(--ac)':'0'};outline-offset:-3px"><img src="${d.esc(u)}" alt="" draggable="false" style="width:100%;height:100%;object-fit:cover;display:block;${sel.has(i)?'opacity:.65':''}">${sel.has(i)?'<span style="position:absolute;top:6px;inset-inline-start:6px;width:24px;height:24px;border-radius:50%;background:var(--ac);color:var(--acx);display:flex;align-items:center;justify-content:center;font-weight:700">✓</span>':''}</div>`).join('')}</div>
  <div style="display:flex;flex-direction:column;gap:8px;margin-top:14px">
  ${ph.length>1?`<button class="btn g" id="bnw" ${ns?'':'disabled'}>مربع جديد بالصور المختارة${ns?' ('+ns+')':''}</button>`:''}
  ${ns>1&&ph.length>1?`<button class="btn g" id="beh">كل صورة في مربع لوحدها</button>`:''}
  <button class="btn g" id="bmv" ${ns?'':'disabled'}>نقل لمربع تاني…</button>
  <button class="btn r" id="bdl" ${ns?'':'disabled'}>حذف الصور المختارة</button></div>`);
  document.querySelectorAll('[data-bi]').forEach(d=>d.onclick=()=>{const i=+d.dataset.bi;sel.has(i)?sel.delete(i):sel.add(i);boxOpen(id,sel)});
  const run=async(mode,tg)=>{const ok=await boxMove(x,[...sel].sort((a,b)=>a-b),mode,tg);if(ok)d.close()};
  if(d.$('#bnw'))d.$('#bnw').onclick=()=>run('new');if(d.$('#beh'))d.$('#beh').onclick=()=>run('each');
  d.$('#bdl').onclick=()=>run('del');d.$('#bmv').onclick=()=>boxPick(x,sel)}
function boxPick(x,sel){const others=d.stk().filter(o=>o.id!==x.id);
  d.sheet(`<div class="nm" style="font-size:18px">انقل ${sel.size} ${sel.size===1?'صورة':'صور'} لأنهي مربع؟</div>
  ${others.length?`<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">${others.map(o=>`<div class="card" data-tg="${o.id}">${d.coverH(d.photosOf(o))}</div>`).join('')}</div>`:'<div class="empty">مفيش مربعات تانية. استخدم "مربع جديد بالصور المختارة".</div>'}`,()=>boxOpen(x.id,sel));
  document.querySelectorAll('[data-tg]').forEach(c=>c.onclick=async()=>{const tg=d.stk().find(o=>o.id===c.dataset.tg);if(!tg)return;const ok=await boxMove(x,[...sel].sort((a,b)=>a-b),'to',tg);if(ok)d.close()})}
function stkCover(x){const ph=d.photosOf(x);
  if(!ph.length&&x.code&&!x.item)return `<div class="ph" style="aspect-ratio:3/2;flex-direction:column;line-height:1.15"><b style="font-size:34px;color:var(--ac);font-variant-numeric:tabular-nums">${+x.qty||1}</b><span>قطعة</span></div>`;
  return d.coverH(ph)}
function stkBody(x){const code=x.code||(x.item&&x.item.code)||'',nm=(x.item&&x.item.name)||x.note||'',co=x.code&&!x.item&&!d.photosOf(x).length;
  return `<div class="b">${nm||!code?`<div class="nm">${d.esc(nm||'بدون اسم')}</div>`:''}${x.item?`<div class="sub">${N(x.item.price)} ج • ${d.tot(x.item)} قطعة</div>`:(x.code&&!co&&(+x.qty||1)>1?`<div class="sub">${+x.qty} قطعة</div>`:'')}${code?`<div style="direction:ltr;text-align:left;unicode-bidi:isolate;font-weight:700;font-size:${co?16:14}px;margin-top:${nm?4:0}px">${d.esc(code)}</div>`:''}</div>`}
function kcBind(){const inp=d.$('#kc'),kq=d.$('#kq'),btn=d.$('#kca'),st=d.$('#kcs');if(!inp||!btn||!kq)return;let cnt=0;
  const go=async()=>{const code=d.normCode(inp.value);if(!code){inp.focus();return}
    const add=Math.min(100000,Math.max(1,Math.floor(+d.normCode(kq.value))||1));inp.value='';kq.value='';inp.focus();const k=code.toLowerCase(),ex=d.stk().find(s=>s.code&&String(s.code).toLowerCase()===k);
    try{let n=add;
      if(ex){n=(+ex.qty||1)+add;await d.db().collection('stock').doc(ex.id).update({qty:n})}
      else await d.db().collection('stock').doc(d.uid('k')).set({code,qty:add,photo:'',photos:[],note:'',ts:Date.now()});
      cnt+=add;d.hap(10);st.style.color=ex?'var(--amb)':'var(--ac)';
      st.textContent=(ex?'اتكرر الكود ':'كود جديد ')+(ex?ex.code:code)+' • العدد '+n+' • اتسجل '+cnt+' قطعة'}
    catch(e){st.style.color='var(--red)';st.textContent='الحفظ فشل، جرب تاني'}};
  btn.onclick=go;inp.onkeydown=kq.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}}}
function kcRow(x){return `<div class="row" style="margin-top:6px"><div class="grow"><div class="sub">الكود</div><b style="direction:ltr;unicode-bidi:isolate;display:inline-block">${d.esc(x.code)}</b></div><button class="btn g" id="kdn" style="padding:6px 14px;font-size:18px">−</button><input id="kq" type="number" inputmode="numeric" enterkeyhint="done" min="1" value="${+x.qty||1}" style="width:76px;flex:0 0 76px;min-width:0;text-align:center;font-size:18px;font-weight:700;padding:6px 4px"><button class="btn g" id="kup" style="padding:6px 14px;font-size:18px">+</button></div>`}
function kcShowBind(id){const up=d.$('#kup'),dn=d.$('#kdn');if(!up||!dn)return;
  const set=async d=>{const x=d.stk().find(i=>i.id===id);if(!x)return;const c=+x.qty||1,n=Math.max(1,c+d);if(n===c)return;d.hap(8);
    try{await d.db().collection('stock').doc(id).update({qty:n});stkShow(id)}catch(e){d.toast('فشل، جرب تاني')}};
  const qi=d.$('#kq');if(qi){const go=async()=>{const x=d.stk().find(i=>i.id===id);if(!x)return;const c=+x.qty||1,n=Math.max(1,Math.floor(+qi.value)||c);if(n===c){qi.value=c;return}d.hap(8);try{await d.db().collection('stock').doc(id).update({qty:n});stkShow(id)}catch(e){d.toast('فشل، جرب تاني')}};qi.onblur=go;qi.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();qi.blur()}};qi.onfocus=()=>{qi.placeholder=qi.value;qi.value=''}}
  up.onclick=()=>set(1);dn.onclick=()=>set(-1)}
const dSrc=e=>e.d||e.u;
function normG(G,n){const seen=new Set,out=[];(G||[]).forEach(l=>{const m=l.filter(i=>i<n&&!seen.has(i));m.forEach(i=>seen.add(i));if(m.length)out.push(m)});for(let i=0;i<n;i++)if(!seen.has(i))out.push([i]);return out}
function dProg(){const D=d.draft();if(!D)return;const n=D.items.length,dn=D.items.filter(e=>e.d||e.err).length;
  document.querySelectorAll('.dprog').forEach(el=>{el.textContent=dn<n?'جاري تجهيز الصور في الخلفية ('+dn+' من '+n+')…':'الصور جاهزة ✓'})}
function draftAdd(files){if(!d.draft())d.setDraft({items:[],G:null,mode:null,cam:false});
  files.forEach(f=>{const e={u:URL.createObjectURL(f),d:null,err:false};
    e.p=d.setDraftQ(d.draftQ().then(()=>d.photoNew(f)).then(dd=>{e.d=dd}).catch(()=>{e.err=true}).then(dProg));d.draft().items.push(e)})}
function draftClear(){if(d.draft())d.draft().items.forEach(e=>{try{URL.revokeObjectURL(e.u)}catch(x){}});d.setDraft(null)}
async function draftSave(groups){const items=d.draft().items;await Promise.all(items.map(e=>e.p));
  const docs=groups.map(l=>l.map(i=>items[i]).filter(e=>e&&e.d)).filter(l=>l.length),total=groups.reduce((a,l)=>a+l.length,0),ok=docs.reduce((a,l)=>a+l.length,0),t=Date.now();
  await Promise.all(docs.map((l,j)=>d.db().collection('stock').doc(d.uid('k')).set({photo:l[0].d,photos:l.map(e=>e.d),note:'',ts:t+j})));
  return{boxes:docs.length,photos:ok,bad:total-ok}}
function draftSingle(){d.close();d.toast('جاري حفظ الصورة…');draftSave([[0]]).then(r=>{draftClear();d.toast(r.photos?'اتضافت صورة':'الصورة فشلت')}).catch(()=>d.toast('الحفظ فشل، افتح إضافة وكمّل'))}
function stkAdd(){
  const D=d.draft(),n=D?D.items.length:0,ls='position:relative;margin:0;text-align:center;font-size:16px;color:var(--tx)',is='position:absolute;inset:0;opacity:0;width:100%;height:100%';
  d.sheet(`<div class="nm" style="font-size:18px">إضافة للمخزون</div>
  <label>إضافة بالكود</label><div style="display:flex;gap:8px"><input id="kc" placeholder="اكتب الكود واضغط إضافة" autocomplete="off" autocapitalize="off" style="flex:1 1 0;min-width:0;width:auto"><input id="kq" type="text" inputmode="numeric" placeholder="العدد" aria-label="العدد (اختياري)" autocomplete="off" style="flex:0 0 68px;width:68px;min-width:0;text-align:center;padding:6px 4px"><button class="btn g" id="ksc" aria-label="مسح كود" style="padding:10px 12px">📷</button><button class="btn" id="kca" style="padding:10px 22px;white-space:nowrap">إضافة</button></div><div id="kcs" class="sub" style="margin:6px 0 4px;min-height:20px"></div>
  ${n?`<div style="display:flex;gap:8px;margin-top:12px"><button class="btn grow" id="sres" style="padding:12px">كمّل الصور اللي اخترتها (${n})</button><button class="btn r" id="sdis" style="padding:12px">مسح</button></div><div class="sub dprog" style="margin-top:6px"></div>`:''}
  <div style="display:flex;gap:8px;margin-top:12px"><label class="btn g grow" style="${ls}">${ic('image')}من المعرض<input id="sf" type="file" accept="image/*" multiple style="${is}"></label><label class="btn g grow" style="${ls}">${ic('cam')}تصوير<input id="sf2" type="file" accept="image/*" capture="environment" style="${is}"></label></div>
  <button class="btn g" id="sn2" style="margin-top:10px;width:100%">+ قطعة بتفاصيلها (اسم، سعر، ألوان، مقاسات)</button><button class="btn g" id="sc" style="margin-top:14px;width:100%">إغلاق</button>`);
  dProg();
  d.$('#sc').onclick=d.close;kcBind();if(d.$('#ksc'))d.$('#ksc').onclick=()=>d.scanSheet(c=>{const i=d.$('#kc');if(i)i.value=c;const b=d.$('#kca');if(b)b.click()},'مسح كود الإضافة');d.$('#sn2').onclick=()=>{d.setEd({id:null,name:'',code:'',cat:'',color:'',price:'',photos:[],sizes:[{s:'',q:1}],stockId:d.uid('k'),stockNew:true});drawEd()};
  if(d.$('#sres'))d.$('#sres').onclick=()=>{D.cam&&D.items.length?stkCam():stkGroup()};
  if(d.$('#sdis'))d.$('#sdis').onclick=()=>{draftClear();stkAdd()};
  const go=cam=>e=>{const fs=[...e.target.files];e.target.value='';if(!fs.length)return;draftAdd(fs);const dr=d.draft();
    if(cam){dr.cam=true;stkCam();return}
    if(dr.items.length===1){draftSingle();return}
    dr.cam=false;stkGroup()};
  d.$('#sf').onchange=go(false);d.$('#sf2').onchange=go(true);
}
function stkCam(){const D=d.draft();if(!D||!D.items.length)return stkAdd();const ps=D.items;D.cam=true;
  const ls='position:relative;margin:12px 0 0;text-align:center;font-size:16px;color:var(--tx);padding:14px',is='position:absolute;inset:0;opacity:0;width:100%;height:100%';
  d.sheet(`<div class="nm" style="font-size:18px">صور متصوّرة (${ps.length})</div><div class="sub dprog" style="margin-top:4px"></div>
  <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">${ps.map((e,i)=>`<div style="position:relative"><img src="${d.esc(dSrc(e))}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px"><b data-cx="${i}" style="position:absolute;top:4px;inset-inline-end:4px;background:var(--red);color:#fff;border-radius:50%;width:24px;height:24px;text-align:center;line-height:24px;font-size:15px">×</b></div>`).join('')}</div>
  <label class="btn g" style="${ls}">${ic('cam')}صورة تانية<input id="cf" type="file" accept="image/*" capture="environment" style="${is}"></label>
  <button class="btn" id="cdn" style="margin-top:10px;width:100%;padding:14px;font-size:16px">${ps.length>1?'تم، كمّل':'حفظ'}</button>`,()=>stkAdd());
  dProg();
  d.$('#cf').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;draftAdd([f]);stkCam()};
  document.querySelectorAll('[data-cx]').forEach(b=>b.onclick=()=>{const r=ps.splice(+b.dataset.cx,1)[0];try{URL.revokeObjectURL(r.u)}catch(x){}D.G=null;ps.length?stkCam():(draftClear(),stkAdd())});
  d.$('#cdn').onclick=()=>{if(ps.length>1){D.cam=false;return stkGroup()}draftSingle()}}
function stkGroup(){const D=d.draft();if(!D||!D.items.length)return stkAdd();const ps=D.items;let mode=D.mode,G=normG(D.G,ps.length);
  const setMode=m=>{mode=m;G=m==='all'?[ps.map((_,i)=>i)]:ps.map((_,i)=>[i]);draw()};
  const tile=(l,k)=>{const n=l.length,wide=mode==='all'&&n>1,cols=wide?3:(n<=1?1:n<=4?2:3),shown=l.slice(0,9);
    const imgs=shown.map(i=>`<img src="${d.esc(dSrc(ps[i]))}" alt="" draggable="false" style="width:100%;${wide?'aspect-ratio:1;':'height:100%;'}object-fit:cover;display:block;min-height:0">`).join('');
    return `<div class="gt" data-k="${k}" style="position:relative;${wide?'grid-column:1/-1;':'aspect-ratio:1;'}border-radius:12px;overflow:hidden;border:2px solid ${n>1?'var(--ac)':'var(--bd)'};background:var(--card)">
      <div style="${wide?'':'position:absolute;inset:0;'}display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));grid-auto-rows:${wide?'auto':'1fr'};gap:2px">${imgs}</div>
      ${n>1?`<span style="position:absolute;bottom:5px;inset-inline-start:5px;background:var(--ac);color:var(--acx);border-radius:10px;padding:1px 8px;font-size:12px;font-weight:700">${n} صور</span>`:''}
      ${n>1&&mode==='custom'?`<button class="btn r" data-sp="${k}" style="position:absolute;top:5px;inset-inline-end:5px;padding:2px 10px;font-size:12px">فك</button>`:''}</div>`};
  const draw=()=>{
    D.mode=mode;D.G=G;D.cam=false;const sc=d.$('.sh')?d.$('.sh').scrollTop:0;
    const cs='padding:13px 12px;font-size:15px;border-radius:14px;width:100%;text-align:start;white-space:normal;line-height:1.4';
    d.sheet(`<div class="nm" style="font-size:18px">${ps.length} صور، تحب تضيفهم إزاي؟</div><div class="sub dprog" style="margin-top:4px"></div>
    <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">
    <button class="chip ${mode==='sep'?'on':''}" data-m="sep" style="${cs}">كل صورة لوحدها<br><small class="mut">${ps.length} مربعات منفصلة في المخزون</small></button>
    <button class="chip ${mode==='all'?'on':''}" data-m="all" style="${cs}">كلهم في مربع واحد<br><small class="mut">مربع واحد فيه ${ps.length} صور</small></button>
    <button class="chip ${mode==='custom'?'on':''}" data-m="custom" style="${cs}">أنا أختار<br><small class="mut">اسحب صورة وسيبها فوق صورة تانية علشان يتجمعوا</small></button></div>
    ${mode==='custom'?`<div class="sub" style="margin-top:12px">اضغط على الصورة ثانية واحدة وسيبها تتحرك، واسحبها فوق الصورة اللي عايزها معاها وسيبها. الزر «فك» بيفصل المجموعة.</div>`:''}
    <div id="gg" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">${G.map((l,k)=>tile(l,k)).join('')}</div>
    <button class="btn" id="gok" style="margin-top:16px;width:100%;padding:14px;font-size:16px" ${mode?'':'disabled'}>${mode?'حفظ ('+G.length+(G.length===1?' مربع':' مربعات')+')':'اختار الأول'}</button>`,()=>stkAdd());
    const s2=d.$('.sh');if(s2)s2.scrollTop=sc;dProg();
    document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
    document.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{const k=+b.dataset.sp;G.splice(k,1,...G[k].map(i=>[i]));d.hap(10);draw()});
    if(mode==='custom')document.querySelectorAll('.gt').forEach(t=>{
      let timer=null,sx=0,sy=0,act=false,cl=null,over=null,cw=0,chh=0;const k=+t.dataset.k;
      const clean=()=>{clearTimeout(timer);if(cl){cl.remove();cl=null}if(over){over.style.outline='';over=null}t.style.opacity='';act=false};
      t.addEventListener('touchstart',e=>{if(e.target.closest('[data-sp]'))return;e.stopPropagation();if(e.touches.length!==1)return;
        sx=e.touches[0].clientX;sy=e.touches[0].clientY;act=false;clearTimeout(timer);
        timer=setTimeout(()=>{act=true;d.hap(15);const r=t.getBoundingClientRect();cw=r.width;chh=r.height;cl=t.cloneNode(true);
          cl.style.cssText='position:fixed;z-index:60;pointer-events:none;margin:0;width:'+cw+'px;height:'+chh+'px;left:'+r.left+'px;top:'+r.top+'px;opacity:.93;transform:scale(1.08);box-shadow:0 14px 32px rgba(0,0,0,.5)';
          document.body.appendChild(cl);t.style.opacity='.3'},170)},{passive:true});
      t.addEventListener('touchmove',e=>{const p=e.touches[0];
        if(!act){if(Math.hypot(p.clientX-sx,p.clientY-sy)>9)clearTimeout(timer);return}
        if(e.cancelable)e.preventDefault();e.stopPropagation();
        cl.style.left=(p.clientX-cw/2)+'px';cl.style.top=(p.clientY-chh/2)+'px';
        const sh=d.$('.sh');if(sh){const b=sh.getBoundingClientRect();if(p.clientY<b.top+70)sh.scrollTop-=10;else if(p.clientY>b.bottom-70)sh.scrollTop+=10}
        const el=document.elementFromPoint(p.clientX,p.clientY),tg=el&&el.closest?el.closest('.gt'):null,nt=tg&&tg!==t?tg:null;
        if(nt!==over){if(over)over.style.outline='';over=nt;if(over){over.style.outline='3px solid var(--ac)';over.style.outlineOffset='2px';d.hap(6)}}},{passive:false});
      const end=e=>{if(!act){clean();return}e.stopPropagation();const tg=over;clean();
        if(tg){const to=+tg.dataset.k;if(to!==k&&G[to]&&G[k]){G[to]=[...G[to],...G[k]];G.splice(k,1);d.hap([10,30,10]);draw()}}};
      t.addEventListener('touchend',end);t.addEventListener('touchcancel',clean)});
    d.$('#gok').onclick=async()=>{if(!mode)return;const b=d.$('#gok');b.disabled=true;
      if(D.items.some(e=>!e.d&&!e.err))b.textContent='مستني تجهيز الصور…';
      try{const r=await draftSave(G);draftClear();d.toast(r.photos?'اتضافت '+r.photos+' صور في '+r.boxes+(r.boxes===1?' مربع':' مربعات')+(r.bad?' (فشلت '+r.bad+')':''):'الصور فشلت');d.close()}
      catch(e){d.toast('الحفظ فشل، جرب تاني');b.disabled=false;draw()}}};
  draw()}
function stkShow(id){const x=d.stk().find(i=>i.id===id);if(!x)return d.close();const it=x.item;
  d.sheet(`${gal(x)}
  ${it?`<div class="row"><div class="grow"><div class="nm" style="font-size:18px">${d.esc(it.name)}</div><div class="sub">${d.esc([it.cat,it.color,it.code&&'كود '+it.code].filter(Boolean).join(' • '))}</div></div><div class="pr" style="font-size:18px">${N(it.price)} ج</div></div>
  ${it.loc||it.grp?`<div class="sub" style="margin:6px 0;font-weight:600">${[it.loc&&'القسم '+it.loc,it.grp&&d.grpName(it.grp)].filter(Boolean).join(' • ')}</div>`:''}
  ${(it.sizes||[]).map(s=>`<div class="row"><div class="grow">${szH(s)}${d.szPr(it,s)}${s.cq?`<div class="sub">${s.cq.map(e=>d.esc(e.c)+' '+e.q).join(' • ')}</div>`:''}</div><span class="q" style="min-width:64px;white-space:nowrap">${s.q} <small style="font-weight:400">قطعة</small></span></div>`).join('')}`:`${x.code?kcRow(x):''}<div class="sub" style="margin:10px 0">${d.esc(x.note||(x.code?'':'لسه مفيش تفاصيل للقطعة دي'))}</div>`}
  <div style="display:flex;gap:8px;margin-top:14px"><button class="btn grow" id="sm">نقل للمعرض</button><button class="btn g grow" id="se">${it?'تعديل التفاصيل':'إضافة التفاصيل'}</button></div>
  <div style="display:flex;gap:8px;margin-top:10px"><button class="btn g grow" id="sx">إغلاق</button><button class="btn r" id="sd">حذف</button></div>`);
  d.initGal();d.$('#sx').onclick=d.close;kcShowBind(id);
  const phs=x.photos&&x.photos.length?x.photos:(x.photo?[x.photo]:[]);
  d.$('#se').onclick=()=>{d.setEd({...(it?JSON.parse(JSON.stringify(it)):{name:x.note||'',code:x.code||'',cat:'',color:'',price:'',sizes:[{s:'',q:+x.qty||1}]}),id:null,photos:[...phs],stockId:id});drawEd()};
  d.$('#sd').onclick=()=>d.ask('تحذف القطعة دي من المخزون؟','أيوه، احذف',()=>d.delDoc('stock',id));
  d.$('#sm').onclick=()=>{if(it){d.setEd({...JSON.parse(JSON.stringify(it)),id:null,restoreId:x.itemId,photos:[...phs],fromStock:id})}else d.setEd({id:null,name:x.note||'',code:x.code||'',cat:'',color:'',price:'',photos:[...phs],sizes:[{s:'',q:+x.qty||1}],fromStock:id});drawEd()};
}

  return {
    render,
    page: { stkAdd, stkShow, stkEditMenu, stkDelIds, stkMerge, boxOpen, dragTile, stkCover, stkBody, normG, stkCam, stkGroup, kcBind, kcRow, kcShowBind, draftAdd, draftClear, draftSave, draftSingle, boxMove, boxPick, dProg, dSrc },
  };
}

