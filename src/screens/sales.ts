/* The sales screen: the counters, the tabs, the period chips and the list of
   orders under them.

   Everything the screen shows comes from the page, and the nine things it
   writes (the chosen range, day and week, the tab, the view, the payment
   filter, the edit flag, the search text and the order numbers) are read and
   written through one state object the page binds to its own variables.
   Behaviour is unchanged. */

import { N } from '../data/text';

export interface SalesDeps {
  state: {
    range: any;
    wday: any;
    ywk: any;
    stab: any;
    sview: any;
    payF: any;
    editSales: any;
    sq2: any;
    NUMS: any;
  };
  $: (...args: any[]) => any;
  rng: (...args: any[]) => any;
  profitOf: (...args: any[]) => any;
  payTot: (...args: any[]) => any;
  exSum: (...args: any[]) => any;
  esc: (...args: any[]) => any;
  toast: (...args: any[]) => any;
  viewState: (...args: any[]) => any;
  viewPush: (...args: any[]) => any;
  copyTxt: (...args: any[]) => any;
  repText: (...args: any[]) => any;
  repLabel: (...args: any[]) => any;
  animAll: (...args: any[]) => any;
  expSheet: (...args: any[]) => any;
  dayChips: (...args: any[]) => any;
  okey: (...args: any[]) => any;
  dayLog: (...args: any[]) => any;
  dayShifts: (...args: any[]) => any;
  ask: (...args: any[]) => any;
  norm: (...args: any[]) => any;
  buildNums: (...args: any[]) => any;
  cancelOrder: (...args: any[]) => any;
  retOrder: (...args: any[]) => any;
  exOrder: (...args: any[]) => any;
  retEdit: (...args: any[]) => any;
  retDetail: (...args: any[]) => any;
  saleDetail: (...args: any[]) => any;
  openReports: (...args: any[]) => any;
  dayEnd: (...args: any[]) => any;
  dayStart: (...args: any[]) => any;
  ROLE: () => any;
  sales: () => any;
  expenses: () => any;
  days: () => any;
  PROFIT_ON: () => any;
  db: () => any;
}

