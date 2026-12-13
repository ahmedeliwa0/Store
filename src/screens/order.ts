/* The order draft: the lines the shop is ringing up, the price of each line,
   the discount, the payment split and the customer, and the save that turns it
   into sales records.

   The draft (ord, the total, the auto-price flag, the payment method, the
   wallet share and the customer) belongs to this screen and lives here now; the
   page reads it with getOrd/getOrdT/getOrdAuto/getOrdPay and sets those with the
   matching setters. The pieces, the day, the sheet helpers and the store come
   in through the surface below, and the money and text helpers come straight
   from their modules. Behaviour is unchanged. */

import { esc, N, norm, tot, uid } from '../data/text';
import { alloc, cstO, dv, lpOf, r2, spOf } from '../data/money';

export interface OrderDeps {
  $: (sel: string) => any;
  items: () => any[];
  db: () => any;
  toast: (m: string, undo?: any) => void;
  sheet: (html: string, back?: any, lg?: boolean) => void;
  close: () => void;
  show: (id: string) => void;
  render: () => void;
  ytop: (id: string) => any;
  anch: (y0: any, id: string) => void;
  colorsOf: (it: any) => string[];
  szT: (x: any) => string;
  avail: (it: any, i: number, c: string) => number;
  cqGet: (x: any, c: string) => any;
  restock: (rows: any[]) => Promise<any>;
  photosOf: (x: any) => any[];
  openDay: () => any;
  autoClose: () => void;
  noDay: () => void;
  scanForOrder: () => void;
}

