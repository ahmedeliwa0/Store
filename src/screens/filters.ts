/* The filter engine: every property a piece carries becomes a filter of its
   own, and the chips, the filter bar and the filter sheet are built from the
   pieces themselves.

   The chosen values (FQ) and the price buckets (PB) belong to the engine and
   live here now; the page reads them through FQV/dropF and changes them
   through toggleF/clearF. What the page still owns — the pieces, the low-stock
   flag, the open/closed section flag and the screens — comes in through the
   surface below. Behaviour is unchanged. */

export interface FiltersDeps {
  $: (sel: string) => any;
  items: () => any[];
  LOW: () => number;
  tot: (it: any) => number;
  szT: (x: any) => string;
  colorsOf: (it: any) => string[];
  grpName: (k: string) => string;
  N: (n: any) => string;
  esc: (s: any) => string;
  setH: (el: any, html: string, after?: any) => void;
  renderInv: () => void;
  sheet: (html: string, back?: any, lg?: boolean) => void;
  close: () => void;
  lowF: () => boolean;
  setLowF: (v: boolean) => void;
  lOpen: () => boolean;
}

export function createFilters(pg: FiltersDeps) {
  const $ = pg.$;
  const setH = pg.setH;
  const sheet = pg.sheet;
  const close = pg.close;

/* ---------- 3) محرك الفلاتر: أي خاصية في القطعة تبقى فلتر لوحدها ---------- */
let FQ={};                 /* {مفتاح الخاصية: Set(قيم مختارة)} */
let PB=[];                 /* نطاقات السعر المحسوبة من البيانات */
const FK={__size:'المقاس',__color:'اللون',__qty:'المتاح',__price:'السعر',
  cat:'النوع',loc:'القسم',grp:'التبويب',code:'الكود',color:'الألوان',cost:'سعر الشراء',
  supplier:'المورد',season:'الموسم',brand:'الماركة',fabric:'القماش',note:'ملاحظات'};
const fLabel=k=>FK[k]||k;
const QTYV=['خلص','ناقص','متاح'];
const qtyOf=it=>pg.tot(it)<=0?'خلص':pg.tot(it)<=pg.LOW()?'ناقص':'متاح';
function priceBuckets(){
  const ps=pg.items().map(i=>+i.price||0).filter(p=>p>0);
  if(!ps.length)return [];
  const mn=Math.min(...ps),mx=Math.max(...ps);
  if(mx<=mn)return [{lo:mn,hi:mx,label:pg.N(mn)+' ج'}];
  const step=(mx-mn)/3,out=[];
  for(let k=0;k<3;k++){
    const lo=Math.round(mn+step*k),hi=k<2?Math.round(mn+step*(k+1)):mx;
    out.push({lo,hi,label:pg.N(lo)+'–'+pg.N(hi)+' ج'})}
  return out}
const priceLabel=p=>{const b=PB.find(b=>p>=b.lo&&p<=b.hi);return b?b.label:''};

/* كل الخصائص اللي القطعة بتحملها: أي حقل جديد في مستند القطعة يظهر لوحده */
function itemAttrs(it){
  const m={};
  Object.keys(it).forEach(k=>{
    if(k==='id'||k==='name'||k==='photo'||k==='photos'||k==='sizes'||k==='code'||k==='color'||k==='price')return;
    const v=it[k];
    if(v==null||v===''||typeof v==='object')return;
    if(typeof v==='string'||typeof v==='number'||typeof v==='boolean')m[k]=[String(v)];
  });
  const sz=new Set(),cols=new Set();
  (it.sizes||[]).forEach(x=>{const t=pg.szT(x);if(t)sz.add(t);(x.cq||[]).forEach(e=>{if(e.c)cols.add(e.c)})});
  pg.colorsOf(it).forEach(c=>cols.add(c));
  if(sz.size)m.__size=[...sz];
  if(cols.size)m.__color=[...cols];
  m.__qty=[qtyOf(it)];
  const pl=priceLabel(+it.price||0);if(pl)m.__price=[pl];
  return m}

function facetDefs(){
  PB=priceBuckets();
  const cnt={};
  const add=(k,v)=>{if(v==null||v==='')return;(cnt[k]=cnt[k]||{})[v]=(cnt[k][v]||0)+1};
  pg.items().forEach(it=>{const a=itemAttrs(it);Object.keys(a).forEach(k=>a[k].forEach(v=>add(k,v)))});
  const out=[];
  Object.keys(cnt).forEach(k=>{
    const vals=Object.keys(cnt[k]),uniq=vals.length;
    const fixed=['__qty','__price','__size','__color','cat','loc','grp'].includes(k);
    if(!fixed){
      if(uniq>40)return;                                  /* عمود قيمته مختلفة كل مرة مش فلتر */
      if(pg.items().length>6&&uniq>=pg.items().length*0.8)return;
    }
    if(!uniq)return;
    out.push({k,label:fLabel(k),vals:vals.sort((a,b)=>cnt[k][b]-cnt[k][a]).map(v=>({
      v,n:cnt[k][v],label:k==='grp'?pg.grpName(v):k==='loc'?'قسم '+v:v}))});
  });
  const ord=k=>{const i=['__qty','__size','__color','__price','cat','grp','loc'].indexOf(k);return i<0?99:i};
  out.sort((a,b)=>ord(a.k)-ord(b.k));
  return out}

function matchesF(it){
  const ks=Object.keys(FQ);if(!ks.length)return true;
  const a=itemAttrs(it);
  for(const k of ks){
    const s=FQ[k];if(!s||!s.size)continue;
    const vs=a[k]||[];
    if(!vs.some(v=>s.has(v)))return false}
  return true}
const fm=i=>matchesF(i);

/* نص البحث: الاسم والكود وكل خصائص القطعة، فأي حقل جديد يتلقط لوحده */
function searchBlob(it){
  const a=itemAttrs(it),parts=[it.name||'',it.code||'',it.cat||'',it.color||'',it.loc||'',it.grp?pg.grpName(it.grp):''];
  Object.keys(a).forEach(k=>parts.push(...a[k]));
  return parts.join(' ')}

const FQV=k=>FQ[k]||new Set();
function toggleF(k,v){const s=new Set(FQV(k));s.has(v)?s.delete(v):s.add(v);if(s.size)FQ[k]=s;else delete FQ[k]}
function clearF(){FQ={};pg.setLowF(false)}

/* صف شيبس خاصية واحدة */
function chipRow(k,allLabel,short){
  const def=facetDefs().find(f=>f.k===k);
  if(!def)return '';
  const sel=FQV(k);
  const cnt=pg.items().filter(matchesF).length;
  return `<button class="chip ${!sel.size?'on':''}" data-fk="${k}" data-fv="">${allLabel}</button>`+
    def.vals.slice(0,short||60).map(v=>`<button class="chip ${sel.has(v.v)?'on':''}" data-fk="${k}" data-fv="${pg.esc(v.v)}">${pg.esc(v.label)} (${v.n})</button>`).join('')}

function fBar(){
  const ks=Object.keys(FQ).filter(k=>FQ[k]&&FQ[k].size);
  if(!ks.length)return '';
  const chips=ks.map(k=>[...FQ[k]].map(v=>`<button class="chip on" data-unf="${k}|${pg.esc(v)}">${pg.esc(k==='grp'?pg.grpName(v):k==='loc'?'قسم '+v:v)} ×</button>`).join('')).join('');
  return `<div class="chips" style="padding:4px 0"><span class="sub" style="align-self:center;font-weight:700">الفلاتر:</span>${chips}<button class="chip" data-clr="1" style="color:var(--red)">مسح الكل</button></div>`}
const bindC=()=>{
  document.querySelectorAll('#fbar [data-clr]').forEach(b=>b.onclick=()=>{clearF();pg.renderInv()});
  document.querySelectorAll('#fbar [data-unf]').forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.unf.split('|');toggleF(k,v);pg.renderInv()});
  document.querySelectorAll('#fbar [data-fk]').forEach(b=>b.onclick=()=>{const k=b.dataset.fk;if(b.dataset.fv==='')delete FQ[k];else toggleF(k,b.dataset.fv);pg.renderInv()})};