export function createSales(pg: SalesDeps) {
  const st = pg.state;
  const $ = pg.$;
function renderSales(){
  const d0=new Date();d0.setHours(0,0,0,0);
  const [from,to]=pg.rng(),inR=ts=>ts>=from&&ts<to;
  const l=pg.sales().filter(s=>inR(s.ts)||(s.ret&&inR(s.ret))),S=l.filter(s=>inR(s.ts)),K=S.filter(s=>!s.ret),RT=pg.sales().filter(s=>s.ret&&inR(s.ret));
  const sum=S.reduce((a,s)=>a+s.price,0),rtn=pg.sales().filter(s=>s.ret&&inR(s.ret)).reduce((a,s)=>a+(+s.refund||0),0),disc=K.reduce((a,s)=>a+s.list-s.price,0);
  if(pg.ROLE()==='staff'&&st.sview!=='o')st.sview='o';const PF=pg.profitOf(S);if(st.sview==='n'&&(st.stab==='s'||st.stab==='r'||st.stab==='d'))st.stab='e';if(st.sview==='o'&&(st.stab==='e'||st.stab==='d'))st.stab='s';const SV=st.sview,STB={s:`<button class="chip ${st.stab==='s'?'on':''}" data-st="s">المبيعات (${new Set(K.map(pg.okey)).size})</button>`,r:`<button class="chip ${st.stab==='r'?'on':''}" data-st="r">المرتجعات (${new Set(RT.map(pg.okey)).size})</button>`,e:`<button class="chip ${st.stab==='e'?'on':''}" data-st="e">المصاريف (${pg.expenses().filter(e=>inR(e.ts)).length})</button>`,d:`<button class="chip ${st.stab==='d'?'on':''}" data-st="d">سجل الأيام (${pg.days().filter(d=>d.close).length})</button>`};const R=[['today','النهارده'],['week','الأسبوع ده'],['month','الشهر ده'],['year','السنة دي'],['all','الكل']];
  const sc0=pg.$('#dayc')?pg.$('#dayc').scrollLeft:null;pg.$('#view').innerHTML=`<div class="chips" style="padding-top:0">${R.map(r=>`<button class="chip ${st.range===r[0]?'on':''}" data-r="${r[0]}">${r[1]}</button>`).join('')}</div>
  <div id="wk" data-wr="${st.range}">${st.range==='week'||st.range==='month'||st.range==='year'?pg.dayChips():''}</div><div style="display:flex;gap:8px;margin:0 0 10px">${[['n','الحسابات'],['o','الأوردات ('+new Set(K.map(pg.okey)).size+')'],['p','الربح']].filter(v=>pg.ROLE()!=='staff'||v[0]==='o').map(v=>`<button class="chip ${SV===v[0]?'on':''}" data-sv="${v[0]}" style="flex:1 1 0;justify-content:center;text-align:center;font-size:16px;padding:11px 8px">${v[1]}</button>`).join('')}</div>
  ${SV==='p'?profTab(S,inR,PF)+'<div id="slist">'+(pg.PROFIT_ON()?'':'<div class="empty">الربح لسه متفعلش</div>')+'</div>':SV==='n'?`<div class="sum">
  <div class="sc hero"><span class="lb">إجمالي المبيعات</span><b id="v1">${N(sum)} ج</b><span class="note">خصم <span id="v5">${N(disc)}</span> ج</span></div>
  <div class="sc"><span class="lb">الصافي بعد المصاريف</span><b id="v7" class="lg">${N(sum-rtn-pg.exSum(inR))} ج</b></div>
  <div class="sc"><span class="lb">إجمالي المرتجعات</span><b id="v2" class="neg">${N(rtn)} ج</b></div>
  <div class="sc"><span class="lb">عدد القطع</span><b id="v4">${K.length}</b></div>
  <div class="sc"><span class="lb">المصاريف</span><b id="v6" class="exp">${N(pg.exSum(inR))} ج</b></div>
  <div class="sc wide"><span class="lb">الفلوس بعد المرتجعات</span><b id="v3">${N(sum-rtn)} ج</b><div class="cw"><div class="r"><span>كاش</span><b id="v8">${N(pg.payTot(S,RT).cash)} ج</b></div><div class="r"><span>محافظ</span><b id="v9">${N(pg.payTot(S,RT).wallet)} ج</b></div></div></div>
</div>
  <div style="display:flex;gap:8px;justify-content:flex-end;margin:0 0 8px">${pg.ROLE()==='admin'?'<button class="btn g" id="rpx" style="font-size:13px;padding:7px 14px">📊 التقارير</button>':''}<button class="btn g" id="rpc" style="font-size:13px;padding:7px 14px">نسخ التقرير</button></div><div id="rpt"></div>
  <div class="chips st">${['e'].map(k=>STB[k]).join('')}</div>
  <div style="display:flex;justify-content:flex-end;margin:2px 0 8px"><button class="btn g" id="es" style="font-size:13px;padding:7px 14px">${st.editSales?'تم':'تعديل المبيعات'}</button></div>`:`<input id="sq2" placeholder="ابحث بالاسم أو الكود أو السعر…" value="${pg.esc(st.sq2)}">
  <div class="chips" style="padding:6px 0">${[['all','كل الدفع'],['cash','كاش'],['wallet','محفظة'],['split','مقسّم']].map(([k,l])=>`<button class="chip ${st.payF===k?'on':''}" data-pf="${k}">${l}</button>`).join('')}</div>
  <div class="chips st">${['s','r'].map(k=>STB[k]).join('')}</div>
  <div style="display:flex;justify-content:flex-end;margin:2px 0 8px"><button class="btn g" id="es" style="font-size:13px;padding:7px 14px">${st.editSales?'تم':'تعديل المبيعات'}</button></div>`}
  <div id="slist"></div>
  <div style="height:70px"></div>`;
  document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{st.range=b.dataset.r;st.wday=-1;st.ywk=-1;upd()});
  document.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const pv=pg.viewState();st.stab=b.dataset.st;upd();const nv=pg.viewState();if(nv.st.stab!==pv.st.stab||nv.tab!==pv.tab||nv.st.sview!==pv.st.sview)pg.viewPush(pv)});
  bindWk();
  if(pg.$('#sq2'))pg.$('#sq2').oninput=e=>{st.sq2=e.target.value;salesList()};
  document.querySelectorAll('[data-pf]').forEach(b=>b.onclick=()=>{st.payF=b.dataset.pf;upd()});
  if(pg.$('#rpc'))pg.$('#rpc').onclick=()=>{const[f,t]=pg.rng();pg.copyTxt(pg.repText(f,t,pg.repLabel(f,t)),pg.$('#rpt'))};
  if(pg.$('#rpx'))pg.$('#rpx').onclick=pg.openReports;
  document.querySelectorAll('[data-sv]').forEach(b=>b.onclick=()=>{if(st.sview===b.dataset.sv)return;const pv=pg.viewState();st.sview=b.dataset.sv;st.editSales=false;renderSales();const nv=pg.viewState();if(nv.st.sview!==pv.st.sview||nv.st.stab!==pv.st.stab)pg.viewPush(pv)});
  if(pg.$('#de'))pg.$('#de').onclick=pg.dayEnd;if(pg.$('#ds'))pg.$('#ds').onclick=pg.dayStart;
  {const dc=pg.$('#dayc');if(dc){if(sc0!=null)dc.scrollLeft=sc0;else{const a=dc.querySelector('.on');if(a)dc.scrollLeft+=(a.getBoundingClientRect().left+a.offsetWidth/2)-(dc.getBoundingClientRect().left+dc.clientWidth/2)}}}
  if(st.stab==='e'&&pg.$('#es'))pg.$('#es').style.display='none';
  if(pg.$('#es'))pg.$('#es').onclick=()=>{st.editSales=!st.editSales;renderSales()};
  if(SV==='p'){if(pg.PROFIT_ON())fixList()}else salesList();pg.animAll();
}
const FIXC=['إيجار','كهرباء ومياه','مرتبات','إنترنت وتليفون'];
function profTab(S,inR,PF){
  const ex=pg.expenses().filter(e=>inR(e.ts)),tot=ex.reduce((a,e)=>a+(+e.amount||0),0),fx=ex.filter(e=>FIXC.includes(e.cat)).reduce((a,e)=>a+(+e.amount||0),0);
  return `<div class="sum"><div class="sc ne big"><span class="tt">الربح الإجمالي (بيع − شراء)</span><b id="v10">${pg.PROFIT_ON()?N(PF.p)+' ج':'—'}</b><div class="cw"><div class="r"><span>النسبة</span><b id="v11">${pg.PROFIT_ON()&&PF.b>0?Math.round(PF.p/PF.b*100)+'%':'—'}</b></div></div></div><div class="sc">مصاريف عادية<b id="v13">${pg.PROFIT_ON()?N(tot-fx)+' ج':'—'}</b></div><div class="sc">مصاريف ثابتة<b id="v14">${pg.PROFIT_ON()?N(fx)+' ج':'—'}</b></div><div class="sc vi big">صافي الربح بعد كل التكاليف<b id="v12">${pg.PROFIT_ON()?N(PF.p-tot)+' ج':'—'}</b></div></div><div id="pnote" class="dis" style="margin:-2px 2px 8px;font-size:12px">${pg.PROFIT_ON()&&PF.m?PF.m+' قطعة من غير سعر شراء مش داخلة في الربح':''}</div>`}
