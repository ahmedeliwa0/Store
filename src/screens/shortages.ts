/* The shortages screen: every size and colour that has run out or has one
   left, the banner that says how many, and the reorder list with copy and CSV.

   The rows are computed from the page's pieces; the piece data, the size and
   colour helpers and the sheet come in through the surface below. Behaviour is
   unchanged. */

import { csvDay } from '../data/text';

export interface ShortagesDeps {
  $: (sel: string) => any;
  items: () => any[];
  cqGet: (x: any, c: string) => any;
  szT: (x: any) => string;
  norm: (s: any) => string;
  photosOf: (x: any) => any[];
  esc: (s: any) => string;
  sheet: (html: string, back?: any, lg?: boolean) => void;
  close: () => void;
  copyTxt: (t: string) => void;
  downloadCSV: (name: string, rows: any[]) => void;
}

export function createShortages(pg: ShortagesDeps) {
  const $ = pg.$;
  const sheet = pg.sheet;
  const close = pg.close;

/* ---------- 7) النواقص: تنبيه لكل مقاس/لون، وقائمة النواقص ---------- */
function lowRows(){
  const out=[];
  pg.items().forEach(it=>(it.sizes||[]).forEach((x,i)=>{
    const cols=(x.cq&&x.cq.length)?x.cq.map(e=>e.c):[''];
    cols.forEach(c=>{
      const q=c?pg.cqGet(x,c):(+x.q||0);
      if(q<=1)out.push({it,i,x,c,q,label:pg.szT(x)+(c?' • '+c:'')});
    });
  }));
  return out.sort((a,b)=>a.q-b.q||pg.norm(a.it.name).localeCompare(pg.norm(b.it.name)))}
function lowBanH(){
  const L=lowRows(),out=L.filter(r=>r.q<=0).length,low=L.filter(r=>r.q>0).length;
  if(!L.length)return '';
  return `<div onclick="openReorder()" style="display:flex;align-items:center;gap:10px;padding:10px 12px;margin:0 0 10px;border:1px solid var(--amb);border-radius:14px;background:var(--card);cursor:pointer">
    <div class="grow" style="min-width:0"><b style="color:var(--amb);font-size:14px">${out?'خلص '+out+' مقاس':'فيه '+low+' مقاس ناقص'}</b>
    <div class="sub">${L.length} مقاس ناقص — اضغط للقائمة</div></div>
    <span class="btn g" style="padding:7px 12px;font-size:13px">اعرض</span></div>`}
function lowBanBind(){/* البانر بيشتغل بـ onclick مباشر، مفيش ربط مطلوب */}

function openReorder(){
  const L=lowRows();
  const groups=new Map();
  L.forEach(r=>{if(!groups.has(r.it.id))groups.set(r.it.id,{it:r.it,rows:[]});groups.get(r.it.id).rows.push(r)});
  const body=[...groups.values()].map(g=>`<div style="border:1px solid var(--bd);border-radius:12px;padding:10px;margin-top:10px;background:var(--card)">
    <div style="display:flex;gap:8px;align-items:center">${pg.photosOf(g.it)[0]?`<img src="${pg.esc(pg.photosOf(g.it)[0])}" style="width:44px;height:44px;border-radius:8px;object-fit:cover" alt="">`:''}
    <div class="grow" style="min-width:0"><div class="nm" style="font-size:14px">${pg.esc(g.it.name)}</div><div class="sub">${pg.esc([g.it.code&&'كود '+g.it.code,g.it.loc&&'قسم '+g.it.loc].filter(Boolean).join(' • '))}</div></div>
    <b class="pr" style="font-size:12px;color:var(--amb)">${g.rows.length} مقاس</b></div>
    <div style="margin-top:6px">${g.rows.map(r=>`<div style="display:flex;gap:8px;align-items:center;padding:5px 0;border-top:1px solid var(--bd);font-size:13px">
      <span class="grow" style="min-width:0">${pg.esc(r.label)}</span>
      <span class="${r.q<=0?'q z':'q l'}" style="min-width:52px">${r.q}</span></div>`).join('')}</div></div>`).join('')
    ||'<div class="empty">مفيش نواقص — كل المقاسات فيها قطعتين أو أكتر</div>';
  const zeros=L.filter(r=>r.q<=0).length,ones=L.length-zeros;
  pg.sheet(`<div class="nm" style="font-size:18px">النواقص</div>
  <div class="sub">المقاسات اللي خلصت (${zeros}) أو فاضل منها واحد (${ones}) — ${L.length} مقاس في ${groups.size} قطعة</div>
  <div style="display:flex;gap:8px;margin-top:10px">
  <button class="btn g grow" id="rocopy" style="padding:10px 12px;font-size:13px">نسخ القائمة</button>
  <button class="btn g" id="rocsv" style="padding:10px 12px;font-size:13px">CSV</button></div>
  <div id="rolist">${body}</div>`,pg.close,1);
  pg.$('#rocopy').onclick=()=>{const txt='النواقص ('+L.length+'):\n'+[...groups.values()].map(g=>'• '+g.it.name+' — '+g.rows.map(r=>r.label+' (فاضل '+r.q+')').join(' / ')).join('\n');pg.copyTxt(txt)};
  pg.$('#rocsv').onclick=()=>pg.downloadCSV('jard-low-stock-'+csvDay(Date.now())+'.csv',
    [['القطعة','الكود','القسم','المقاس','اللون','الفاضل']].concat(L.map(r=>[r.it.name,r.it.code||'',r.it.loc||'',pg.szT(r.x),r.c||'',r.q])));
}


  return { lowRows, lowBanH, lowBanBind, openReorder };
}
