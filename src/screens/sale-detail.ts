/* The two order sheets: the sale's detail and the return's detail, with the
   order numbers they print. The sales, the order numbers and the money text
   come from the page. */

import { N } from '../data/text';

export interface SaleDetailDeps {
  $: (sel: string) => any;
  sales: () => any[];
  NUMS: () => Map<any, any>;
  sheet: (html: string, back?: any, lg?: boolean) => void;
  esc: (s: any) => string;
  payLbl: (units: any[]) => string;
  szRows: (st: any, size: any) => any[];
  dy: (ts: number) => string;
  rng: () => [number, number];
}

export function createSaleDetail(pg: SaleDetailDeps) {
  const $ = pg.$;
  const sheet = pg.sheet;

function okey(s){if(s.oid)return s.oid;const e=new Date(s.ts);e.setHours(0,0,0,0);return [s.itemId,s.color,s.size,s.list,s.price,e.getTime()].join('|')}
function buildNums(){const m=new Map(),cnt={},m2=new Map(),[f,t]=pg.rng();let c=0;[...pg.sales()].sort((a,b)=>a.ts-b.ts).forEach(s=>{const k=okey(s);if(m.has(k)||m2.has(k))return;const dk=dayKey(s.ts);cnt[dk]=(cnt[dk]||0)+1;m2.set(k,cnt[dk]);if(s.ts>=f&&s.ts<=t)m.set(k,++c)});m2.forEach((v,k)=>{if(!m.has(k))m.set(k,v)});return m}
function saleDetail(key){
  const mem=pg.sales().filter(x=>okey(x)===key).sort((a,b)=>a.ts-b.ts);if(!mem.length)return;
  const lines=new Map();
  mem.forEach(x=>{const k=[x.name,x.color,x.size,x.ret?1:0].join('|');let o=lines.get(k);if(!o){o={...x,n:0,tp:0,tl:0,tr:0};lines.set(k,o)}o.n++;o.tp+=x.price;o.tl+=x.list;o.tr+=(+x.refund||0)});
  const sum=mem.reduce((a,x)=>a+x.price,0),orig=mem.reduce((a,x)=>a+x.list,0),rt=mem.filter(x=>x.ret),rv=rt.reduce((a,x)=>a+(+x.refund||0),0);
  pg.sheet(`<div class="nm" style="font-size:17px">تفاصيل الأوردر ${pg.NUMS().get(key)||buildNums().get(key)||''}</div><div class="sub">${pg.dy(mem[0].ts)}</div>
  <div style="margin-top:6px">${[['طريقة الدفع',pg.payLbl(mem)],mem[0].cname&&['اسم العميل',mem[0].cname],mem[0].cphone&&['رقم العميل',mem[0].cphone]].filter(Boolean).map(r=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;font-size:14px"><span class="mut">${r[0]}</span><b>${pg.esc(r[1])}</b></div>`).join('')}</div>
  ${[...lines.values()].map(x=>{const kv=(a,b)=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0;font-size:14px"><span class="mut">${a}</span><b>${pg.esc(b)}</b></div>`;
    return `<div style="padding:12px 0;border-bottom:1px solid var(--bd)"><div class="nm" style="font-size:17px;margin-bottom:4px">${pg.esc(x.name)}</div>
    ${kv('العدد',x.n+' '+(x.n===1?'قطعة':x.n<=10?'قطع':'قطعة'))}${pg.szRows(x.st,x.size).map(r=>kv(r[0],r[1])).join('')}${x.color?kv('اللون',x.color):''}${x.code?kv('الكود',x.code):''}${lines.size>1?kv('السعر',x.n>1?N(x.tp/x.n)+' ج × '+x.n+' = '+N(x.tp)+' ج':N(x.tp)+' ج')+(x.tl>x.tp?kv('الخصم',N(x.tl-x.tp)+' ج'):''):''}
    ${x.ret?`<div style="color:var(--red);font-size:13px;font-weight:700;margin-top:4px">مرتجع −${N(x.tr)} ج • ${pg.dy(x.ret)}</div>`:''}</div>`}).join('')}
  <div class="sum" style="margin-top:12px;grid-template-columns:1fr"><div class="sc" style="padding:4px 14px"><div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0"><span class="mut">عدد القطع</span><b style="font-size:20px">${mem.length}</b></div><div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-top:1px solid var(--bd)"><span style="font-weight:700">إجمالي الدفع</span><b style="font-size:24px;color:var(--ac)">${N(sum)} ج</b></div>${orig-sum>0?`<div style="display:flex;justify-content:space-between;align-items:center;padding:0 0 9px"><span class="mut" style="font-size:12px">الخصم</span><span class="dis" style="font-size:12px">${N(orig-sum)} ج</span></div>`:''}</div></div>${rt.length?`<div class="sum"><div class="sc">المرتجع (${rt.length} قطعة)<b style="color:var(--red)">${N(rv)} ج</b></div><div class="sc big" style="grid-column:auto">الصافي<b>${N(sum-rv)} ج</b></div></div>`:''}${rt.length?'<button class="btn g" id="rdb" style="width:100%;margin-top:12px">تفاصيل المرتجع</button>':''}`);if(pg.$('#rdb'))pg.$('#rdb').onclick=()=>retDetail(key,true);
}
function retDetail(key,fromOrder){
  const mem=pg.sales().filter(x=>okey(x)===key&&x.ret).sort((a,b)=>a.ret-b.ret);if(!mem.length)return;
  const lines=new Map();mem.forEach(x=>{const k=[x.name,x.color,x.size].join('|');let o=lines.get(k);if(!o){o={...x,n:0,tr:0};lines.set(k,o)}o.n++;o.tr+=(+x.refund||0)});
  const tot=mem.length,rv=mem.reduce((a,x)=>a+(+x.refund||0),0),kv=(a,b)=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0;font-size:14px"><span class="mut">${a}</span><b>${pg.esc(b)}</b></div>`;
  pg.sheet(`<div class="nm" style="font-size:17px">مرتجع أوردر ${pg.NUMS().get(key)||buildNums().get(key)||''}</div>
  ${[...lines.values()].map(x=>`<div style="padding:12px 0;border-bottom:1px solid var(--bd)"><div class="nm" style="font-size:17px;margin-bottom:4px">${pg.esc(x.name)}</div>${kv('العدد',x.n+' '+(x.n===1?'قطعة':x.n<=10?'قطع':'قطعة'))}${pg.szRows(x.st,x.size).map(r=>kv(r[0],r[1])).join('')}${x.color?kv('اللون',x.color):''}${x.code?kv('الكود',x.code):''}${tot>1?kv('سعر القطعة',x.n>1?N(x.tr/x.n)+' ج × '+x.n+' = '+N(x.tr)+' ج':N(x.tr)+' ج'):''}<div style="color:var(--red);font-size:13px;font-weight:700;margin-top:4px">مرتجع −${N(x.tr)} ج • ${pg.dy(x.ret)}</div></div>`).join('')}
  ${tot>1?`<div class="sum" style="margin-top:12px"><div class="sc big" style="grid-column:auto">إجمالي المرتجع (${tot} ${tot<=10?'قطع':'قطعة'})<b style="color:var(--red)">${N(rv)} ج</b></div></div>`:''}`,fromOrder?()=>saleDetail(key):close);
}

  return { saleDetail, retDetail, okey, buildNums };
}