function fRows(){
  const g=`<button class="chip ${pg.lowF()?'on':''}" data-low="1" style="color:var(--amb)">الناقص (${pg.items().filter(i=>pg.tot(i)<=pg.LOW()&&matchesF(i)).length})</button><button class="chip" data-openf="1" style="border-style:dashed">＋ فلتر</button>`+
    `<button class="chip ${!FQV('grp').size?'on':''}" data-fk="grp" data-fv="">الكل</button>`+
    (facetDefs().find(f=>f.k==='grp')||{vals:[]}).vals.map(v=>`<button class="chip ${FQV('grp').has(v.v)?'on':''}" data-fk="grp" data-fv="${pg.esc(v.v)}">${pg.esc(v.label)} (${v.n})</button>`).join('');
  const l=facetDefs().find(f=>f.k==='loc');
  const lrow=pg.lOpen()&&l?`<button class="chip ${!FQV('loc').size?'on':''}" data-fk="loc" data-fv="">كل الأقسام</button>`+l.vals.map(v=>`<button class="chip ${FQV('loc').has(v.v)?'on':''}" data-fk="loc" data-fv="${pg.esc(v.v)}">${pg.esc(v.label)} (${v.n})</button>`).join(''):'';
  return [g,lrow]}

const bindF=()=>{
  const bind=(root)=>{if(!root)return;root.querySelectorAll('.chip').forEach(x=>x.onclick=()=>{
    if(x.dataset.low){pg.setLowF(!pg.lowF());pg.renderInv();return}
    if(x.dataset.openf){openFilters();return}
    if(x.dataset.fk!=null){const k=x.dataset.fk;if(x.dataset.fv==='')delete FQ[k];else toggleF(k,x.dataset.fv);pg.renderInv()}})};
  bind(pg.$('#gchips'));bind(pg.$('#lchips'))};

