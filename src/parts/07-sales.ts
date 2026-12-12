function renderSales(){
  const d0=new Date();d0.setHours(0,0,0,0);
  const [from,to]=rng(),inR=ts=>ts>=from&&ts<to;
  const l=sales.filter(s=>inR(s.ts)||(s.ret&&inR(s.ret))),S=l.filter(s=>inR(s.ts)),K=S.filter(s=>!s.ret),RT=sales.filter(s=>s.ret&&inR(s.ret));
  const sum=S.reduce((a,s)=>a+s.price,0),rtn=sales.filter(s=>s.ret&&inR(s.ret)).reduce((a,s)=>a+(+s.refund||0),0),disc=K.reduce((a,s)=>a+s.list-s.price,0);
  if(ROLE==='staff'&&sview!=='o')sview='o';const PF=profitOf(S);if(sview==='n'&&(stab==='s'||stab==='r'||stab==='d'))stab='e';if(sview==='o'&&(stab==='e'||stab==='d'))stab='s';const SV=sview,STB={s:`<button class="chip ${stab==='s'?'on':''}" data-st="s">المبيعات (${new Set(K.map(okey)).size})</button>`,r:`<button class="chip ${stab==='r'?'on':''}" data-st="r">المرتجعات (${new Set(RT.map(okey)).size})</button>`,e:`<button class="chip ${stab==='e'?'on':''}" data-st="e">المصاريف (${expenses.filter(e=>inR(e.ts)).length})</button>`,d:`<button class="chip ${stab==='d'?'on':''}" data-st="d">سجل الأيام (${days.filter(d=>d.close).length})</button>`};const R=[['today','النهارده'],['week','الأسبوع ده'],['month','الشهر ده'],['year','السنة دي'],['all','الكل']];
  const sc0=$('#dayc')?$('#dayc').scrollLeft:null;$('#view').innerHTML=`<div class="chips" style="padding-top:0">${R.map(r=>`<button class="chip ${range===r[0]?'on':''}" data-r="${r[0]}">${r[1]}</button>`).join('')}</div>
  <div id="wk" data-wr="${range}">${range==='week'||range==='month'||range==='year'?dayChips():''}</div><div style="display:flex;gap:8px;margin:0 0 10px">${[['n','الحسابات'],['o','الأوردات ('+new Set(K.map(okey)).size+')'],['p','الربح']].filter(v=>ROLE!=='staff'||v[0]==='o').map(v=>`<button class="chip ${SV===v[0]?'on':''}" data-sv="${v[0]}" style="flex:1 1 0;justify-content:center;text-align:center;font-size:16px;padding:11px 8px">${v[1]}</button>`).join('')}</div>
  ${SV==='p'?profTab(S,inR,PF)+'<div id="slist">'+(PROFIT_ON?'':'<div class="empty">الربح لسه متفعلش</div>')+'</div>':SV==='n'?`<div class="sum"><div class="sc bl">إجمالي المبيعات<b id="v1">${N(sum)} ج</b><span class="dis" style="display:block;font-size:12px;margin-top:2px">خصم <span id="v5">${N(disc)}</span></span></div><div class="sc ro">إجمالي المرتجعات<b id="v2">${N(rtn)} ج</b></div>
  <div class="sc ne big"><span class="tt">إجمالي الفلوس بعد المرتجعات</span><b id="v3">${N(sum-rtn)} ج</b><div class="cw"><div class="r"><span>كاش</span><b id="v8" class="k">${N(payTot(S,RT).cash)}</b></div><div class="r"><span>محافظ</span><b id="v9" class="m">${N(payTot(S,RT).wallet)}</b></div></div></div>
  <div class="sc or pc">عدد القطع<b id="v4">${K.length}</b></div><div class="sc">المصاريف<b id="v6">${N(exSum(inR))}</b></div><div class="sc vi big">الصافي بعد المصاريف<b id="v7">${N(sum-rtn-exSum(inR))} ج</b></div></div>
  <div style="display:flex;gap:8px;justify-content:flex-end;margin:0 0 8px">${ROLE==='admin'?'<button class="btn g" id="rpx" style="font-size:13px;padding:7px 14px">📊 التقارير</button>':''}<button class="btn g" id="rpc" style="font-size:13px;padding:7px 14px">نسخ التقرير</button></div><div id="rpt"></div>
  <div class="chips st">${['e'].map(k=>STB[k]).join('')}</div>
  <div style="display:flex;justify-content:flex-end;margin:2px 0 8px"><button class="btn g" id="es" style="font-size:13px;padding:7px 14px">${editSales?'تم':'تعديل المبيعات'}</button></div>`:`<input id="sq2" placeholder="ابحث بالاسم أو الكود أو السعر…" value="${esc(sq2)}">
  <div class="chips" style="padding:6px 0">${[['all','كل الدفع'],['cash','كاش'],['wallet','محفظة'],['split','مقسّم']].map(([k,l])=>`<button class="chip ${payF===k?'on':''}" data-pf="${k}">${l}</button>`).join('')}</div>
  <div class="chips st">${['s','r'].map(k=>STB[k]).join('')}</div>
  <div style="display:flex;justify-content:flex-end;margin:2px 0 8px"><button class="btn g" id="es" style="font-size:13px;padding:7px 14px">${editSales?'تم':'تعديل المبيعات'}</button></div>`}
  <div id="slist"></div>
  <div style="height:70px"></div>`;
  document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{range=b.dataset.r;wday=-1;ywk=-1;upd()});
  document.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const pv=viewState();stab=b.dataset.st;upd();const nv=viewState();if(nv.stab!==pv.stab||nv.tab!==pv.tab||nv.sview!==pv.sview)viewPush(pv)});
  bindWk();
  if($('#sq2'))$('#sq2').oninput=e=>{sq2=e.target.value;salesList()};
  document.querySelectorAll('[data-pf]').forEach(b=>b.onclick=()=>{payF=b.dataset.pf;upd()});
  if($('#rpc'))$('#rpc').onclick=()=>{const[f,t]=rng();copyTxt(repText(f,t,repLabel(f,t)),$('#rpt'))};
  if($('#rpx'))$('#rpx').onclick=openReports;
  document.querySelectorAll('[data-sv]').forEach(b=>b.onclick=()=>{if(sview===b.dataset.sv)return;const pv=viewState();sview=b.dataset.sv;editSales=false;renderSales();const nv=viewState();if(nv.sview!==pv.sview||nv.stab!==pv.stab)viewPush(pv)});
  if($('#de'))$('#de').onclick=dayEnd;if($('#ds'))$('#ds').onclick=dayStart;
  {const dc=$('#dayc');if(dc){if(sc0!=null)dc.scrollLeft=sc0;else{const a=dc.querySelector('.on');if(a)dc.scrollLeft+=(a.getBoundingClientRect().left+a.offsetWidth/2)-(dc.getBoundingClientRect().left+dc.clientWidth/2)}}}
  if(stab==='e'&&$('#es'))$('#es').style.display='none';
  if($('#es'))$('#es').onclick=()=>{editSales=!editSales;renderSales()};
  if(SV==='p'){if(PROFIT_ON)fixList()}else salesList();animAll();
}
const ECATS=['مواصلات','نظافة','تغليف','أخرى'];
const PROFIT_ON=false; /* غيّرها لـ true عشان تفعّل تاب الربح وسطر الربح في التقرير */
const FIXC=['إيجار','كهرباء ومياه','مرتبات','إنترنت وتليفون'];
function profTab(S,inR,PF){
  const ex=expenses.filter(e=>inR(e.ts)),tot=ex.reduce((a,e)=>a+(+e.amount||0),0),fx=ex.filter(e=>FIXC.includes(e.cat)).reduce((a,e)=>a+(+e.amount||0),0);
  return `<div class="sum"><div class="sc ne big"><span class="tt">الربح الإجمالي (بيع − شراء)</span><b id="v10">${PROFIT_ON?N(PF.p)+' ج':'—'}</b><div class="cw"><div class="r"><span>النسبة</span><b id="v11">${PROFIT_ON&&PF.b>0?Math.round(PF.p/PF.b*100)+'%':'—'}</b></div></div></div><div class="sc">مصاريف عادية<b id="v13">${PROFIT_ON?N(tot-fx)+' ج':'—'}</b></div><div class="sc">مصاريف ثابتة<b id="v14">${PROFIT_ON?N(fx)+' ج':'—'}</b></div><div class="sc vi big">صافي الربح بعد كل التكاليف<b id="v12">${PROFIT_ON?N(PF.p-tot)+' ج':'—'}</b></div></div><div id="pnote" class="dis" style="margin:-2px 2px 8px;font-size:12px">${PROFIT_ON&&PF.m?PF.m+' قطعة من غير سعر شراء مش داخلة في الربح':''}</div>`}
