/* The day: opening it, the running totals, closing it, the days log and the
   shift breakdown, plus the day report text and the copy helper both use.

   The days, the sales, the expenses and the store come from the page; the maths
   comes from src/data/sales-math.ts. Behaviour is unchanged. */

import { N } from '../data/text';
import { payTot } from '../data/money';

export interface DaysDeps {
  $: (sel: string) => any;
  db: () => any;
  days: () => any[];
  sales: () => any[];
  expenses: () => any[];
  salesLoaded: () => boolean;
  range: () => string;
  PROFIT_ON: () => any;
  profitOf: (S: any[]) => any;
  eod: (ts: number) => number;
  fd: (ts: number) => string;
  dy: (ts: number) => string;
  okey: (s: any) => string;
  uid: (prefix: string) => string;
  sheet: (html: string, back?: any, lg?: boolean) => void;
  toast: (m: string, undo?: any) => void;
  ask: (msg: string, ok: string, fn: () => any) => void;
  close: () => void;
  daysSheet: () => void;
}

export function createDays(pg: DaysDeps) {
  const $ = pg.$;
  const sheet = pg.sheet;

const openDay=()=>pg.days().find(x=>!x.close&&Date.now()<=pg.eod(x.open));
async function autoClose(){if(!pg.db()||!pg.salesLoaded()||autoClose.b)return;const ex=pg.days().filter(x=>!x.close&&Date.now()>pg.eod(x.open));if(!ex.length)return;autoClose.b=true;
  try{for(const d of ex){const tc=pg.eod(d.open),s=daySum(d.open,tc);await pg.db().collection('days').doc(d.id).update({close:tc,closeCash:null,auto:true,sum:s.sum,rtn:s.rtn,net:s.net,orders:s.orders,pieces:s.pieces,disc:s.disc,cash:s.cash,wallet:s.wallet})}}catch(e){}autoClose.b=false}
function noDay(){pg.sheet(`<div class="nm" style="font-size:17px">مفيش يوم مفتوح</div><button class="btn" id="nd" style="margin-top:14px;width:100%">بداية اليوم</button>`);pg.$('#nd').onclick=dayStart}
function daySum(from,to){const inR=t=>t>=from&&t<=to,S=pg.sales().filter(s=>inR(s.ts)),K=S.filter(s=>!s.ret),RT=pg.sales().filter(s=>s.ret&&inR(s.ret));
  const sum=S.reduce((a,s)=>a+s.price,0),rtn=RT.reduce((a,s)=>a+(+s.refund||0),0);
  return{orders:new Set(S.map(pg.okey)).size,pieces:K.length,sum,rtn,net:sum-rtn,disc:K.reduce((a,s)=>a+s.list-s.price,0),...(pg.PROFIT_ON()?{profit:pg.profitOf(S).p}:{}),...payTot(S,RT)}}
function dayBar(){const d=openDay();
  return d?`<div class="sc" style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><div class="grow"><b style="font-size:15px">اليوم مفتوح</b><div class="sub">من ${pg.dy(d.open)}${d.openCash?' • رصيد البداية '+N(d.openCash)+' ج':''}</div></div><button class="btn r" id="de" style="font-size:13px;padding:8px 12px">نهاية اليوم</button></div>`
  :`<div class="sc" style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><div class="grow sub">مفيش يوم مفتوح</div><button class="btn" id="ds" style="font-size:13px;padding:8px 12px">بداية اليوم</button></div>`}
function dayStart(){const last=pg.days().find(d=>d.close);
  pg.sheet(`<div class="nm" style="font-size:17px">بداية اليوم</div><label>الفلوس اللي في الدرج دلوقتي</label><input id="oc" type="number" inputmode="decimal" value="${last&&last.closeCash!=null?last.closeCash:''}" placeholder="0">
  <button class="btn" id="os" style="margin-top:14px;width:100%">ابدأ اليوم</button>`);
  pg.$('#os').onclick=async()=>{const od=openDay();if(od)return pg.toast('فيه يوم مفتوح بالفعل');pg.$('#os').disabled=true;try{await autoClose();await pg.db().collection('days').doc(pg.uid('d')).set({open:Date.now(),openCash:+pg.$('#oc').value||0,close:0});pg.toast('اتفتح اليوم');pg.close()}catch(e){pg.toast('فشل، جرب تاني');pg.$('#os').disabled=false}}}
const repLabel=(f,t)=>pg.range()==='all'?'كل الفترات':pg.range()==='today'?'النهارده '+pg.fd(f):(t===Infinity?'من '+pg.fd(f)+' لحد دلوقتي':(t-f<=90000000?pg.fd(f):'من '+pg.fd(f)+' إلى '+pg.fd(t-1)));
function repText(from,to,label,dr){
  const inR=t=>t>=from&&t<=to,S=pg.sales().filter(s=>inR(s.ts)),K=S.filter(s=>!s.ret),RT=pg.sales().filter(s=>s.ret&&inR(s.ret));
  const sum=S.reduce((a,s)=>a+s.price,0),rtn=RT.reduce((a,s)=>a+(+s.refund||0),0),disc=K.reduce((a,s)=>a+s.list-s.price,0),pt=payTot(S,RT),ex=pg.expenses().filter(e=>inR(e.ts)).reduce((a,e)=>a+(+e.amount||0),0),P=pg.profitOf(S);
  const L=['تقرير جرد المحل',label,'','الأوردرات: '+new Set(K.map(pg.okey)).size,'القطع: '+K.length,'إجمالي المبيعات: '+N(sum)+' ج'];
  if(rtn)L.push('المرتجعات: '+N(rtn)+' ج');
  L.push('الصافي بعد المرتجعات: '+N(sum-rtn)+' ج','كاش: '+N(pt.cash)+' ج');
  if(pt.wallet)L.push('محافظ إلكترونية: '+N(pt.wallet)+' ج');
  if(disc>0.004)L.push('الخصم: '+N(disc)+' ج');
  L.push('المصاريف: '+N(ex)+' ج');
  if(pg.PROFIT_ON()&&(P.b>0||P.p)){L.push('','الربح: '+N(P.p)+' ج'+(P.b>0?' ('+Math.round(P.p/P.b*100)+'%)':''),'صافي الربح بعد المصاريف: '+N(P.p-ex)+' ج');if(P.m)L.push('('+P.m+' قطعة من غير سعر شراء مش داخلة في الربح)')}
  if(dr&&dr.act!=null)L.push('','المتوقع في الدرج (كاش): '+N(dr.exp)+' ج','الفعلي في الدرج: '+N(dr.act)+' ج','الفرق: '+N(dr.act-dr.exp)+' ج');
  return L.join('\n')}
async function copyTxt(t,host){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){}
  if(ok){pg.toast('تم النسخ');if(host)host.innerHTML='';return}
  if(!host)return pg.toast('النسخ مش متاح هنا');
  host.innerHTML='<div class="sub" style="margin:8px 0 4px">انسخ النص من هنا:</div><textarea readonly style="width:100%;height:220px;direction:rtl;font-size:14px;line-height:1.7"></textarea>';
  const ta=host.querySelector('textarea');ta.value=t;ta.focus();ta.select()}