export function createOrder(pg: OrderDeps) {
  const $ = pg.$;
  const sheet = pg.sheet;
  const close = pg.close;
  const show = pg.show;

let ord=[],ordT='',ordAuto=true,ordPay='cash',ordSW='',ordCust={n:'',p:''};
const itOf=l=>pg.items().find(x=>x.id===l.id);
function addLine(id,i0,c0){const it=pg.items().find(x=>x.id===id);if(!it)return;
  const i=i0!=null?i0:it.sizes.findIndex(x=>x.q>0);if(i<0)return pg.toast('القطعة دي خلصت');
  const cols=pg.colorsOf(it),c=c0!=null?c0:(cols.find(c=>pg.avail(it,i,c)>0)||cols[0]||'');
  const ex=ord.find(l=>l.id===id&&l.i===i&&l.c===c&&l.p==='');
  if(!ex)ord.push({id,i,c,n:1,p:''});else if(ex.n<pg.avail(it,i,c))ex.n++;else pg.toast('ده كل المتاح')}
function sellForm2(id,i0){const it=pg.items().find(x=>x.id===id);if(!it)return;if(!pg.openDay()){pg.autoClose();return pg.noDay()}chooseVar(id,i0,()=>pg.show(id))}
function chooseVar(id,i0,back,st,noAuto){const it=pg.items().find(x=>x.id===id);if(!it)return;
  const sz=it.sizes.map((x,i)=>i).filter(i=>it.sizes[i].q>0),cols=pg.colorsOf(it);
  if(!sz.length)return pg.toast('القطعة دي خلصت');
  st=st||{si:i0!=null&&sz.includes(i0)?i0:(sz.length===1?sz[0]:null),ci:cols.length<2?(cols[0]||''):null};
  if(!noAuto&&st.si!=null&&st.ci!=null&&sz.length===1&&cols.length<2)return(addLine(id,st.si,st.ci),drawOrder());
  const av=c=>st.si!=null?pg.avail(it,st.si,c):sz.reduce((a,i)=>a+pg.avail(it,i,c),0);
  if(st.ci!=null&&cols.length>1&&av(st.ci)<1)st.ci=null;
  const big='padding:14px 18px;font-size:17px;border-radius:14px';
  pg.sheet(`<div class="nm" style="font-size:18px">${esc(it.name)}${it.code?` <span class="mut" style="font-weight:400">كود ${esc(it.code)}</span>`:''}</div><div class="sub">${N(it.price)} ج</div>
  <label>اختار المقاس أو العمر</label><div class="chips" style="flex-wrap:wrap;gap:8px;overflow:visible">${sz.map(i=>`<button class="chip ${st.si===i?'on':''}" data-cs="${i}" style="${big}">${esc(pg.szT(it.sizes[i]))} <small>(${it.sizes[i].q})</small>${spOf(it,it.sizes[i])!==+it.price?` <small>• ${N(spOf(it,it.sizes[i]))} ج</small>`:''}</button>`).join('')}</div>
  ${cols.length>1?`<label>اختار اللون</label><div class="chips" style="flex-wrap:wrap;gap:8px;overflow:visible">${cols.map(c=>`<button class="chip ${st.ci===c?'on':''}" data-cc="${esc(c)}" ${av(c)<1?'disabled style="opacity:.35;'+big+'"':'style="'+big+'"'}>${esc(c)} <small>(${av(c)})</small></button>`).join('')}</div>`:''}
  <button class="btn" id="cvo" style="margin-top:18px;width:100%;padding:16px;font-size:18px" ${st.si==null||st.ci==null?'disabled':''}>إضافة للأوردر</button>`,back,1);
  /* المقاس واللون بيتغيّروا في مكانهم: الشيت بيتعاد رسمه كله كان بيخلي
     الصفحة كلها تترسم تاني مع كل دوسة. دلوقتي بنلمس الشرائح اللي اتغيرت بس. */
  function paintVar(){
    document.querySelectorAll('[data-cs]').forEach((b:any)=>b.classList.toggle('on',+b.dataset.cs===st.si));
    document.querySelectorAll('[data-cc]').forEach((b:any)=>{
      const n=av(b.dataset.cc);
      b.classList.toggle('on',st.ci===b.dataset.cc);
      b.disabled=n<1; b.style.opacity=n<1?'.35':'';
      const sm=b.querySelector('small'); if(sm)sm.textContent='('+n+')';
    });
    const o=pg.$('#cvo'); if(o)o.disabled=st.si==null||st.ci==null;
  }
  document.querySelectorAll('[data-cs]').forEach((b:any)=>b.onclick=()=>{
    st.si=+b.dataset.cs;
    if(st.ci!=null&&cols.length>1&&av(st.ci)<1)st.ci=null;
    paintVar();
  });
  document.querySelectorAll('[data-cc]').forEach((b:any)=>b.onclick=()=>{
    if(b.disabled)return;
    st.ci=b.dataset.cc;
    paintVar();
  });
  pg.$('#cvo').onclick=()=>{if(st.si==null||st.ci==null)return;addLine(id,st.si,st.ci);drawOrder()}}
function openOrder(){if(!pg.openDay()){pg.autoClose();return pg.noDay()}ord.length?drawOrder():pickItem()}
function pickItem(){
  pg.sheet(`<div class="nm" style="font-size:16px">اختار قطعة للأوردر</div><div style="display:flex;gap:8px;margin-top:8px"><input id="pq" placeholder="ابحث بالاسم أو الكود أو اللون…" style="flex:1 1 0;min-width:0"><button class="btn g" id="psc" aria-label="مسح باركود" style="padding:10px 12px">📷</button></div><div id="pl"></div>`,()=>ord.length?drawOrder():pg.close(),1);
  pg.$('#psc').onclick=pg.scanForOrder;
  const fill=()=>{const t=norm(pg.$('#pq').value),l=pg.items().filter(i=>!t||norm([i.name,i.color,i.code,i.cat].join(' ')).includes(t));
    pg.$('#pl').innerHTML=l.map(i=>`<div class="row" data-pk="${i.id}" style="cursor:pointer;opacity:${tot(i)?1:.4}">${pg.photosOf(i)[0]?`<img src="${esc(pg.photosOf(i)[0])}" style="width:44px;height:44px;object-fit:cover;border-radius:8px" alt="">`:''}<div class="grow"><div class="nm" style="font-size:14px">${esc(i.name)}</div><div class="sub">${esc([i.color,i.code&&'كود '+i.code].filter(Boolean).join(' • '))}</div></div><div class="pr">${N(i.price)}</div><span class="mut">${tot(i)}</span></div>`).join('')||'<div class="empty">مفيش نتائج</div>';
    document.querySelectorAll('#pl [data-pk]').forEach(r=>r.onclick=()=>{const it=pg.items().find(x=>x.id===r.dataset.pk);if(!it||!tot(it))return pg.toast('القطعة دي خلصت');chooseVar(it.id,null,pickItem)})};
  pg.$('#pq').oninput=fill;fill()}
function calc(){
  const L=ord.map(l=>({l,it:itOf(l)})).filter(o=>o.it),isF=l=>l.p!==''&&+l.p>=0;
  const fixedSum=L.filter(o=>isF(o.l)).reduce((a,o)=>a+(+o.l.p)*o.l.n,0),free=L.filter(o=>!isF(o.l));
  const freeOrig=free.reduce((a,o)=>a+lpOf(o.it,o.l)*o.l.n,0),orig=L.reduce((a,o)=>a+lpOf(o.it,o.l)*o.l.n,0);
  const T=!free.length?fixedSum:(ordAuto?fixedSum+freeOrig:(+ordT||0));
  return{L,isF,fixedSum,free,freeOrig,orig,T,pieces:L.reduce((a,o)=>a+o.l.n,0)}}
function lineHtml(l,k){const it=itOf(l),cols=pg.colorsOf(it);
  return `<div style="border:1px solid var(--bd);border-radius:12px;padding:8px;margin-top:8px;background:var(--card)">
  <div style="display:flex;align-items:center;gap:6px"><div class="grow nm" style="font-size:14px">${esc(it.name)}${it.code?` <span class="mut" style="font-weight:400">كود ${esc(it.code)}</span>`:''}</div><button class="btn g" data-plus="${k}" style="padding:3px 11px;font-size:15px;font-weight:700">+</button><button class="btn r" data-x="${k}" style="padding:3px 9px;font-size:12px">×</button></div>
  <div class="row" style="gap:6px;padding:6px 0;border:0"><select class="sz" data-k="${k}" style="flex:1 1 0;min-width:0;font-size:12px;padding:4px 4px">${it.sizes.map((x,j)=>`<option value="${j}" ${j===l.i?'selected':''} ${x.q<1?'disabled':''}>${esc(pg.szT(x))}</option>`).join('')}</select>${cols.length>1?`<select class="cs" data-k="${k}" style="flex:1 1 0;min-width:0;font-size:12px;padding:4px 4px">${cols.map(c=>`<option value="${esc(c)}" ${c===l.c?'selected':''} ${it.sizes[l.i].cq&&pg.avail(it,l.i,c)<1?'disabled':''}>${esc(c)}</option>`).join('')}</select>`:''}<input class="qn" data-k="${k}" type="number" inputmode="numeric" min="1" value="${l.n}" style="flex:0 0 44px;width:44px;font-size:13px;padding:4px 3px;text-align:center"></div>
  <div class="pr3"><label style="min-width:0;margin:0;font-size:12px;white-space:nowrap">سعر القطعة<input class="lp" data-k="${k}" type="number" inputmode="decimal" placeholder="${lpOf(it,l)}" value="${esc(l.p)}" style="font-size:13px;padding:4px 3px"></label><label style="min-width:0;margin:0;font-size:12px;white-space:nowrap">خصم %<input class="ldp" data-k="${k}" type="number" inputmode="decimal" min="0" max="100" placeholder="0" value="${dv(it,l).pct}" style="font-size:13px;padding:4px 3px"></label><label style="min-width:0;margin:0;font-size:12px;white-space:nowrap">خصم (ج)<input class="lda" data-k="${k}" type="number" inputmode="decimal" min="0" placeholder="0" value="${dv(it,l).amt}" style="font-size:13px;padding:4px 3px"></label></div>
  <div style="display:flex;align-items:center;font-size:13px;margin-top:6px"><span class="mut">الأصلي ${N(lpOf(it,l))} ج</span><span class="grow"></span><span class="lt" data-k="${k}" style="text-align:end"></span></div></div>`}
function refresh(){
  const c=calc(),al=alloc(c),lt=ord.map(()=>0);al.forEach(e=>{const k=ord.indexOf(e.l);if(k>=0)lt[k]+=e.cents});
  document.querySelectorAll('.lt').forEach(s=>{const k=+s.dataset.k,l=ord[k],it=itOf(l);if(!it)return;const t=lt[k]/100,d=lpOf(it,l)*l.n-t;s.innerHTML=`<b>${N(t)} ج</b>${d>0.004?`<div class="dis" style="font-size:11px">خصم ${N(d)} ج</div>`:d<-0.004?`<div class="dis" style="font-size:11px">زيادة ${N(-d)} ج</div>`:''}`});
  const sp=pg.$('#sp');if(ordAuto||!c.free.length){sp.value=c.T;ordT=String(c.T)}sp.disabled=!c.free.length&&c.L.length>0;
  const op=pg.$('#odp');if(op){op.disabled=sp.disabled;if(document.activeElement!==op)op.value=c.orig>0&&c.T<c.orig?r2((c.orig-c.T)/c.orig*100):''}
  const bad=c.free.length&&c.T-c.fixedSum<0,d=c.orig-c.T;
  if(ordPay==='split'&&pg.$('#spc')){const w=Math.max(0,+ordSW||0),cs=r2(c.T-w),a=pg.$('#spc'),n=pg.$('#spn');if(document.activeElement!==a)a.value=ordSW===''?'':cs;if(n)n.innerHTML=w>c.T+0.004?'<span style="color:var(--red)">مبلغ المحفظة أكبر من إجمالي الأوردر</span>':'المجموع '+N(c.T)+' ج • كاش '+N(cs)+' + محفظة '+N(w)}
  pg.$('#pcn').textContent='• '+c.pieces+' قطعة';pg.$('#df').innerHTML=`<div>الأصلي: <b>${N(c.orig)} ج</b></div><div>${d>=0?'الخصم':'زيادة'}: <b class="dis">${N(Math.abs(d))} ج</b></div>`;pg.$('#dw').innerHTML=bad?'<div style="color:var(--red);margin-top:4px;font-size:13px">السعر الكلي أقل من أسعار القطع المحددة</div>':''}
function drawOrder(){
  const y0=pg.ytop('#oa'),sp0=pg.$('#sp');if(sp0&&!ordAuto&&!sp0.disabled)ordT=sp0.value;
  ord=ord.filter(l=>itOf(l));
  pg.sheet(`<div class="nm" style="font-size:16px">أوردر جديد</div>
  ${ord.map((l,k)=>lineHtml(l,k)).join('')||'<div class="empty" style="padding:20px">لسه مفيش قطع في الأوردر</div>'}
  <div style="display:flex;gap:8px;margin-top:10px"><button class="btn g grow" id="oa" style="font-size:13px;padding:8px">+ إضافة قطعة</button>${ord.length?'<button class="btn r" id="oc" style="font-size:13px;padding:8px">تفريغ</button>':''}</div>
  <div style="display:flex;align-items:center;margin-top:12px"><label class="grow" style="margin:0">السعر الكلي للأوردر <b id="pcn" style="color:var(--tx);margin-inline-start:6px"></b></label>${!ordAuto?'<button class="btn g" id="oau" style="font-size:11px;padding:3px 8px">حسب الأسعار</button>':''}</div>
  <div style="display:flex;align-items:flex-end;gap:8px;margin-top:4px"><input id="sp" type="number" inputmode="decimal" style="padding:6px 8px;font-size:15px;width:104px;flex:0 0 104px" value="${esc(ordT)}"><label style="flex:0 0 64px;margin:0;font-size:12px;white-space:nowrap;display:flex;flex-direction:column;gap:4px">خصم %<input id="odp" type="number" inputmode="decimal" min="0" max="100" placeholder="0" style="padding:6px 4px;font-size:15px;width:100%;box-sizing:border-box;text-align:center;margin:0"></label><div id="df" style="font-size:12px;line-height:1.5;min-width:0;flex:1 1 0"></div></div>
  <div id="dw"></div>
  <label>طريقة الدفع</label><div class="chips" style="gap:8px;overflow:visible"><button class="chip ${ordPay==='cash'?'on':''}" data-pay="cash" style="padding:12px 22px;font-size:16px">كاش</button><button class="chip ${ordPay==='wallet'?'on':''}" data-pay="wallet" style="padding:12px 22px;font-size:16px">محفظة إلكترونية</button><button class="chip ${ordPay==='split'?'on':''}" data-pay="split" style="padding:12px 22px;font-size:16px">مقسّم</button></div>
  ${ordPay==='split'?`<div style="display:flex;gap:8px;margin-top:8px"><label style="flex:1 1 0;min-width:0;margin:0;font-size:13px">كاش (ج)<input id="spc" type="number" inputmode="decimal" min="0" placeholder="0" style="margin-top:4px"></label><label style="flex:1 1 0;min-width:0;margin:0;font-size:13px">محفظة (ج)<input id="spw" type="number" inputmode="decimal" min="0" placeholder="0" value="${esc(ordSW)}" style="margin-top:4px"></label></div><div id="spn" class="sub" style="margin-top:4px;min-height:18px"></div>`:''}
  <div style="display:flex;gap:8px;margin-top:4px"><label style="flex:1 1 0;min-width:0;margin:0;font-size:13px">اسم العميل<input id="cn" value="${esc(ordCust.n)}" style="margin-top:4px"></label><label style="flex:1 1 0;min-width:0;margin:0;font-size:13px">رقم العميل<input id="cp" type="text" inputmode="numeric" maxlength="11" pattern="[0-9]*" value="${esc(ordCust.p)}" style="margin-top:4px"></label></div>
  <button class="btn" id="ok" style="margin-top:14px;width:100%">تأكيد البيع</button>`,()=>pg.close(),1);
  pg.anch(y0,'#oa');
  document.querySelectorAll('.sz').forEach(s=>s.onchange=()=>{const l=ord[+s.dataset.k],it=itOf(l),j=+s.value,cols=pg.colorsOf(it);l.i=j;const cc=cols.find(c=>pg.avail(it,j,c)>0);if(cols.length&&pg.avail(it,j,l.c)<1&&cc)l.c=cc;l.n=Math.min(l.n,pg.avail(it,j,l.c))||1;drawOrder()});
  document.querySelectorAll('.cs').forEach(s=>s.onchange=()=>{const l=ord[+s.dataset.k],it=itOf(l);l.c=s.value;l.n=Math.min(l.n,pg.avail(it,l.i,l.c))||1;drawOrder()});
  document.querySelectorAll('.qn').forEach(i=>{i.oninput=()=>{const l=ord[+i.dataset.k];l.n=Math.max(1,Math.floor(+i.value)||1);refresh()};i.onchange=()=>{const l=ord[+i.dataset.k],mx=pg.avail(itOf(l),l.i,l.c);if(l.n>mx){pg.toast('المتاح '+mx+' بس');l.n=Math.max(1,mx)}i.value=l.n;refresh()}});
  const fillD=k=>{const l=ord[k],it=itOf(l),d=dv(it,l),a=document.querySelector('.ldp[data-k="'+k+'"]'),b=document.querySelector('.lda[data-k="'+k+'"]');if(a&&document.activeElement!==a)a.value=d.pct;if(b&&document.activeElement!==b)b.value=d.amt};
  const setP=(k,v)=>{const l=ord[k],lp=document.querySelector('.lp[data-k="'+k+'"]');l.p=v===''?'':String(r2(v));if(lp&&document.activeElement!==lp)lp.value=l.p;fillD(k);refresh()};
  document.querySelectorAll('.lp').forEach(i=>i.oninput=()=>{const k=+i.dataset.k;ord[k].p=i.value;fillD(k);refresh()});
  document.querySelectorAll('.ldp').forEach(i=>i.oninput=()=>{const k=+i.dataset.k,o=lpOf(itOf(ord[k]),ord[k]);if(i.value==='')return setP(k,'');const pc=Math.min(100,Math.max(0,+i.value||0));setP(k,o*(1-pc/100))});
  document.querySelectorAll('.lda').forEach(i=>i.oninput=()=>{const k=+i.dataset.k,o=lpOf(itOf(ord[k]),ord[k]);if(i.value==='')return setP(k,'');const am=Math.min(o,Math.max(0,+i.value||0));setP(k,o-am)});
  document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{ord.splice(+b.dataset.x,1);drawOrder()});
  document.querySelectorAll('[data-plus]').forEach(b=>b.onclick=()=>{const l=ord[+b.dataset.plus];if(l)chooseVar(l.id,null,drawOrder,undefined,true)});
  pg.$('#oa').onclick=pickItem;
  if(pg.$('#oc'))pg.$('#oc').onclick=()=>{ord=[];ordAuto=true;ordT='';drawOrder()};
  if(pg.$('#oau'))pg.$('#oau').onclick=()=>{ordAuto=true;drawOrder()};
  pg.$('#sp').oninput=()=>{ordAuto=false;ordT=pg.$('#sp').value;refresh()};
  pg.$('#odp').oninput=()=>{const v=pg.$('#odp').value;if(v===''){ordAuto=true;ordT='';return refresh()}
    const pc=Math.min(100,Math.max(0,+v||0)),T=r2(calc().orig*(1-pc/100));ordAuto=false;ordT=String(T);pg.$('#sp').value=ordT;refresh()};
  pg.$('#ok').onclick=confirmOrder;
  document.querySelectorAll('[data-pay]').forEach(b=>b.onclick=()=>{const was=ordPay;ordPay=b.dataset.pay;if(was==='split'||ordPay==='split')drawOrder();else document.querySelectorAll('[data-pay]').forEach(x=>x.classList.toggle('on',x===b))});
  if(pg.$('#spw')){pg.$('#spw').oninput=()=>{ordSW=pg.$('#spw').value;refresh()};pg.$('#spc').oninput=()=>{const T=calc().T,cv=Math.max(0,+pg.$('#spc').value||0);ordSW=pg.$('#spc').value===''?'':String(r2(Math.max(0,T-cv)));pg.$('#spw').value=ordSW;refresh()}}
  pg.$('#cn').oninput=e=>{ordCust.n=e.target.value};pg.$('#cp').oninput=e=>{const v=e.target.value.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g,'').slice(0,11);if(v!==e.target.value)e.target.value=v;ordCust.p=v};
  refresh();
}
async function confirmOrder(){
  if(!pg.openDay()){pg.autoClose();return pg.toast('اليوم مقفول، افتح يوم جديد')}
  if(!ord.length)return pg.toast('ضيف قطعة الأول');
  const c=calc();if(c.free.length&&c.T-c.fixedSum<0)return pg.toast('السعر الكلي أقل من أسعار القطع المحددة');if(!(c.T>=0))return pg.toast('اكتب السعر');
  const need=new Map();
  for(const l of ord){const it=itOf(l);if(!it)return pg.toast('قطعة اتحذفت');const x=it.sizes[l.i];if(!x)return pg.toast('مقاس مش موجود');
    const k1=l.id+'|'+l.i;need.set(k1,(need.get(k1)||0)+l.n);
    if(x.cq&&x.cq.some(e=>e.c===l.c)){const k2=k1+'|'+l.c;need.set(k2,(need.get(k2)||0)+l.n)}}
  for(const l of ord){const it=itOf(l),x=it.sizes[l.i];
    if(need.get(l.id+'|'+l.i)>x.q)return pg.toast('العدد أكبر من المتاح: '+it.name+' '+x.s);
    if(x.cq&&x.cq.some(e=>e.c===l.c)&&need.get(l.id+'|'+l.i+'|'+l.c)>pg.cqGet(x,l.c))return pg.toast('العدد أكبر من المتاح من '+l.c+': '+it.name)}
  let W=0;if(ordPay==='split'){W=r2(+ordSW||0);if(!(W>0&&W<c.T))return pg.toast('اكتب مبلغ المحفظة (أقل من إجمالي الأوردر)')}
  pg.$('#ok').disabled=true;
  const al=alloc(c),oid=uid('o'),ts=Date.now(),snap={ord,ordAuto,ordT,pay:ordPay,w:ordSW,cust:ordCust},px={pay:ordPay,...(ordCust.n.trim()?{cname:ordCust.n.trim()}:{}),...(ordCust.p.trim()?{cphone:ordCust.p.trim()}:{})},rs=ord.map(l=>{const x=itOf(l).sizes[l.i];return{itemId:l.id,size:x.s,st:x.t,color:l.c,d:-l.n}});
  const totC=al.reduce((t,e)=>t+e.cents,0);let remC=Math.round(W*100);const walA=al.map((e,n)=>{if(!W)return 0;const v=n===al.length-1?remC:Math.min(remC,Math.round(Math.round(W*100)*e.cents/(totC||1)));remC-=v;return v/100});
  ord=[];ordAuto=true;ordT='';ordPay='cash';ordSW='';ordCust={n:'',p:''};pg.close();pg.toast('جاري حفظ الأوردر…');
  try{const writes=al.map((e,n)=>{const x=e.it.sizes[e.l.i];return pg.db().collection('sales').doc(uid('s')).set({itemId:e.it.id,name:e.it.name,color:e.l.c||e.it.color||'',code:e.it.code||'',size:x.s,st:x.t||'size',list:lpOf(e.it,e.l),price:e.cents/100,...cstO(e.it),oid,ts:ts+n,...px,...(px.pay==='split'?{wal:walA[n]}:{})})});
  await Promise.all([...writes,pg.restock(rs)]);pg.toast('اتباع '+al.length+' قطعة بإجمالي '+N(c.T)+' ج')}
  catch(e){ord=snap.ord;ordAuto=snap.ordAuto;ordT=snap.ordT;ordPay=snap.pay;ordSW=snap.w;ordCust=snap.cust;pg.toast('الأوردر ماتحفظش، افتحه وجرب تاني');pg.render()}}

  return {
    addLine, sellForm2, chooseVar, openOrder, pickItem, calc, lineHtml, refresh, drawOrder, confirmOrder,
    getOrd: () => ord,
    setOrd: (v: any[]) => { ord = v },
    getOrdT: () => ordT,
    setOrdT: (v: string) => { ordT = v },
    getOrdAuto: () => ordAuto,
    setOrdAuto: (v: boolean) => { ordAuto = v },
    getOrdPay: () => ordPay,
    setOrdPay: (v: string) => { ordPay = v },
  };
}