function fixList(){
  const [from,to]=rng(),inR=ts=>ts>=from&&ts<to,l=expenses.filter(e=>inR(e.ts)&&FIXC.includes(e.cat));
  $('#slist').innerHTML='<div class="sub" style="margin:0 2px 8px">الإيجار والمرتبات والفواتير بتتسجل مرة في الشهر، اختار نوعها من القايمة وبتتخصم من الربح.</div><button class="btn" id="ae" style="width:100%;margin-bottom:10px">+ إضافة مصروف ثابت</button>'+(l.length?l.map(e=>`<div class="sale" data-ex="${esc(e.id)}" style="cursor:pointer"><div class="grow"><div class="nm">${esc(e.title||e.cat)}${e.title?` <span class="mut" style="font-weight:400;font-size:12px">• ${esc(e.cat)}</span>`:''}</div><div class="sub">${dy(e.ts)}${e.note?' • '+esc(e.note):''}</div></div><b class="xp">−${N(e.amount)} ج</b></div>`).join(''):'<div class="empty">مفيش مصاريف ثابتة في الفترة دي</div>');
  $('#ae').onclick=()=>expSheet();
  document.querySelectorAll('[data-ex]').forEach(r=>r.onclick=()=>expSheet(expenses.find(e=>e.id===r.dataset.ex)));
}
const costOf=s=>{if(s.cost!=null&&s.cost!==''&&!isNaN(+s.cost))return +s.cost;const it=items.find(x=>x.id===s.itemId);return it&&it.cost!=null&&it.cost!==''&&!isNaN(+it.cost)?+it.cost:null};
function profitOf(S){let p=0,b=0,m=0;S.forEach(s=>{const c=costOf(s);if(c==null){if(!s.ret)m++;return}if(s.ret){p+=s.price-(+s.refund||0)}else{p+=s.price-c;b+=s.price}});return{p,b,m}}
const exSum=f=>expenses.filter(e=>f(e.ts)).reduce((a,e)=>a+(+e.amount||0),0);
const toLocal=ts=>{const d=new Date(ts);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)};
function expList(){
  const [from,to]=rng(),inR=ts=>ts>=from&&ts<to,t=norm(sq2);
  const l=expenses.filter(e=>inR(e.ts)&&(!t||norm([e.title,e.cat,e.note,e.amount].join(' ')).includes(t)));
  $('#slist').innerHTML='<div style="display:flex;justify-content:flex-end;margin:0 0 10px"><button class="btn" id="ae" style="font-size:13px;padding:7px 14px">+ إضافة مصروف</button></div>'+(l.length?l.map(e=>`<div class="sale" data-ex="${esc(e.id)}" style="cursor:pointer"><div class="grow"><div class="nm">${esc(e.title||e.cat||'مصروف')}${e.cat&&e.title?` <span class="mut" style="font-weight:400;font-size:12px">• ${esc(e.cat)}</span>`:''}</div><div class="sub">${dy(e.ts)}${e.note?' • '+esc(e.note):''}</div></div><b class="xp">−${N(e.amount)} ج</b></div>`).join(''):`<div class="empty">${t?'مفيش نتائج':'مفيش مصاريف في الفترة دي'}</div>`);
  $('#ae').onclick=()=>expSheet();
  document.querySelectorAll('[data-ex]').forEach(r=>r.onclick=()=>expSheet(expenses.find(e=>e.id===r.dataset.ex)));
}
function expSheet(e){
  const isE=!!e;let cat=isE?(e.cat||''):'';
  sheet(`<div class="nm" style="font-size:17px">${isE?'تعديل مصروف':'مصروف جديد'}</div>
  <label>المبلغ (ج)</label><input id="xa" type="number" inputmode="decimal" placeholder="0" value="${isE?esc(e.amount):''}">
  <label>النوع</label><div class="chips" style="flex-wrap:wrap;padding-top:0">${ECATS.map(c=>`<button type="button" class="chip xc ${c===cat?'on':''}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
  <label>بيان</label><input id="xt" value="${isE?esc(e.title||''):''}">
  <label>التاريخ والوقت</label><input id="xd" type="datetime-local" value="${toLocal(isE?e.ts:Date.now())}">
  <button class="btn" id="xs" style="margin-top:14px;width:100%">${isE?'حفظ التعديل':'حفظ المصروف'}</button>
  ${isE?'<button class="btn r" id="xdl" style="margin-top:8px;width:100%">حذف المصروف</button>':''}`);
  document.querySelectorAll('.xc').forEach(b=>b.onclick=()=>{cat=cat===b.dataset.c?'':b.dataset.c;document.querySelectorAll('.xc').forEach(x=>x.classList.toggle('on',x.dataset.c===cat))});
  $('#xs').onclick=async()=>{
    const a=+$('#xa').value;if(!(a>0))return toast('اكتب المبلغ');
    const tv=$('#xd').value?new Date($('#xd').value).getTime():NaN,ts=isFinite(tv)?tv:Date.now();
    $('#xs').disabled=true;
    try{await db.collection('expenses').doc(isE?e.id:uid('x')).set({amount:a,cat,title:$('#xt').value.trim(),note:isE?(e.note||''):'',ts});toast(isE?'اتعدل المصروف':'اتسجل المصروف');close()}
    catch(x){toast('فشل، جرب تاني');$('#xs').disabled=false}
  };
  if(isE)$('#xdl').onclick=()=>ask('تحذف المصروف ده؟','أيوه، احذف',()=>delDoc('expenses',e.id));
  if(!isE)$('#xa').focus();
}
function bindWk(){document.querySelectorAll('[data-wd]').forEach(b=>b.onclick=()=>{if(range==='year'&&wday!==+b.dataset.wd)ywk=-1;wday=+b.dataset.wd;upd()});document.querySelectorAll('[data-yw]').forEach(b=>b.onclick=()=>{ywk=+b.dataset.yw;upd()})}
function upd(){
  if(sview==='p'||!$('#slist')){renderSales();return}
  const hasN=!!$('#v1');
  const [from,to]=rng(),inR=ts=>ts>=from&&ts<to;
  const S=sales.filter(s=>inR(s.ts)),K=S.filter(s=>!s.ret),RT=sales.filter(s=>s.ret&&inR(s.ret));
  const sum=S.reduce((a,s)=>a+s.price,0),rtn=RT.reduce((a,s)=>a+(+s.refund||0),0),disc=K.reduce((a,s)=>a+s.list-s.price,0);
  document.querySelectorAll('[data-r]').forEach(b=>b.classList.toggle('on',range===b.dataset.r));
  document.querySelectorAll('[data-st]').forEach(b=>b.classList.toggle('on',stab===b.dataset.st));
  const wk=$('#wk');
  if(wk){
    if(range==='week'||range==='month'||range==='year'){
      if(!$('#dayc')||wk.dataset.wr!==range||range==='year'){wk.innerHTML=dayChips();wk.dataset.wr=range;bindWk();const dc=$('#dayc'),a=dc&&dc.querySelector('.on');if(a)dc.scrollLeft+=(a.getBoundingClientRect().left+a.offsetWidth/2)-(dc.getBoundingClientRect().left+dc.clientWidth/2)}
      else document.querySelectorAll('[data-wd]').forEach(b=>b.classList.toggle('on',+b.dataset.wd===wday))
    }else if($('#dayc'))wk.innerHTML=''
  }
  if(hasN){$('#v1').textContent=N(sum)+' ج';$('#v2').textContent=N(rtn)+' ج';$('#v3').textContent=N(sum-rtn)+' ج';$('#v4').textContent=K.length;$('#v5').textContent=N(disc);{const pt=payTot(S,RT);$('#v8').textContent=N(pt.cash);$('#v9').textContent=N(pt.wallet)}}
  {const ex=exSum(inR);if(hasN){$('#v6').textContent=N(ex);$('#v7').textContent=N(sum-rtn-ex)+' ج'}const be=document.querySelector('[data-st="e"]');if(be)be.textContent='المصاريف ('+expenses.filter(e=>inR(e.ts)).length+')';const es=$('#es');if(es)es.style.display=stab==='e'?'none':''}
  animAll();
  const bs=document.querySelector('[data-st="s"]'),br=document.querySelector('[data-st="r"]');
  {const sv=document.querySelector('[data-sv="o"]');if(sv)sv.textContent='الأوردات ('+new Set(K.map(okey)).size+')'}if(bs)bs.textContent='المبيعات ('+new Set(K.map(okey)).size+')';if(br)br.textContent='المرتجعات ('+new Set(RT.map(okey)).size+')';
  salesList();
  const sl=$('#slist');sl.classList.remove('sw');void sl.offsetWidth;sl.classList.add('sw')
}
function monthWeeks(y0,m0){const n=new Date(),y=y0??n.getFullYear(),m=m0??n.getMonth(),ld=new Date(y,m+1,0).getDate(),st=[1];for(let d=8;d<=ld;d+=7)st.push(d);const k=st.length;return st.slice(0,k).map((a,i)=>[a,i<k-1?st[i+1]-1:ld])}
function rng(){const d=new Date();d.setHours(0,0,0,0);
  if(range==='all')return[0,Infinity];
  if(range==='month'){d.setDate(1);if(wday>=0){const W=monthWeeks(),w=W[wday]||W[W.length-1],a=new Date(d.getFullYear(),d.getMonth(),w[0]),e=new Date(d.getFullYear(),d.getMonth(),w[1]+1);return[a.getTime(),wday<W.length-1?e.getTime():Infinity]}return[d.getTime(),Infinity]}
  if(range==='year'){const y=d.getFullYear();if(wday>=0){const cm=wday===new Date().getMonth();if(ywk>=0){const W=monthWeeks(y,wday),k=Math.min(ywk,W.length-1),w=W[k];return[new Date(y,wday,w[0]).getTime(),k===W.length-1&&cm?Infinity:new Date(y,wday,w[1]+1).getTime()]}const a=new Date(y,wday,1),e=new Date(y,wday+1,1);return[a.getTime(),cm?Infinity:e.getTime()]}return[new Date(y,0,1).getTime(),Infinity]}
  if(range==='week'){d.setDate(d.getDate()-(d.getDay()+1)%7);
    if(wday>=0){d.setDate(d.getDate()+wday);const e=new Date(d);e.setDate(e.getDate()+1);return[d.getTime(),e.getTime()]}
    return[d.getTime(),Infinity]}
  const cd=openDay();return[cd?cd.open:d.getTime(),Infinity]}
let ywk=-1;
function ywRow(){const W=monthWeeks(new Date().getFullYear(),wday);return `<div class="chips" id="ywk" style="padding-top:0"><button class="chip ${ywk<0?'on':''}" data-yw="-1">الشهر كله</button>${W.map((w,i)=>`<button class="chip ${ywk===i?'on':''}" data-yw="${i}">${i<4?'أسبوع '+(i+1)+' • '+w[0]+'-'+w[1]:Array.from({length:w[1]-w[0]+1},(_,k)=>w[0]+k).join(' . ')}</button>`).join('')}</div>`}
function dayChips(){if(range==='year'){const MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'],cm=new Date().getMonth();return `<div class="chips" id="dayc" style="padding-top:0"><button class="chip ${wday<0?'on':''}" data-wd="-1">السنة كلها</button>${MN.slice(0,cm+1).map((n,i)=>`<button class="chip ${wday===i?'on':''}" data-wd="${i}">${n}</button>`).join('')}</div>${wday>=0?ywRow():''}`}if(range==='month'){const W=monthWeeks();return `<div class="chips" id="dayc" style="padding-top:0"><button class="chip ${wday<0?'on':''}" data-wd="-1">الشهر كله</button>${W.map((w,i)=>`<button class="chip ${wday===i?'on':''}" data-wd="${i}">${i<4?'أسبوع '+(i+1)+' • '+w[0]+'-'+w[1]:Array.from({length:w[1]-w[0]+1},(_,k)=>w[0]+k).join(' . ')}</button>`).join('')}</div>`}const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+1)%7);
  const nm=['السبت','الأحد','الإثنين','التلات','الأربع','الخميس','الجمعة'];
  return `<div class="chips" id="dayc" style="padding-top:0"><button class="chip ${wday<0?'on':''}" data-wd="-1">الأسبوع كله</button>${nm.map((n,i)=>{const x=new Date(d);x.setDate(x.getDate()+i);return `<button class="chip ${wday===i?'on':''}" data-wd="${i}">${n} ${x.getDate()}/${x.getMonth()+1}</button>`}).join('')}</div>`}
const eod=ts=>{const e=new Date(ts);e.setHours(23,59,59,999);return e.getTime()};
const openDay=()=>days.find(x=>!x.close&&Date.now()<=eod(x.open));
async function autoClose(){if(!db||!salesLoaded||autoClose.b)return;const ex=days.filter(x=>!x.close&&Date.now()>eod(x.open));if(!ex.length)return;autoClose.b=true;
  try{for(const d of ex){const tc=eod(d.open),s=daySum(d.open,tc);await db.collection('days').doc(d.id).update({close:tc,closeCash:null,auto:true,sum:s.sum,rtn:s.rtn,net:s.net,orders:s.orders,pieces:s.pieces,disc:s.disc,cash:s.cash,wallet:s.wallet})}}catch(e){}autoClose.b=false}
function noDay(){sheet(`<div class="nm" style="font-size:17px">مفيش يوم مفتوح</div><button class="btn" id="nd" style="margin-top:14px;width:100%">بداية اليوم</button>`);$('#nd').onclick=dayStart}
function dayKey(ts){const d=days.find(x=>ts>=x.open&&(!x.close||ts<=x.close));if(d)return d.id;const e=new Date(ts);e.setHours(0,0,0,0);return e.getTime()}
function daySum(from,to){const inR=t=>t>=from&&t<=to,S=sales.filter(s=>inR(s.ts)),K=S.filter(s=>!s.ret),RT=sales.filter(s=>s.ret&&inR(s.ret));
  const sum=S.reduce((a,s)=>a+s.price,0),rtn=RT.reduce((a,s)=>a+(+s.refund||0),0);
  return{orders:new Set(S.map(okey)).size,pieces:K.length,sum,rtn,net:sum-rtn,disc:K.reduce((a,s)=>a+s.list-s.price,0),...(PROFIT_ON?{profit:profitOf(S).p}:{}),...payTot(S,RT)}}
function dayBar(){const d=openDay();
  return d?`<div class="sc" style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><div class="grow"><b style="font-size:15px">اليوم مفتوح</b><div class="sub">من ${dy(d.open)}${d.openCash?' • رصيد البداية '+N(d.openCash)+' ج':''}</div></div><button class="btn r" id="de" style="font-size:13px;padding:8px 12px">نهاية اليوم</button></div>`
  :`<div class="sc" style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><div class="grow sub">مفيش يوم مفتوح</div><button class="btn" id="ds" style="font-size:13px;padding:8px 12px">بداية اليوم</button></div>`}
function dayStart(){const last=days.find(d=>d.close);
  sheet(`<div class="nm" style="font-size:17px">بداية اليوم</div><label>الفلوس اللي في الدرج دلوقتي</label><input id="oc" type="number" inputmode="decimal" value="${last&&last.closeCash!=null?last.closeCash:''}" placeholder="0">
  <button class="btn" id="os" style="margin-top:14px;width:100%">ابدأ اليوم</button>`);
  $('#os').onclick=async()=>{const od=openDay();if(od)return toast('فيه يوم مفتوح بالفعل');$('#os').disabled=true;try{await autoClose();await db.collection('days').doc(uid('d')).set({open:Date.now(),openCash:+$('#oc').value||0,close:0});toast('اتفتح اليوم');close()}catch(e){toast('فشل، جرب تاني');$('#os').disabled=false}}}
const fd=ts=>{const x=new Date(ts);return x.getDate()+'/'+(x.getMonth()+1)+'/'+x.getFullYear()};
const repLabel=(f,t)=>range==='all'?'كل الفترات':range==='today'?'النهارده '+fd(f):(t===Infinity?'من '+fd(f)+' لحد دلوقتي':(t-f<=90000000?fd(f):'من '+fd(f)+' إلى '+fd(t-1)));
function repText(from,to,label,dr){
  const inR=t=>t>=from&&t<=to,S=sales.filter(s=>inR(s.ts)),K=S.filter(s=>!s.ret),RT=sales.filter(s=>s.ret&&inR(s.ret));
  const sum=S.reduce((a,s)=>a+s.price,0),rtn=RT.reduce((a,s)=>a+(+s.refund||0),0),disc=K.reduce((a,s)=>a+s.list-s.price,0),pt=payTot(S,RT),ex=expenses.filter(e=>inR(e.ts)).reduce((a,e)=>a+(+e.amount||0),0),P=profitOf(S);
  const L=['تقرير جرد المحل',label,'','الأوردرات: '+new Set(K.map(okey)).size,'القطع: '+K.length,'إجمالي المبيعات: '+N(sum)+' ج'];
  if(rtn)L.push('المرتجعات: '+N(rtn)+' ج');
  L.push('الصافي بعد المرتجعات: '+N(sum-rtn)+' ج','كاش: '+N(pt.cash)+' ج');
  if(pt.wallet)L.push('محافظ إلكترونية: '+N(pt.wallet)+' ج');
  if(disc>0.004)L.push('الخصم: '+N(disc)+' ج');
  L.push('المصاريف: '+N(ex)+' ج');
  if(PROFIT_ON&&(P.b>0||P.p)){L.push('','الربح: '+N(P.p)+' ج'+(P.b>0?' ('+Math.round(P.p/P.b*100)+'%)':''),'صافي الربح بعد المصاريف: '+N(P.p-ex)+' ج');if(P.m)L.push('('+P.m+' قطعة من غير سعر شراء مش داخلة في الربح)')}
  if(dr&&dr.act!=null)L.push('','المتوقع في الدرج (كاش): '+N(dr.exp)+' ج','الفعلي في الدرج: '+N(dr.act)+' ج','الفرق: '+N(dr.act-dr.exp)+' ج');
  return L.join('\n')}
async function copyTxt(t,host){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){}
  if(ok){toast('تم النسخ');if(host)host.innerHTML='';return}
  if(!host)return toast('النسخ مش متاح هنا');
  host.innerHTML='<div class="sub" style="margin:8px 0 4px">انسخ النص من هنا:</div><textarea readonly style="width:100%;height:220px;direction:rtl;font-size:14px;line-height:1.7"></textarea>';
  const ta=host.querySelector('textarea');ta.value=t;ta.focus();ta.select()}
function dayEnd(){const d=openDay();if(!d)return;const t=daySum(d.open,Date.now()),exp=(d.openCash||0)+t.cash;
  sheet(`<div class="nm" style="font-size:17px">نهاية اليوم</div><div class="sub">من ${dy(d.open)} لحد دلوقتي</div>
  <div class="sum" style="margin-top:10px"><div class="sc">عدد الأوردرات<b>${t.orders}</b></div><div class="sc">عدد القطع<b>${t.pieces}</b></div><div class="sc">إجمالي المبيعات<b>${N(t.sum)} ج</b></div><div class="sc">المرتجعات<b style="color:var(--red)">${N(t.rtn)} ج</b></div><div class="sc big">الصافي<b>${N(t.net)} ج</b></div>${PROFIT_ON?`<div class="sc">ربح البضاعة (بيع − شراء)<b>${N(t.profit||0)} ج</b></div>`:''}<div class="sc">كاش<b>${N(t.cash)} ج</b></div><div class="sc">محافظ إلكترونية<b>${N(t.wallet)} ج</b></div><div class="sc">الخصم<b class="dis" style="font-size:20px">${N(t.disc)} ج</b></div><div class="sc">رصيد البداية<b>${N(d.openCash||0)} ج</b></div></div>
  <div class="sub" style="margin-top:8px">المتوقع في الدرج (كاش فقط): <b>${N(exp)} ج</b></div>
  <label>الموجود فعليا في الدرج</label><input id="cc" type="number" inputmode="decimal"><div id="cd" style="margin-top:6px;font-weight:700"></div>
  <button class="btn g" id="cr" style="margin-top:14px;width:100%">نسخ تقرير اليوم</button><div id="crt"></div>
  <button class="btn r" id="ce" style="margin-top:10px;width:100%">إقفال اليوم</button>`);
  $('#cc').oninput=()=>{const v=$('#cc').value;$('#cd').textContent=v===''?'':'الفرق: '+N(+v-exp)+' ج'};
  $('#cr').onclick=()=>{const v=$('#cc').value;copyTxt(repText(d.open,Date.now(),'اليوم: '+dRange(d),v===''?null:{exp,act:+v}),$('#crt'))};
  $('#ce').onclick=()=>{const v=$('#cc').value;ask('تقفل اليوم؟ هيتحفظ ملخصه في سجل الأيام.','أيوه، اقفله',async()=>{const tc=Date.now(),s=daySum(d.open,tc);
    await db.collection('days').doc(d.id).update({close:tc,closeCash:v===''?null:+v,sum:s.sum,rtn:s.rtn,net:s.net,orders:s.orders,pieces:s.pieces,disc:s.disc,cash:s.cash,wallet:s.wallet});toast('اتقفل اليوم')})}}
function dRange(d){const f=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),g=t=>{const x=new Date(t);return x.getDate()+'/'+(x.getMonth()+1)},o=new Date(d.open);let r=g(d.open)+' • '+f(d.open)+' ← ';if(!d.close)return r+'مفتوح';return r+(g(d.close)===g(d.open)?'':g(d.close)+' • ')+f(d.close)}
function dayBody(d){return `${d.close?`<div class="sub">${d.orders} أوردر • ${d.pieces} قطعة • مبيعات ${N(d.sum)} • مرتجع ${N(d.rtn)}</div><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><div class="pr">الصافي ${N(d.net)} ج</div>${PROFIT_ON&&d.profit!=null?`<div class="sub">ربح البضاعة ${N(d.profit)} ج</div>`:''}${d.auto?'<span class="mut" style="font-size:12px">قفل تلقائي</span>':''}</div>${d.wallet?`<div class="sub">كاش ${N(d.cash)} ج • محافظ ${N(d.wallet)} ج</div>`:''}${d.closeCash!=null?`<div class="sub">الفعلي في الدرج ${N(d.closeCash)} • الفرق ${N(d.closeCash-((d.openCash||0)+d.net))} ج</div>`:''}`:'<div class="sub">اليوم لسه مفتوح</div>'}`}
let DG=[];
const ordW=i=>'الوردية '+(['الأولى','التانية','التالتة','الرابعة','الخامسة','السادسة'][i]||(i+1));
function dayLog(){
  if(!days.length)return '<div class="empty">مفيش أيام مسجلة لسه</div>';
  const g=new Map();days.forEach(d=>{const k=fd(d.open);if(!g.has(k))g.set(k,[]);g.get(k).push(d)});
  DG=[...g.values()].map(a=>a.sort((x,y)=>x.open-y.open)).sort((a,b)=>b[b.length-1].open-a[a.length-1].open);
  return DG.map((a,i)=>{
    if(a.length===1)return `<div class="sale" style="display:block"><div class="nm" style="font-size:15px">${dRange(a[0])}</div>${dayBody(a[0])}</div>`;
    const c=a.filter(d=>d.close),T=k=>c.reduce((s,d)=>s+(+d[k]||0),0),o=a.some(d=>!d.close),dt=new Date(a[0].open);
    return `<div class="sale" data-dg="${i}" style="display:block;cursor:pointer"><div class="nm" style="font-size:15px;display:flex;justify-content:space-between;gap:8px"><span>${dt.getDate()}/${dt.getMonth()+1}</span><span style="color:var(--ac)">${a.length} وردية</span></div><div class="sub">${T('orders')} أوردر • ${T('pieces')} قطعة • مبيعات ${N(T('sum'))} • مرتجع ${N(T('rtn'))}</div><div class="pr">الصافي ${N(T('net'))} ج</div>${o?'<div class="sub">فيه وردية مفتوحة</div>':''}</div>`}).join('')}
function dayShifts(i){const a=DG[i];if(!a)return;const dt=new Date(a[0].open);
  sheet(`<div class="nm" style="font-size:17px">يوم ${dt.getDate()}/${dt.getMonth()+1} • ${a.length} وردية</div>${a.map((d,k)=>`<div style="padding:12px 0;border-bottom:1px solid var(--bd)"><div class="nm" style="font-size:15px;color:var(--ac)">${ordW(k)}</div><div class="nm" style="font-size:15px;margin-top:2px">${dRange(d)}</div>${dayBody(d)}</div>`).join('')}`,daysSheet)}
let NUMS=new Map();
function okey(s){if(s.oid)return s.oid;const e=new Date(s.ts);e.setHours(0,0,0,0);return [s.itemId,s.color,s.size,s.list,s.price,e.getTime()].join('|')}
function buildNums(){const m=new Map(),cnt={},m2=new Map(),[f,t]=rng();let c=0;[...sales].sort((a,b)=>a.ts-b.ts).forEach(s=>{const k=okey(s);if(m.has(k)||m2.has(k))return;const dk=dayKey(s.ts);cnt[dk]=(cnt[dk]||0)+1;m2.set(k,cnt[dk]);if(s.ts>=f&&s.ts<=t)m.set(k,++c)});m2.forEach((v,k)=>{if(!m.has(k))m.set(k,v)});return m}
function saleDetail(key){
  const mem=sales.filter(x=>okey(x)===key).sort((a,b)=>a.ts-b.ts);if(!mem.length)return;
  const lines=new Map();
  mem.forEach(x=>{const k=[x.name,x.color,x.size,x.ret?1:0].join('|');let o=lines.get(k);if(!o){o={...x,n:0,tp:0,tl:0,tr:0};lines.set(k,o)}o.n++;o.tp+=x.price;o.tl+=x.list;o.tr+=(+x.refund||0)});
  const sum=mem.reduce((a,x)=>a+x.price,0),orig=mem.reduce((a,x)=>a+x.list,0),rt=mem.filter(x=>x.ret),rv=rt.reduce((a,x)=>a+(+x.refund||0),0);
  sheet(`<div class="nm" style="font-size:17px">تفاصيل الأوردر ${NUMS.get(key)||buildNums().get(key)||''}</div><div class="sub">${dy(mem[0].ts)}</div>
  <div style="margin-top:6px">${[['طريقة الدفع',payLbl(mem)],mem[0].cname&&['اسم العميل',mem[0].cname],mem[0].cphone&&['رقم العميل',mem[0].cphone]].filter(Boolean).map(r=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;font-size:14px"><span class="mut">${r[0]}</span><b>${esc(r[1])}</b></div>`).join('')}</div>
  ${[...lines.values()].map(x=>{const kv=(a,b)=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0;font-size:14px"><span class="mut">${a}</span><b>${esc(b)}</b></div>`;
    return `<div style="padding:12px 0;border-bottom:1px solid var(--bd)"><div class="nm" style="font-size:17px;margin-bottom:4px">${esc(x.name)}</div>
    ${kv('العدد',x.n+' '+(x.n===1?'قطعة':x.n<=10?'قطع':'قطعة'))}${szRows(x.st,x.size).map(r=>kv(r[0],r[1])).join('')}${x.color?kv('اللون',x.color):''}${x.code?kv('الكود',x.code):''}${lines.size>1?kv('السعر',x.n>1?N(x.tp/x.n)+' ج × '+x.n+' = '+N(x.tp)+' ج':N(x.tp)+' ج')+(x.tl>x.tp?kv('الخصم',N(x.tl-x.tp)+' ج'):''):''}
    ${x.ret?`<div style="color:var(--red);font-size:13px;font-weight:700;margin-top:4px">مرتجع −${N(x.tr)} ج • ${dy(x.ret)}</div>`:''}</div>`}).join('')}
  <div class="sum" style="margin-top:12px;grid-template-columns:1fr"><div class="sc" style="padding:4px 14px"><div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0"><span class="mut">عدد القطع</span><b style="font-size:20px">${mem.length}</b></div><div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-top:1px solid var(--bd)"><span style="font-weight:700">إجمالي الدفع</span><b style="font-size:24px;color:var(--ac)">${N(sum)} ج</b></div>${orig-sum>0?`<div style="display:flex;justify-content:space-between;align-items:center;padding:0 0 9px"><span class="mut" style="font-size:12px">الخصم</span><span class="dis" style="font-size:12px">${N(orig-sum)} ج</span></div>`:''}</div></div>${rt.length?`<div class="sum"><div class="sc">المرتجع (${rt.length} قطعة)<b style="color:var(--red)">${N(rv)} ج</b></div><div class="sc big" style="grid-column:auto">الصافي<b>${N(sum-rv)} ج</b></div></div>`:''}${rt.length?'<button class="btn g" id="rdb" style="width:100%;margin-top:12px">تفاصيل المرتجع</button>':''}`);if($('#rdb'))$('#rdb').onclick=()=>retDetail(key,true);
}
function retDetail(key,fromOrder){
  const mem=sales.filter(x=>okey(x)===key&&x.ret).sort((a,b)=>a.ret-b.ret);if(!mem.length)return;
  const lines=new Map();mem.forEach(x=>{const k=[x.name,x.color,x.size].join('|');let o=lines.get(k);if(!o){o={...x,n:0,tr:0};lines.set(k,o)}o.n++;o.tr+=(+x.refund||0)});
  const tot=mem.length,rv=mem.reduce((a,x)=>a+(+x.refund||0),0),kv=(a,b)=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0;font-size:14px"><span class="mut">${a}</span><b>${esc(b)}</b></div>`;
  sheet(`<div class="nm" style="font-size:17px">مرتجع أوردر ${NUMS.get(key)||buildNums().get(key)||''}</div>
  ${[...lines.values()].map(x=>`<div style="padding:12px 0;border-bottom:1px solid var(--bd)"><div class="nm" style="font-size:17px;margin-bottom:4px">${esc(x.name)}</div>${kv('العدد',x.n+' '+(x.n===1?'قطعة':x.n<=10?'قطع':'قطعة'))}${szRows(x.st,x.size).map(r=>kv(r[0],r[1])).join('')}${x.color?kv('اللون',x.color):''}${x.code?kv('الكود',x.code):''}${tot>1?kv('سعر القطعة',x.n>1?N(x.tr/x.n)+' ج × '+x.n+' = '+N(x.tr)+' ج':N(x.tr)+' ج'):''}<div style="color:var(--red);font-size:13px;font-weight:700;margin-top:4px">مرتجع −${N(x.tr)} ج • ${dy(x.ret)}</div></div>`).join('')}
  ${tot>1?`<div class="sum" style="margin-top:12px"><div class="sc big" style="grid-column:auto">إجمالي المرتجع (${tot} ${tot<=10?'قطع':'قطعة'})<b style="color:var(--red)">${N(rv)} ج</b></div></div>`:''}`,fromOrder?()=>saleDetail(key):close);
}
function szRows(t,sz){if(t!=='both')return[[t==='age'?'العمر':'المقاس',sz]];const q=String(sz),k=q.lastIndexOf(' / ');return k<0?[['المقاس والعمر',q]]:[['المقاس',q.slice(0,k)],['العمر',q.slice(k+3)]]}
function dy(t){const d=new Date(t);return ['الأحد','الإثنين','التلات','الأربع','الخميس','الجمعة','السبت'][d.getDay()]+' '+d.getDate()+'/'+(d.getMonth()+1)+' • '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}
let GRP=[];
function lineSum(u){const m=new Map(),names=new Set(u.map(x=>x.name));u.forEach(x=>{const k=[x.name,x.st,x.size,x.color].join('|'),o=m.get(k);if(o)o.n++;else m.set(k,{x,n:1})});
  const a=[...m.values()].map(o=>`${names.size>1?o.x.name+' ':''}${szS(o.x.st,o.x.size)}${o.x.color?' '+o.x.color:''}${o.n>1?' ('+o.n+' قطع)':''}`);return a.length>4?a.slice(0,4).join(' • ')+' …':a.join(' • ')}
function orderRow(g,i){
  const u=g.units,n=u.length,names=new Map();u.forEach(x=>names.set(x.name,(names.get(x.name)||0)+1));
  const title=[...names].map(([k,v])=>'<span>'+esc(k)+'</span>'+(names.size>1?'<span style="font-weight:400;color:var(--tx);text-align:right">('+v+')</span>':'')).join('');
  const isR=stab==='r',sum=u.reduce((a,x)=>a+x.price,0),orig=u.reduce((a,x)=>a+x.list,0),ref=u.reduce((a,x)=>a+(+x.refund||0),0),hasRet=!isR&&g.all.some(x=>x.ret);
  const tm=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  const codes=[...new Set(u.map(x=>x.code).filter(Boolean))];
  const code=codes.map(c=>'<div class="mut" style="unicode-bidi:isolate;font-size:13px;line-height:1.35">كود '+esc(c)+'</div>').join('');
  const wal=u[0].pay==='wallet'?'<span class="mut" style="font-size:12px">محفظة</span>':u[0].pay==='split'?'<span class="mut" style="font-size:12px">مقسّم</span>':'';
  const price=isR?`<div style="display:flex;justify-content:space-between;align-items:baseline;width:124px;flex:0 0 124px;white-space:nowrap"><span style="color:var(--red);font-weight:700;font-size:15px">−${N(ref)} ج</span>${wal}</div>`:`<div style="display:flex;flex-direction:column;align-items:flex-start;text-align:right;width:124px;flex:0 0 124px;line-height:1.25;white-space:nowrap">${orig>sum?`<span class="mut" style="font-size:11px">${N(orig)} ج</span><span class="dis" style="font-size:11px">خصم ${N(orig-sum)}</span>`:''}<div style="display:flex;justify-content:space-between;align-items:baseline;width:100%"><span class="pr" style="font-size:16px">${N(sum)} ج</span>${wal}</div></div>`;
  return `<div class="sale" data-gi="${i}" style="cursor:pointer${editSales?';flex-wrap:wrap;row-gap:8px':''}"><div class="grow" style="min-width:0"><div class="nm" style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div style="display:flex;gap:16px;min-width:0"><span style="font-weight:900;font-size:21px;line-height:1.15;color:var(--mut);min-width:26px;text-align:center">${NUMS.get(g.key)||''}</span><div style="min-width:0;display:grid;grid-template-columns:auto auto;column-gap:8px;justify-content:start">${title}</div></div><b class="pr" style="${editSales?'flex:0 0 auto;':'width:124px;flex:0 0 124px;'}text-align:right;white-space:nowrap">${n} قطعة</b></div>
  <div class="sub" style="margin-top:8px;font-size:15px">${tm(g.all[0].ts)}${isR?' • اترجعت '+tm(Math.max(...u.map(x=>x.ret))):''}${hasRet?' • <span style="color:var(--red)">'+(g.all.some(x=>x.exch)?'فيه استبدال':'فيه قطع اترجعت')+'</span>':''}</div>${(range==='all'||range==='month'||range==='year'||(range==='week'&&wday<0))?`<div class="sub" style="font-size:14px;margin-top:2px">${new Date(g.all[0].ts).getDate()}/${new Date(g.all[0].ts).getMonth()+1}</div>`:''}
  <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin-top:6px;min-height:62px"><div>${code}</div>${price}</div></div>
  ${editSales?(isR?`<div style="align-self:flex-start;flex:none"><button class="btn g" data-er="${i}" style="padding:4px 12px;font-size:12px;border-radius:8px">تعديل مرتجع</button></div>`:`<div style="align-self:flex-start;flex:none;display:flex;flex-direction:column;gap:6px"><button class="btn g" data-rt="${i}" style="padding:4px 12px;font-size:12px;border-radius:8px">مرتجع</button><button class="btn g" data-xc="${i}" style="padding:4px 12px;font-size:12px;border-radius:8px">استبدال</button></div><div style="flex:0 0 100%;border-top:1px dashed var(--bd)"></div><div style="flex:0 0 100%;display:flex;justify-content:flex-end"><button class="btn r" data-u="${i}" style="padding:4px 12px;font-size:12px;border-radius:8px;white-space:nowrap">إلغاء الأوردر</button></div>`):''}</div>`}
function salesList(){NUMS=buildNums();if(stab==='e'){expList();return}if(stab==='d'){$('#slist').innerHTML=dayLog()+(editSales&&days.some(d=>d.close)?'<button class="btn r" id="clrd" style="margin-top:14px;width:100%">مسح سجل الأيام</button>':'');
    document.querySelectorAll('[data-dg]').forEach(r=>r.onclick=()=>dayShifts(+r.dataset.dg));if($('#clrd'))$('#clrd').onclick=()=>ask('تمسح سجل الأيام المقفولة كله؟ مش هينفع ترجعه. (اليوم المفتوح لو فيه مش هيتمسح)','أيوه، امسح',async()=>{await Promise.all(days.filter(d=>d.close).map(d=>db.collection('days').doc(d.id).delete()));editSales=false;toast('اتمسح سجل الأيام')});return}
  const [from,to]=rng(),inR=ts=>ts>=from&&ts<to;
  const t=norm(sq2),m=s=>norm([s.name,s.color,s.code,s.size,s.price,s.list,s.cname,s.cphone].join(' ')).includes(t);
  const payOk=s=>payF==='all'||(payF==='wallet'?s.pay==='wallet':payF==='split'?s.pay==='split':(s.pay!=='wallet'&&s.pay!=='split'));
  const l=(stab==='r'?sales.filter(s=>s.ret&&inR(s.ret)):sales.filter(s=>inR(s.ts)&&!s.ret)).filter(payOk);
  const g=new Map(),allBy=new Map();
  sales.forEach(s=>{const k=okey(s);if(!allBy.has(k))allBy.set(k,[]);allBy.get(k).push(s)});
  l.forEach(s=>{const k=okey(s);if(!g.has(k))g.set(k,{key:k,units:[],all:(allBy.get(k)||[]).sort((a,b)=>a.ts-b.ts)});g.get(k).units.push(s)});
  GRP=[...g.values()].filter(o=>{if(!t)return true;const sm=o.units.reduce((a,x)=>a+x.price,0);return o.units.some(m)||String(Math.round(sm*100)/100)===t||String(Math.round(sm))===t}).sort((a,b)=>b.all[0].ts-a.all[0].ts);
  $('#slist').innerHTML=GRP.length?GRP.map((o,i)=>orderRow(o,i)).join(''):`<div class="empty">${t?'مفيش نتائج':stab==='r'?'مفيش مرتجعات في الفترة دي':'مفيش مبيعات في الفترة دي'}</div>`;
  if(editSales&&sales.length){$('#slist').insertAdjacentHTML('beforeend','<div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn r" id="clrs" style="padding:5px 12px;font-size:12px;border-radius:8px">مسح كل المبيعات والمرتجعات</button></div>');
    $('#clrs').onclick=()=>ask('تمسح كل المبيعات والمرتجعات ('+new Set(sales.map(okey)).size+' أوردر)؟ المخزن مش هيتغير، ومش هينفع ترجعها.','أيوه، امسح الكل',async()=>{await Promise.all(sales.map(s=>db.collection('sales').doc(s.id).delete()));editSales=false;toast('اتمسحت كل المبيعات')})}
  document.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>cancelOrder(GRP[+b.dataset.u].key));
  document.querySelectorAll('[data-rt]').forEach(b=>b.onclick=()=>retOrder(GRP[+b.dataset.rt].key));
  document.querySelectorAll('[data-xc]').forEach(b=>b.onclick=()=>exOrder(GRP[+b.dataset.xc].key));
  document.querySelectorAll('[data-er]').forEach(b=>b.onclick=()=>retEdit(GRP[+b.dataset.er].key));
  document.querySelectorAll('[data-gi]').forEach(r=>r.onclick=e=>{if(e.target.closest('button'))return;(stab==='r'?retDetail:saleDetail)(GRP[+r.dataset.gi].key)});
}