function fixList(){
  const [from,to]=pg.rng(),inR=ts=>ts>=from&&ts<to,l=pg.expenses().filter(e=>inR(e.ts)&&FIXC.includes(e.cat));
  pg.$('#slist').innerHTML='<div class="sub" style="margin:0 2px 8px">الإيجار والمرتبات والفواتير بتتسجل مرة في الشهر، اختار نوعها من القايمة وبتتخصم من الربح.</div><button class="btn" id="ae" style="width:100%;margin-bottom:10px">+ إضافة مصروف ثابت</button>'+(l.length?l.map(e=>`<div class="sale" data-ex="${pg.esc(e.id)}" style="cursor:pointer"><div class="grow"><div class="nm">${pg.esc(e.title||e.cat)}${e.title?` <span class="mut" style="font-weight:400;font-size:12px">• ${pg.esc(e.cat)}</span>`:''}</div><div class="sub">${dy(e.ts)}${e.note?' • '+pg.esc(e.note):''}</div></div><b class="xp">−${N(e.amount)} ج</b></div>`).join(''):'<div class="empty">مفيش مصاريف ثابتة في الفترة دي</div>');
  pg.$('#ae').onclick=()=>pg.expSheet();
  document.querySelectorAll('[data-ex]').forEach(r=>r.onclick=()=>pg.expSheet(pg.expenses().find(e=>e.id===r.dataset.ex)));
}
function bindWk(){document.querySelectorAll('[data-wd]').forEach(b=>b.onclick=()=>{if(st.range==='year'&&st.wday!==+b.dataset.wd)st.ywk=-1;st.wday=+b.dataset.wd;upd()});document.querySelectorAll('[data-yw]').forEach(b=>b.onclick=()=>{st.ywk=+b.dataset.yw;upd()})}
function upd(){
  if(st.sview==='p'||!pg.$('#slist')){renderSales();return}
  const hasN=!!pg.$('#v1');
  const [from,to]=pg.rng(),inR=ts=>ts>=from&&ts<to;
  const S=pg.sales().filter(s=>inR(s.ts)),K=S.filter(s=>!s.ret),RT=pg.sales().filter(s=>s.ret&&inR(s.ret));
  const sum=S.reduce((a,s)=>a+s.price,0),rtn=RT.reduce((a,s)=>a+(+s.refund||0),0),disc=K.reduce((a,s)=>a+s.list-s.price,0);
  document.querySelectorAll('[data-r]').forEach(b=>b.classList.toggle('on',st.range===b.dataset.r));
  document.querySelectorAll('[data-st]').forEach(b=>b.classList.toggle('on',st.stab===b.dataset.st));
  const wk=pg.$('#wk');
  if(wk){
    if(st.range==='week'||st.range==='month'||st.range==='year'){
      if(!pg.$('#dayc')||wk.dataset.wr!==st.range||st.range==='year'){wk.innerHTML=pg.dayChips();wk.dataset.wr=st.range;bindWk();const dc=pg.$('#dayc'),a=dc&&dc.querySelector('.on');if(a)dc.scrollLeft+=(a.getBoundingClientRect().left+a.offsetWidth/2)-(dc.getBoundingClientRect().left+dc.clientWidth/2)}
      else document.querySelectorAll('[data-wd]').forEach(b=>b.classList.toggle('on',+b.dataset.wd===st.wday))
    }else if(pg.$('#dayc'))wk.innerHTML=''
  }
  if(hasN){pg.$('#v1').textContent=N(sum)+' ج';pg.$('#v2').textContent=N(rtn)+' ج';pg.$('#v3').textContent=N(sum-rtn)+' ج';pg.$('#v4').textContent=K.length;pg.$('#v5').textContent=N(disc);{const pt=pg.payTot(S,RT);pg.$('#v8').textContent=N(pt.cash);pg.$('#v9').textContent=N(pt.wallet)}}
  {const ex=pg.exSum(inR);if(hasN){pg.$('#v6').textContent=N(ex);pg.$('#v7').textContent=N(sum-rtn-ex)+' ج'}const be=document.querySelector('[data-st="e"]');if(be)be.textContent='المصاريف ('+pg.expenses().filter(e=>inR(e.ts)).length+')';const es=pg.$('#es');if(es)es.style.display=st.stab==='e'?'none':''}
  pg.animAll();
  const bs=document.querySelector('[data-st="s"]'),br=document.querySelector('[data-st="r"]');
  {const sv=document.querySelector('[data-sv="o"]');if(sv)sv.textContent='الأوردات ('+new Set(K.map(pg.okey)).size+')'}if(bs)bs.textContent='المبيعات ('+new Set(K.map(pg.okey)).size+')';if(br)br.textContent='المرتجعات ('+new Set(RT.map(pg.okey)).size+')';
  salesList();
  const sl=pg.$('#slist');sl.classList.remove('sw');void sl.offsetWidth;sl.classList.add('sw')
}
function dy(t){const d=new Date(t);return ['الأحد','الإثنين','التلات','الأربع','الخميس','الجمعة','السبت'][d.getDay()]+' '+d.getDate()+'/'+(d.getMonth()+1)+' • '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}
let GRP=[];
function orderRow(g,i){
  const u=g.units,n=u.length,names=new Map();u.forEach(x=>names.set(x.name,(names.get(x.name)||0)+1));
  const title=[...names].map(([k,v])=>'<span>'+pg.esc(k)+'</span>'+(names.size>1?'<span style="font-weight:400;color:var(--tx);text-align:right">('+v+')</span>':'')).join('');
  const isR=st.stab==='r',sum=u.reduce((a,x)=>a+x.price,0),orig=u.reduce((a,x)=>a+x.list,0),ref=u.reduce((a,x)=>a+(+x.refund||0),0),hasRet=!isR&&g.all.some(x=>x.ret);
  const tm=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  const codes=[...new Set(u.map(x=>x.code).filter(Boolean))];
  const code=codes.map(c=>'<div class="mut" style="unicode-bidi:isolate;font-size:13px;line-height:1.35">كود '+pg.esc(c)+'</div>').join('');
  const wal=u[0].pay==='wallet'?'<span class="mut" style="font-size:12px">محفظة</span>':u[0].pay==='split'?'<span class="mut" style="font-size:12px">مقسّم</span>':'';
  const price=isR?`<div style="display:flex;justify-content:space-between;align-items:baseline;width:124px;flex:0 0 124px;white-space:nowrap"><span style="color:var(--red);font-weight:700;font-size:15px">−${N(ref)} ج</span>${wal}</div>`:`<div style="display:flex;flex-direction:column;align-items:flex-start;text-align:right;width:124px;flex:0 0 124px;line-height:1.25;white-space:nowrap">${orig>sum?`<span class="mut" style="font-size:11px">${N(orig)} ج</span><span class="dis" style="font-size:11px">خصم ${N(orig-sum)}</span>`:''}<div style="display:flex;justify-content:space-between;align-items:baseline;width:100%"><span class="pr" style="font-size:16px">${N(sum)} ج</span>${wal}</div></div>`;
  return `<div class="sale" data-gi="${i}" style="cursor:pointer${st.editSales?';flex-wrap:wrap;row-gap:8px':''}"><div class="grow" style="min-width:0"><div class="nm" style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div style="display:flex;gap:16px;min-width:0"><span style="font-weight:900;font-size:21px;line-height:1.15;color:var(--mut);min-width:26px;text-align:center">${st.NUMS.get(g.key)||''}</span><div style="min-width:0;display:grid;grid-template-columns:auto auto;column-gap:8px;justify-content:start">${title}</div></div><b class="pr" style="${st.editSales?'flex:0 0 auto;':'width:124px;flex:0 0 124px;'}text-align:right;white-space:nowrap">${n} قطعة</b></div>
  <div class="sub" style="margin-top:8px;font-size:15px">${tm(g.all[0].ts)}${isR?' • اترجعت '+tm(Math.max(...u.map(x=>x.ret))):''}${hasRet?' • <span style="color:var(--red)">'+(g.all.some(x=>x.exch)?'فيه استبدال':'فيه قطع اترجعت')+'</span>':''}</div>${(st.range==='all'||st.range==='month'||st.range==='year'||(st.range==='week'&&st.wday<0))?`<div class="sub" style="font-size:14px;margin-top:2px">${new Date(g.all[0].ts).getDate()}/${new Date(g.all[0].ts).getMonth()+1}</div>`:''}
  <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin-top:6px;min-height:62px"><div>${code}</div>${price}</div></div>
  ${st.editSales?(isR?`<div style="align-self:flex-start;flex:none"><button class="btn g" data-er="${i}" style="padding:4px 12px;font-size:12px;border-radius:8px">تعديل مرتجع</button></div>`:`<div style="align-self:flex-start;flex:none;display:flex;flex-direction:column;gap:6px"><button class="btn g" data-rt="${i}" style="padding:4px 12px;font-size:12px;border-radius:8px">مرتجع</button><button class="btn g" data-xc="${i}" style="padding:4px 12px;font-size:12px;border-radius:8px">استبدال</button></div><div style="flex:0 0 100%;border-top:1px dashed var(--bd)"></div><div style="flex:0 0 100%;display:flex;justify-content:flex-end"><button class="btn r" data-u="${i}" style="padding:4px 12px;font-size:12px;border-radius:8px;white-space:nowrap">إلغاء الأوردر</button></div>`):''}</div>`}