function dayEnd(){const d=openDay();if(!d)return;const t=daySum(d.open,Date.now()),exp=(d.openCash||0)+t.cash;
  pg.sheet(`<div class="nm" style="font-size:17px">نهاية اليوم</div><div class="sub">من ${pg.dy(d.open)} لحد دلوقتي</div>
  <div class="sum" style="margin-top:10px"><div class="sc">عدد الأوردرات<b>${t.orders}</b></div><div class="sc">عدد القطع<b>${t.pieces}</b></div><div class="sc">إجمالي المبيعات<b>${N(t.sum)} ج</b></div><div class="sc">المرتجعات<b style="color:var(--red)">${N(t.rtn)} ج</b></div><div class="sc big">الصافي<b>${N(t.net)} ج</b></div>${pg.PROFIT_ON()?`<div class="sc">ربح البضاعة (بيع − شراء)<b>${N(t.profit||0)} ج</b></div>`:''}<div class="sc">كاش<b>${N(t.cash)} ج</b></div><div class="sc">محافظ إلكترونية<b>${N(t.wallet)} ج</b></div><div class="sc">الخصم<b class="dis" style="font-size:20px">${N(t.disc)} ج</b></div><div class="sc">رصيد البداية<b>${N(d.openCash||0)} ج</b></div></div>
  <div class="sub" style="margin-top:8px">المتوقع في الدرج (كاش فقط): <b>${N(exp)} ج</b></div>
  <label>الموجود فعليا في الدرج</label><input id="cc" type="number" inputmode="decimal"><div id="cd" style="margin-top:6px;font-weight:700"></div>
  <button class="btn g" id="cr" style="margin-top:14px;width:100%">نسخ تقرير اليوم</button><div id="crt"></div>
  <button class="btn r" id="ce" style="margin-top:10px;width:100%">إقفال اليوم</button>`);
  pg.$('#cc').oninput=()=>{const v=pg.$('#cc').value;pg.$('#cd').textContent=v===''?'':'الفرق: '+N(+v-exp)+' ج'};
  pg.$('#cr').onclick=()=>{const v=pg.$('#cc').value;copyTxt(repText(d.open,Date.now(),'اليوم: '+dRange(d),v===''?null:{exp,act:+v}),pg.$('#crt'))};
  pg.$('#ce').onclick=()=>{const v=pg.$('#cc').value;pg.ask('تقفل اليوم؟ هيتحفظ ملخصه في سجل الأيام.','أيوه، اقفله',async()=>{const tc=Date.now(),s=daySum(d.open,tc);
    await pg.db().collection('days').doc(d.id).update({close:tc,closeCash:v===''?null:+v,sum:s.sum,rtn:s.rtn,net:s.net,orders:s.orders,pieces:s.pieces,disc:s.disc,cash:s.cash,wallet:s.wallet});pg.toast('اتقفل اليوم')})}}
