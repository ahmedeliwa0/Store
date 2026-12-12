/* The reports screen: the month, the range, the totals, the bars and the csv
   the owner downloads.

   The chosen range belongs to the screen and lives here. The sales, the
   expenses, the pieces, the profit switch and the helpers come in below.
   Behaviour is unchanged. */

export interface ReportsDeps {
  $: (sel: string) => any;
  sales: () => any[];
  expenses: () => any[];
  days: () => any[];
  items: () => any[];
  PROFIT_ON: () => any;
  okey: (s: any) => string;
  costOf: (s: any) => any;
  copyTxt: (t: string) => void;
  downloadCSV: (name: string, rows: any[]) => void;
  toolsSheet: () => void;
  sheet: (html: string, back?: any, lg?: boolean) => void;
  esc: (s: any) => string;
  szS: (t: any, s: any) => string;
}

export function createReports(pg: ReportsDeps) {
  const sheet = pg.sheet;
  const $ = pg.$;

/* ---------- 11) التقارير ---------- */
const MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
let repR='month',repM=null;
function repRange(){
  const now=new Date(),d0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  if(repR==='today')return{from:d0.getTime(),to:Infinity,label:'النهارده '+d0.getDate()+'/'+(d0.getMonth()+1)};
  if(repR==='week'){const a=new Date(d0);a.setDate(a.getDate()-6);return{from:a.getTime(),to:Infinity,label:'آخر 7 أيام'}}
  if(repR==='month'){
    if(repM){const[y,m]=repM.split('-').map(Number);return{from:new Date(y,m-1,1).getTime(),to:new Date(y,m,1).getTime(),label:MON[m-1]+' '+y}}
    return{from:new Date(now.getFullYear(),now.getMonth(),1).getTime(),to:Infinity,label:MON[now.getMonth()]+' '+now.getFullYear()}}
  if(repR==='year')return{from:new Date(now.getFullYear(),0,1).getTime(),to:Infinity,label:'سنة '+now.getFullYear()};
  return{from:0,to:Infinity,label:'كل الفترات'}}

function repCalc(from,to){
  const inR=t=>t>=from&&t<to;
  const S=pg.sales().filter(s=>inR(s.ts)),RT=pg.sales().filter(s=>s.ret&&inR(s.ret)),K=S.filter(s=>!s.ret);
  const gross=S.reduce((a,s)=>a+(+s.price||0),0),refund=RT.reduce((a,s)=>a+(+s.refund||0),0),net=gross-refund;
  const disc=K.reduce((a,s)=>a+((+s.list||0)-(+s.price||0)),0);
  const exL=pg.expenses().filter(e=>inR(e.ts)),ex=exL.reduce((a,e)=>a+(+e.amount||0),0);
  const itemsM=new Map();let cogs=0,noCostU=0;
  S.forEach(s=>{const k=s.itemId||('n:'+(s.name||''));
    let o=itemsM.get(k);if(!o){o={id:k,name:s.name||'',code:s.code||'',units:0,unitsNet:0,rev:0,cost:0,noCost:0};itemsM.set(k,o)}
    o.units++;o.rev+=(+s.price||0)-(+s.refund||0);
    if(!s.ret){o.unitsNet++;const c=pg.costOf(s);if(c==null){o.noCost++;noCostU++}else{o.cost+=c;cogs+=c}}});
  const bySize=new Map(),byColor=new Map();
  S.forEach(s=>{if(s.ret)return;
    const sk=s.size?pg.szS(s.st||'size',s.size):'—';const a=bySize.get(sk)||{n:0,rev:0};a.n++;a.rev+=+s.price||0;bySize.set(sk,a);
    const ck=s.color||'—';const b=byColor.get(ck)||{n:0,rev:0};b.n++;b.rev+=+s.price||0;byColor.set(ck,b)});
  return{S,K,RT,gross,refund,net,disc,ex,exL,orders:new Set(S.map(pg.okey)).size,pieces:K.length,
    itemsM,profit:net-cogs,cogs,noCostU,bySize,byColor}}

function repBuckets(from,to){
  const now=Date.now(),endMs=to===Infinity?now:to-1;
  let startMs=from;
  if(!startMs){let m=Infinity;[...pg.sales().map(s=>s.ts),...pg.expenses().map(e=>e.ts)].forEach(t=>{if(t<m)m=t});
    startMs=m===Infinity?now:m}
  const daily=(endMs-startMs)<=92*864e5,out=[];
  if(daily){
    const d=new Date(startMs);d.setHours(0,0,0,0);
    while(d.getTime()<=endMs){
      const b=new Date(d);b.setDate(b.getDate()+1);
      out.push({from:d.getTime(),to:b.getTime(),label:d.getDate()+'/'+(d.getMonth()+1)});
      d.setDate(d.getDate()+1)}
  }else{
    const d=new Date(startMs);d.setDate(1);d.setHours(0,0,0,0);
    while(d.getTime()<=endMs){
      const b=new Date(d.getFullYear(),d.getMonth()+1,1);
      out.push({from:d.getTime(),to:b.getTime(),label:MON[d.getMonth()]+' '+String(d.getFullYear()).slice(2)});
      d.setMonth(d.getMonth()+1)}}
  return out.slice(-26)}

function repBar(rows){ /* رسم أعمدة بسيط: مبيعات + مصاريف */
  const mx=Math.max(1,...rows.map(r=>Math.max(r.sales,r.ex)));
  return `<div style="display:flex;align-items:flex-end;gap:4px;height:96px;margin:10px 0 4px;padding:0 2px">${rows.map(r=>{
    const hs=Math.max(1,Math.round(r.sales/mx*84)),he=Math.max(1,Math.round(r.ex/mx*84));
    return `<div style="flex:1;min-width:0;display:flex;align-items:flex-end;gap:1px;height:100%" title="${pg.esc(r.label)} — بيع ${N(r.sales)} / مصاريف ${N(r.ex)}">
      <div style="flex:1;height:${hs}px;background:var(--ac);border-radius:2px 2px 0 0"></div>
      <div style="flex:1;height:${he}px;background:var(--amb);border-radius:2px 2px 0 0;opacity:.85"></div></div>`}).join('')}</div>
  <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--mut)"><span>${pg.esc(rows[0]?rows[0].label:'')}</span><span>${pg.esc(rows[rows.length-1]?rows[rows.length-1].label:'')}</span></div>
  <div class="sub" style="font-size:11px;margin-top:2px"><span style="color:var(--ac)">■</span> مبيعات &nbsp; <span style="color:var(--amb)">■</span> مصاريف</div>`}

function openReports(){
  const R=repRange(),d=repCalc(R.from,R.to),bk=repBuckets(R.from,R.to);
  const rows=bk.map(b=>{const s=repCalc(b.from,b.to);return{label:b.label,sales:s.net,ex:s.ex,orders:s.orders,pieces:s.pieces,profit:s.profit,gross:s.gross,refund:s.refund}});
  const mv=[...d.itemsM.values()].sort((a,b)=>b.unitsNet-a.unitsNet);
  const best=mv.slice(0,8),slowAll=pg.items().map(it=>{const o=d.itemsM.get(it.id)||{unitsNet:0,rev:0,cost:0,noCost:0};
    const last=pg.sales().filter(s=>s.itemId===it.id&&!s.ret).reduce((a,s)=>Math.max(a,s.ts),0);
    return{name:it.name,id:it.id,units:o.unitsNet,last}}).sort((a,b)=>a.units-b.units||a.last-b.last).slice(0,8);
  const prof=[...d.itemsM.values()].map(o=>({...o,profit:o.rev-o.cost})).sort((a,b)=>b.profit-a.profit);
  const sizes=[...d.bySize].sort((a,b)=>b[1].n-a[1].n).slice(0,8),colors=[...d.byColor].sort((a,b)=>b[1].n-a[1].n).slice(0,8);
  const margin=d.net>0?Math.round(d.profit/d.net*1000)/10:0;
  const prevM=()=>{const b=repM?new Date(repM+'-01'):new Date();const x=new Date(b.getFullYear(),b.getMonth()-1,1);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')};
  const nextM=()=>{const b=repM?new Date(repM+'-01'):new Date();const x=new Date(b.getFullYear(),b.getMonth()+1,1);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')};
  const kv=(a,b)=>`<div style="display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-top:1px solid var(--bd);font-size:13px"><span class="mut">${a}</span><b style="white-space:nowrap">${b}</b></div>`;
  pg.sheet(`<div class="nm" style="font-size:18px">التقارير</div>
  ${pg.PROFIT_ON()?`<div style="background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:10px;margin-top:8px;font-size:12.5px;line-height:1.9">
    <div><b>ربح القطعة</b> = سعر البيع − سعر الشراء</div>
    <div><b>ربح البضاعة</b> = مجموع أرباح القطع اللي اتباعت</div>
    <div><b>صافي الشهر</b> = مجموع الأرباح − المصاريف</div>
  </div>`:''}
  <div class="chips" style="padding:8px 0 4px">${[['today','النهارده'],['week','آخر 7 أيام'],['month','بالشهر'],['year','السنة'],['all','الكل']].map(([k,l])=>`<button class="chip ${repR===k?'on':''}" data-rr="${k}">${l}</button>`).join('')}</div>
  ${repR==='month'?`<div style="display:flex;align-items:center;gap:8px;margin:0 0 8px"><button class="chip" id="rmp">›</button><b class="grow" style="text-align:center">${pg.esc(R.label)}</b><button class="chip" id="rmn">‹</button><button class="chip" id="rmall">الشهر الحالي</button></div>`:`<div class="sub" style="margin-bottom:8px">${pg.esc(R.label)}</div>`}
  <div class="sum">
    <div class="sc bl">صافي المبيعات<b>${N(d.net)} ج</b><span class="dis" style="display:block;font-size:12px">خصم ${N(d.disc)} • مرتجع ${N(d.refund)}</span></div>
    <div class="sc or">المصاريف<b>${N(d.ex)} ج</b></div>
    ${pg.PROFIT_ON()?`<div class="sc ${d.profit-d.ex>=0?'gr':'ro'} big">صافي الربح بعد المصاريف<b>${N(d.profit-d.ex)} ج</b>
      <div class="cw"><div class="r"><span>ربح البضاعة</span><b>${N(d.profit)} ج</b></div><div class="r"><span>النسبة</span><b>${margin}%</b></div></div></div>`:`<div class="sc big">الصافي بعد المصاريف<b>${N(d.net-d.ex)} ج</b></div>`}
    <div class="sc">عدد الأوردرات<b>${d.orders}</b></div>
    <div class="sc">عدد القطع<b>${d.pieces}</b></div>
  </div>
  ${pg.PROFIT_ON()&&d.noCostU?`<div class="dis" style="margin:-4px 2px 10px;font-size:12px">${d.noCostU} قطعة من غير سعر شراء مش داخلة في ربح البضاعة</div>`:''}
  <label>مبيعات ومصاريف ${rows.length>1&&rows.length<=26?'('+rows[0].label+' → '+rows[rows.length-1].label+')':''}</label>
  ${repBar(rows)}
  <div style="overflow:auto;margin-top:8px"><table style="width:100%;border-collapse:collapse;font-size:12.5px">
    <tr style="color:var(--mut)"><th style="text-align:start;padding:4px">الفترة</th><th style="padding:4px">قطع</th><th style="padding:4px">مبيعات</th>${pg.PROFIT_ON()?'<th style="padding:4px">ربح البضاعة</th>':''}<th style="padding:4px">مصاريف</th>${pg.PROFIT_ON()?'<th style="padding:4px">الصافي</th>':''}</tr>
    ${rows.map(r=>`<tr style="border-top:1px solid var(--bd)"><td style="padding:4px;white-space:nowrap">${pg.esc(r.label)}</td><td style="padding:4px;text-align:center">${r.pieces}</td><td style="padding:4px;text-align:center">${N(r.sales)}</td>${pg.PROFIT_ON()?`<td style="padding:4px;text-align:center;color:var(--ok)">${N(r.profit)}</td>`:''}<td style="padding:4px;text-align:center;color:var(--amb)">${N(r.ex)}</td>${pg.PROFIT_ON()?`<td style="padding:4px;text-align:center;color:${r.profit-r.ex>=0?'var(--ok)':'var(--red)'}">${N(r.profit-r.ex)}</td>`:''}</tr>`).join('')}
  </table></div>
  <label>أكتر حاجة بتتباع (بالعدد)</label>
  ${best.length?best.map(o=>kv(pg.esc(o.name)+(o.code?' • '+pg.esc(o.code):''),o.unitsNet+' قطعة • '+(pg.PROFIT_ON()?'ربح '+N(o.rev-o.cost):'إيراد '+N(o.rev))+' ج')).join(''):'<div class="empty">مفيش مبيعات في الفترة</div>'}
  <label>أبطأ حاجة بتتحرك</label>
  ${slowAll.map(o=>kv(pg.esc(o.name),o.units+' قطعة'+(o.last?' • آخر بيع '+csvDay(o.last):' • مبيعتش خالص'))).join('')}
  <label>المقاسات الأكتر مبيعًا</label>
  ${sizes.length?sizes.map(([k,v])=>kv(pg.esc(k),v.n+' قطعة • '+N(v.rev)+' ج')).join(''):'<div class="empty">—</div>'}
  <label>الألوان الأكتر مبيعًا</label>
  ${colors.length?colors.map(([k,v])=>kv(pg.esc(k),v.n+' قطعة • '+N(v.rev)+' ج')).join(''):'<div class="empty">—</div>'}
  ${pg.PROFIT_ON()?`<label>الربح لكل قطعة (ربح القطعة = بيع − شراء)</label>
  ${prof.length?prof.slice(0,15).map(o=>{const u=o.unitsNet?Math.round((o.rev-o.cost)/o.unitsNet*100)/100:0;
    return kv(pg.esc(o.name),'ربح القطعة '+N(u)+' ج • الإجمالي '+N(o.rev-o.cost)+' ج'+(o.noCost?' ⚠':'')+' • '+o.unitsNet+' قطعة')}).join(''):'<div class="empty">—</div>'}
  ${prof.length>15?`<div class="sub" style="font-size:12px;margin-top:4px">… و${prof.length-15} قطعة تانية في ملف CSV</div>`:''}`:''}
  <div style="display:flex;gap:8px;margin-top:16px"><button class="btn grow" id="rexp">تصدير التقرير CSV</button><button class="btn g" id="rcpy">نسخ الملخص</button></div>`,pg.toolsSheet,1);
  document.querySelectorAll('[data-rr]').forEach(b=>b.onclick=()=>{repR=b.dataset.rr;repM=null;openReports()});
  if($('#rmp'))$('#rmp').onclick=()=>{repM=prevM();openReports()};
  if($('#rmn'))$('#rmn').onclick=()=>{repM=nextM();openReports()};
  if($('#rmall'))$('#rmall').onclick=()=>{repM=null;openReports()};
  $('#rcpy').onclick=()=>pg.copyTxt(['تقرير '+R.label,'صافي المبيعات: '+N(d.net)+' ج','المرتجع: '+N(d.refund)+' ج','المصاريف: '+N(d.ex)+' ج',...(pg.PROFIT_ON()?['ربح البضاعة: '+N(d.profit)+' ج','الصافي بعد المصاريف: '+N(d.profit-d.ex)+' ج']:['الصافي بعد المصاريف: '+N(d.net-d.ex)+' ج']),'أوردرات: '+d.orders+' • قطع: '+d.pieces,'أكتر مقاس: '+(sizes[0]?sizes[0][0]+' ('+sizes[0][1].n+')':'—'),'أكتر لون: '+(colors[0]?colors[0][0]+' ('+colors[0][1].n+')':'—')].join('\n'));
  $('#rexp').onclick=()=>{
    const out=[['تقرير '+R.label],[],
      ['صافي المبيعات',d.net],['المرتجع',d.refund],['الخصم',d.disc],['المصاريف',d.ex]];
    if(pg.PROFIT_ON())out.push(['ربح البضاعة',d.profit],['الصافي بعد المصاريف',d.profit-d.ex]);
    else out.push(['الصافي بعد المصاريف',d.net-d.ex]);
    out.push(['أوردرات',d.orders],['قطع',d.pieces],[]);
    out.push(pg.PROFIT_ON()?['الفترة','أوردرات','قطع','مبيعات','مصاريف','ربح']:['الفترة','أوردرات','قطع','مبيعات','مصاريف']);
    rows.forEach(r=>out.push(pg.PROFIT_ON()?[r.label,r.orders,r.pieces,r.sales,r.ex,r.profit-r.ex]:[r.label,r.orders,r.pieces,r.sales,r.ex]));
    if(pg.PROFIT_ON())out.push([],['القطعة','قطع','إيراد','تكلفة','ربح'],...prof.map(o=>[o.name,o.unitsNet,o.rev,o.cost,o.rev-o.cost]));
    out.push([],['المقاس','قطع','إيراد'],...sizes.map(([k,v])=>[k,v.n,v.rev]),
      [],['اللون','قطع','إيراد'],...colors.map(([k,v])=>[k,v.n,v.rev]),
      [],['أبطأ القطع','قطع','آخر بيع'],...slowAll.map(o=>[o.name,o.units,o.last?csvDay(o.last):'—']));
    pg.downloadCSV('jard-report-'+csvDay(Date.now())+'.csv',out)};
}


  return { openReports, repCalc, repBuckets, repBar, repRange };
}