/* شاشة اختيار الفلاتر: بتتبني من خصائص القطع نفسها */
function openFilters(){
  const defs=facetDefs();
  const body=defs.map(d=>{
    const sel=FQV(d.k);
    return `<div style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:14px">${pg.esc(d.label)}</b><span class="sub">${sel.size?sel.size+' مختار':'—'}</span></div>
    <div class="chips" style="flex-wrap:wrap;overflow:visible;padding:6px 0">${d.vals.slice(0,40).map(v=>`<button class="chip ${sel.has(v.v)?'on':''}" data-fk="${pg.esc(d.k)}" data-fv="${pg.esc(v.v)}">${pg.esc(v.label)} <small>(${v.n})</small></button>`).join('')}</div></div>`}).join('')||'<div class="empty">مفيش خصائص للفلترة لسه</div>';
  pg.sheet(`<div class="nm" style="font-size:18px">الفلاتر</div><div class="sub">كل خاصية في القطعة بتبان هنا لوحدها — ضيف أي حقل جديد للقطعة وهتلاقيه</div>
  <div id="fl">${body}</div>
  <div style="display:flex;gap:8px;margin-top:16px"><button class="btn grow" id="fok">تمام</button><button class="btn g" id="fclr">مسح الكل</button></div>`,pg.close,1);
  document.querySelectorAll('#fl [data-fk]').forEach(b=>b.onclick=()=>{toggleF(b.dataset.fk,b.dataset.fv);const s=pg.$('.sh')?pg.$('.sh').scrollTop:0;openFilters();const s2=pg.$('.sh');if(s2)s2.scrollTop=s});
  pg.$('#fok').onclick=()=>{pg.close();pg.renderInv()};
  pg.$('#fclr').onclick=()=>{clearF();const s=pg.$('.sh')?pg.$('.sh').scrollTop:0;openFilters();const s2=pg.$('.sh');if(s2)s2.scrollTop=s};
}

  return {
    facetDefs, matchesF, fm, searchBlob, chipRow, fBar, fRows, bindC, bindF, openFilters,
    toggleF, clearF, FQV, dropF: (k: string) => { delete FQ[k] },
    /** the whole chosen set at once, for restoring a state (the tests do this) */
    setFQ: (v: any) => { FQ = v },
  };
}