function salesList(){st.NUMS=pg.buildNums();if(st.stab==='e'){expList();return}if(st.stab==='d'){pg.$('#slist').innerHTML=pg.dayLog()+(st.editSales&&pg.days().some(d=>d.close)?'<button class="btn r" id="clrd" style="margin-top:14px;width:100%">مسح سجل الأيام</button>':'');
    document.querySelectorAll('[data-dg]').forEach(r=>r.onclick=()=>pg.dayShifts(+r.dataset.dg));if(pg.$('#clrd'))pg.$('#clrd').onclick=()=>pg.ask('تمسح سجل الأيام المقفولة كله؟ مش هينفع ترجعه. (اليوم المفتوح لو فيه مش هيتمسح)','أيوه، امسح',async()=>{await Promise.all(pg.days().filter(d=>d.close).map(d=>pg.db().collection('days').doc(d.id).delete()));st.editSales=false;pg.toast('اتمسح سجل الأيام')});return}
  const [from,to]=pg.rng(),inR=ts=>ts>=from&&ts<to;
  const t=pg.norm(st.sq2),m=s=>pg.norm([s.name,s.color,s.code,s.size,s.price,s.list,s.cname,s.cphone].join(' ')).includes(t);
  const payOk=s=>st.payF==='all'||(st.payF==='wallet'?s.pay==='wallet':st.payF==='split'?s.pay==='split':(s.pay!=='wallet'&&s.pay!=='split'));
  const l=(st.stab==='r'?pg.sales().filter(s=>s.ret&&inR(s.ret)):pg.sales().filter(s=>inR(s.ts)&&!s.ret)).filter(payOk);
  const g=new Map(),allBy=new Map();
  pg.sales().forEach(s=>{const k=pg.okey(s);if(!allBy.has(k))allBy.set(k,[]);allBy.get(k).push(s)});
  l.forEach(s=>{const k=pg.okey(s);if(!g.has(k))g.set(k,{key:k,units:[],all:(allBy.get(k)||[]).sort((a,b)=>a.ts-b.ts)});g.get(k).units.push(s)});
  GRP=[...g.values()].filter(o=>{if(!t)return true;const sm=o.units.reduce((a,x)=>a+x.price,0);return o.units.some(m)||String(Math.round(sm*100)/100)===t||String(Math.round(sm))===t}).sort((a,b)=>b.all[0].ts-a.all[0].ts);
  pg.$('#slist').innerHTML=GRP.length?GRP.map((o,i)=>orderRow(o,i)).join(''):`<div class="empty">${t?'مفيش نتائج':st.stab==='r'?'مفيش مرتجعات في الفترة دي':'مفيش مبيعات في الفترة دي'}</div>`;
  if(st.editSales&&pg.sales().length){pg.$('#slist').insertAdjacentHTML('beforeend','<div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn r" id="clrs" style="padding:5px 12px;font-size:12px;border-radius:8px">مسح كل المبيعات والمرتجعات</button></div>');
    pg.$('#clrs').onclick=()=>pg.ask('تمسح كل المبيعات والمرتجعات ('+new Set(pg.sales().map(pg.okey)).size+' أوردر)؟ المخزن مش هيتغير، ومش هينفع ترجعها.','أيوه، امسح الكل',async()=>{await Promise.all(pg.sales().map(s=>pg.db().collection('sales').doc(s.id).delete()));st.editSales=false;pg.toast('اتمسحت كل المبيعات')})}
  document.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>pg.cancelOrder(GRP[+b.dataset.u].key));
  document.querySelectorAll('[data-rt]').forEach(b=>b.onclick=()=>pg.retOrder(GRP[+b.dataset.rt].key));
  document.querySelectorAll('[data-xc]').forEach(b=>b.onclick=()=>pg.exOrder(GRP[+b.dataset.xc].key));
  document.querySelectorAll('[data-er]').forEach(b=>b.onclick=()=>pg.retEdit(GRP[+b.dataset.er].key));
  document.querySelectorAll('[data-gi]').forEach(r=>r.onclick=e=>{if(e.target.closest('button'))return;(st.stab==='r'?retDetail:pg.saleDetail)(GRP[+r.dataset.gi].key)});
}

  return { renderSales, upd, bindWk, salesList, orderRow, profTab, fixList, dy };
}