function dRange(d){const f=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),g=t=>{const x=new Date(t);return x.getDate()+'/'+(x.getMonth()+1)},o=new Date(d.open);let r=g(d.open)+' • '+f(d.open)+' ← ';if(!d.close)return r+'مفتوح';return r+(g(d.close)===g(d.open)?'':g(d.close)+' • ')+f(d.close)}
function dayBody(d){return `${d.close?`<div class="sub">${d.orders} أوردر • ${d.pieces} قطعة • مبيعات ${N(d.sum)} • مرتجع ${N(d.rtn)}</div><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><div class="pr">الصافي ${N(d.net)} ج</div>${pg.PROFIT_ON()&&d.profit!=null?`<div class="sub">ربح البضاعة ${N(d.profit)} ج</div>`:''}${d.auto?'<span class="mut" style="font-size:12px">قفل تلقائي</span>':''}</div>${d.wallet?`<div class="sub">كاش ${N(d.cash)} ج • محافظ ${N(d.wallet)} ج</div>`:''}${d.closeCash!=null?`<div class="sub">الفعلي في الدرج ${N(d.closeCash)} • الفرق ${N(d.closeCash-((d.openCash||0)+d.net))} ج</div>`:''}`:'<div class="sub">اليوم لسه مفتوح</div>'}`}
let DG=[];
const ordW=i=>'الوردية '+(['الأولى','التانية','التالتة','الرابعة','الخامسة','السادسة'][i]||(i+1));
function dayLog(){
  if(!pg.days().length)return '<div class="empty">مفيش أيام مسجلة لسه</div>';
  const g=new Map();pg.days().forEach(d=>{const k=pg.fd(d.open);if(!g.has(k))g.set(k,[]);g.get(k).push(d)});
  DG=[...g.values()].map(a=>a.sort((x,y)=>x.open-y.open)).sort((a,b)=>b[b.length-1].open-a[a.length-1].open);
  return DG.map((a,i)=>{
    if(a.length===1)return `<div class="sale" style="display:block"><div class="nm" style="font-size:15px">${dRange(a[0])}</div>${dayBody(a[0])}</div>`;
    const c=a.filter(d=>d.close),T=k=>c.reduce((s,d)=>s+(+d[k]||0),0),o=a.some(d=>!d.close),dt=new Date(a[0].open);
    return `<div class="sale" data-dg="${i}" style="display:block;cursor:pointer"><div class="nm" style="font-size:15px;display:flex;justify-content:space-between;gap:8px"><span>${dt.getDate()}/${dt.getMonth()+1}</span><span style="color:var(--ac)">${a.length} وردية</span></div><div class="sub">${T('orders')} أوردر • ${T('pieces')} قطعة • مبيعات ${N(T('sum'))} • مرتجع ${N(T('rtn'))}</div><div class="pr">الصافي ${N(T('net'))} ج</div>${o?'<div class="sub">فيه وردية مفتوحة</div>':''}</div>`}).join('')}
function dayShifts(i){const a=DG[i];if(!a)return;const dt=new Date(a[0].open);
  pg.sheet(`<div class="nm" style="font-size:17px">يوم ${dt.getDate()}/${dt.getMonth()+1} • ${a.length} وردية</div>${a.map((d,k)=>`<div style="padding:12px 0;border-bottom:1px solid var(--bd)"><div class="nm" style="font-size:15px;color:var(--ac)">${ordW(k)}</div><div class="nm" style="font-size:15px;margin-top:2px">${dRange(d)}</div>${dayBody(d)}</div>`).join('')}`,pg.daysSheet)}
  return { openDay, autoClose, noDay, daySum, dayBar, dayStart, dayEnd, dRange, dayBody, dayLog, dayShifts, repText, repLabel, copyTxt, ordW };
}
