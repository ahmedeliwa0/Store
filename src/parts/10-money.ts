function ask(msg,ok,fn){sheet(`<div class="nm" style="font-size:17px;line-height:1.6">${esc(msg)}</div><div style="display:flex;gap:8px;margin-top:16px"><button class="btn r grow" id="yes">${esc(ok)}</button><button class="btn g grow" id="no">رجوع</button></div>`);
  $('#no').onclick=close;$('#yes').onclick=async()=>{$('#yes').disabled=true;try{await fn();close()}catch(e){toast('فشل، جرب تاني');$('#yes').disabled=false}}}
const walOf=(x,a)=>x.pay==='wallet'?a:(x.pay==='split'&&+x.price>0?Math.round(a*(+x.wal||0)/x.price*100)/100:0);
const payTot=(S,RT)=>{const rf=x=>+x.refund||0,w=S.reduce((t,x)=>t+walOf(x,x.price),0)-RT.reduce((t,x)=>t+walOf(x,rf(x)),0),all=S.reduce((t,x)=>t+x.price,0)-RT.reduce((t,x)=>t+rf(x),0);return{wallet:Math.round(w*100)/100,cash:Math.round((all-w)*100)/100}};
const payLbl=a=>{const p=a[0].pay;if(p==='wallet')return'محفظة إلكترونية';if(p==='split'){const w=a.reduce((t,x)=>t+(+x.wal||0),0),t=a.reduce((t,x)=>t+(+x.price||0),0);return'مقسّم: كاش '+N(t-w)+' + محفظة '+N(w)}return'كاش'};
const tlab=t=>t==='age'?'عمر':t==='both'?'مقاس وعمر':'مقاس';
const bothP=(a,b)=>[a&&'مقاس '+a,b&&'عمر '+b].filter(Boolean).join(' • ');
const szS=(t,s)=>{if(t!=='both')return tlab(t)+' '+s;s=String(s);const k=s.lastIndexOf(' / ');return k<0?'مقاس وعمر '+s:bothP(s.slice(0,k),s.slice(k+3))};
const hasAB=x=>x.t==='both'&&(x.a!=null||x.b!=null);
const szT=x=>hasAB(x)?bothP(x.a,x.b):szS(x.t,x.s);
const szH=x=>hasAB(x)?[x.a&&`<span class="mut">مقاس</span> <b>${esc(x.a)}</b>`,x.b&&`<span class="mut">عمر</span> <b>${esc(x.b)}</b>`].filter(Boolean).join(' <span class="mut">•</span> '):x.t==='both'?`<span class="mut">${esc(szS(x.t,x.s))}</span>`:`<span class="mut">${tlab(x.t)}</span> <b>${esc(x.s)}</b>`;
const cpS=x=>{const o={...x};if(x.cq)o.cq=x.cq.map(e=>({...e}));return o};
const cqGet=(x,c)=>{const e=(x.cq||[]).find(e=>e.c===c);return e?e.q:0};
const cqAdd=(x,c,d)=>{x.cq=x.cq||[];const e=x.cq.find(e=>e.c===c);if(e)e.q=Math.max(0,e.q+d);else x.cq.push({c,q:Math.max(0,d)})};
function avail(it,i,c){const x=it.sizes[i];if(!x)return 0;return x.cq&&x.cq.some(e=>e.c===c)?cqGet(x,c):x.q}
function rowData(r){const cq=[...r.querySelectorAll('.cqi')].map(i=>{const pv=r.querySelector('.cqp[data-c="'+i.dataset.c+'"]'),o={c:i.dataset.c,q:Math.max(0,+i.value||0)};if(pv&&pv.value!==''&&+pv.value>=0)o.pr=+pv.value;return o}),sq=r.querySelector('.sq');
  const t=r.querySelector('.st').value,ss=r.querySelector('.ss'),sa=r.querySelector('.sa'),sb=r.querySelector('.sb');
  const a=sa?sa.value:(ss?ss.value:''),b=sb?sb.value:'';
  const o={s:t==='both'?[a.trim(),b.trim()].filter(Boolean).join(' / '):(sa?(a||b):a),t,q:cq.length?cq.reduce((x,e)=>x+e.q,0):(+(sq&&sq.value)||0)};
  if(t==='both'){o.a=a;o.b=b}if(cq.length)o.cq=cq;const sp=r.querySelector('.spr');if(sp&&sp.value!==''&&+sp.value>=0)o.pr=+sp.value;return o}
function saveSz(x,SC){const o={s:x.s.trim(),t:x.t||'size'};if(x.t==='both'){o.a=(x.a||'').trim();o.b=(x.b||'').trim()}
  if(SC.length){o.cq=SC.map((c,i)=>{const cur=x.cq?x.cq.find(e=>e.c===c):null,e2={c,q:Math.max(0,cur?cur.q:(i?0:+x.q||0))};if(cur&&cur.pr!=null&&cur.pr!=='')e2.pr=+cur.pr;return e2});o.q=o.cq.reduce((a,e)=>a+e.q,0)}else o.q=Math.max(0,+x.q||0);if(x.pr!=null&&x.pr!==''&&!isNaN(+x.pr)&&+x.pr>=0)o.pr=+x.pr;return o}
function coverH(l){if(!l.length)return '<div class="ph">بدون صورة</div>';if(l.length===1)return `<img class="ph" src="${esc(l[0])}" alt="">`;
  const sh=l.slice(0,4),c=sh.length===2?2:2,more=l.length-4;
  return `<div class="ph" style="position:relative;display:grid;grid-template-columns:repeat(${c},minmax(0,1fr));grid-auto-rows:1fr;gap:2px;overflow:hidden;background:var(--bd)">${sh.map((u,i)=>`<img src="${esc(u)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;min-height:0;${sh.length===3&&i===0?'grid-row:span 2;':''}">`).join('')}${more>0?`<span style="position:absolute;bottom:4px;inset-inline-start:4px;background:rgba(0,0,0,.65);color:#fff;border-radius:9px;padding:1px 7px;font-size:12px;font-weight:700">+${more}</span>`:''}</div>`}
function photosOf(it){return it.photos&&it.photos.length?it.photos:(it.photo?[it.photo]:[])}
function gal(it){const p=photosOf(it);if(!p.length)return '';
  if(p.length===1)return `<img class="ph" style="border-radius:12px;max-height:300px" src="${esc(p[0])}" alt="">`;
  return `<div style="position:relative"><div class="gal" id="gal">${p.map(u=>`<img src="${esc(u)}" alt="">`).join('')}</div><div id="gcn" style="direction:ltr;unicode-bidi:isolate;position:absolute;bottom:8px;left:8px;background:#000a;color:#fff;border-radius:10px;padding:2px 10px;font-size:13px">1 / ${p.length}</div><button class="btn g" id="gnx" style="position:absolute;top:45%;left:6px;padding:6px 14px;opacity:.85">‹</button><button class="btn g" id="gpv" style="position:absolute;top:45%;right:6px;padding:6px 14px;opacity:.85">›</button></div>`}
function initGal(){const g=$('#gal');if(!g)return;const n=g.children.length,dir=getComputedStyle(g).direction==='rtl'?-1:1;
  const cur=()=>Math.round(Math.abs(g.scrollLeft)/(g.clientWidth+8));
  const go=i=>g.scrollTo({left:dir*Math.max(0,Math.min(n-1,i))*(g.clientWidth+8),behavior:'smooth'});
  g.onscroll=()=>{$('#gcn').textContent=(Math.min(n-1,cur())+1)+' / '+n};
  $('#gnx').onclick=()=>go(cur()+1);$('#gpv').onclick=()=>go(cur()-1)}
function colorsOf(it){return ((it&&it.color)||'').split(/[,،\/]|\sو\s/).map(x=>x.trim()).filter(Boolean)}
function colSel(s){const it=items.find(x=>x.id===s.itemId);let cols=colorsOf(it);const own=colorsOf(s);if(own.length===1&&!cols.includes(own[0]))cols.push(own[0]);if(!cols.length)cols=own;if(cols.length<2&&cols[0]===s.color)return '';
  return `<label>لون القطعة اللي اترجعت</label><select id="rc">${cols.includes(s.color)?'':'<option value="">اختار اللون</option>'}${cols.map(c=>`<option ${c===s.color?'selected':''}>${esc(c)}</option>`).join('')}</select>`}
async function restock(adjs){const ps=[],by=new Map();adjs.forEach(a=>{if(!by.has(a.itemId))by.set(a.itemId,[]);by.get(a.itemId).push(a)});
  for(const [iid,list] of by){const it=items.find(x=>x.id===iid);if(!it)continue;const sz=it.sizes.map(cpS);
    list.forEach(a=>{const j=sz.findIndex(x=>x.s===a.size);
      if(j>=0){sz[j].q=Math.max(0,sz[j].q+a.d);if(sz[j].cq&&sz[j].cq.some(e=>e.c===a.color))cqAdd(sz[j],a.color,a.d)}
      else if(a.d>0)sz.push({s:a.size,t:a.st||'size',q:a.d})});
    ps.push(db.collection('items').doc(iid).update({sizes:sz}))}
  await Promise.all(ps)}
const splitC=(total,n)=>{const c=Math.round(total*100),b=Math.floor(c/n),r=c-b*n;return Array.from({length:n},(_,i)=>(b+(i<r?1:0))/100)};
function lineGroups(units){const L=new Map();units.forEach(x=>{const k=[x.itemId,x.color,x.size].join('|');if(!L.has(k))L.set(k,{units:[]});L.get(k).units.push(x)});return[...L.values()]}
function lineLabel(x){return esc(szS(x.st,x.size)+(x.color?' • '+x.color:''))}
function retOrder(key){
  const units=sales.filter(x=>okey(x)===key&&!x.ret).sort((a,b)=>a.ts-b.ts);if(!units.length)return toast('مفيش قطع للمرتجع');
  const lines=lineGroups(units);lines.forEach(o=>{o.n=0;o.auto=true;o.ref=0});if(lines.length===1)lines[0].n=1;
  sheet(`<div class="nm" style="font-size:17px">مرتجع أوردر ${NUMS.get(key)||''}</div>${lines.map((o,i)=>`<div style="border:1px solid var(--bd);border-radius:12px;padding:8px;margin-top:8px;background:var(--card)"><div class="nm" style="font-size:14px">${esc(o.units[0].name)}</div><div class="sub">${lineLabel(o.units[0])} • متاح للمرتجع ${o.units.length}</div>
   <div style="display:flex;align-items:center;gap:8px;margin-top:6px;font-size:13px"><span class="mut">العدد</span><input class="rn" data-i="${i}" type="number" inputmode="numeric" min="0" value="${o.n}" style="width:60px;padding:6px;text-align:center"><span class="mut">المبلغ</span><input class="rr" data-i="${i}" type="number" inputmode="decimal" readonly tabindex="-1" style="width:100px;padding:6px"></div></div>`).join('')}
  <div id="rtt" style="margin-top:10px;font-weight:700"></div>
  <button class="btn" id="rok" style="margin-top:12px;width:100%">تأكيد المرتجع</button>`);
  const upd=()=>{let T=0;lines.forEach((o,i)=>{if(o.auto)o.ref=o.units.slice(0,o.n).reduce((a,x)=>a+x.price,0);const r=document.querySelector('.rr[data-i="'+i+'"]');if(r&&document.activeElement!==r)r.value=o.n?Math.round(o.ref*100)/100:'';T+=o.n?+o.ref||0:0});$('#rtt').textContent='إجمالي المرتجع: '+N(T)+' ج'};
  document.querySelectorAll('.rn').forEach(i=>{i.oninput=()=>{const o=lines[+i.dataset.i];o.n=Math.max(0,Math.min(o.units.length,Math.floor(+i.value)||0));upd()};i.onchange=()=>{i.value=lines[+i.dataset.i].n;upd()}});
  document.querySelectorAll('.rr').forEach(i=>i.oninput=()=>{const o=lines[+i.dataset.i];o.auto=false;o.ref=+i.value||0;upd()});
  upd();
  $('#rok').onclick=async()=>{const sel=lines.filter(o=>o.n>0);if(!sel.length)return toast('اختار عدد القطع');$('#rok').disabled=true;
    try{const ts=Date.now(),ws=[],adj=[];let T=0;
      sel.forEach(o=>{const us=o.units.slice(0,o.n),rf=splitC(o.ref,us.length);T+=o.ref;us.forEach((x,k)=>ws.push(db.collection('sales').doc(x.id).update({ret:ts,refund:rf[k]})));adj.push({itemId:o.units[0].itemId,size:o.units[0].size,st:o.units[0].st,color:o.units[0].color,d:o.n})});
      await Promise.all(ws);await restock(adj);editSales=false;close();toast('اتسجل المرتجع وخُصم '+N(T)+' ج')}
    catch(e){toast('فشل، جرب تاني');$('#rok').disabled=false}};
}
/* ===== استبدال أوردر ===== */
let EX=null;
const exPrice=(o,it)=>o.np!==''&&+o.np>=0?+o.np:lpOf(it,{i:o.ni});
const exOk=o=>o.mode==='same'||o.picked;
function exDef(o){const it=items.find(x=>x.id===o.nid);if(!it){o.ni=-1;return}
  if(o.ni<0||!it.sizes[o.ni]||it.sizes[o.ni].q<1)o.ni=it.sizes.findIndex(x=>x.q>0);
  if(o.ni<0){o.nc='';return}
  const cols=colorsOf(it);if(!cols.length)o.nc='';else if(!(cols.includes(o.nc)&&avail(it,o.ni,o.nc)>0))o.nc=cols.find(c=>avail(it,o.ni,c)>0)||cols[0]}
function exOrder(key){
  if(!openDay()){autoClose();return noDay()}
  const units=sales.filter(x=>okey(x)===key&&!x.ret).sort((a,b)=>a.ts-b.ts);if(!units.length)return toast('مفيش قطع للاستبدال');
  const lines=lineGroups(units);lines.forEach(o=>{o.n=0;o.nid=o.units[0].itemId;o.ni=-1;o.nc='';o.np='';o.mode='same';o.picked=false});
  if(lines.length===1&&lines[0].units.length===1)lines[0].n=1;
  EX={key,lines};drawEx()}
function exCalc(){let back=0,add=0;EX.lines.forEach(o=>{if(!o.n)return;back+=o.units.slice(0,o.n).reduce((a,x)=>a+x.price,0);const it=items.find(x=>x.id===o.nid);if(it&&o.ni>=0&&exOk(o))add+=exPrice(o,it)*o.n});return{back,add,d:add-back}}
function exSumUi(){const c=exCalc(),el=$('#exs');if(!el)return;
  el.innerHTML=`<div class="sum" style="margin-top:12px"><div class="sc ro">مرتجع<b>${N(c.back)} ج</b></div><div class="sc bl">الجديد<b>${N(c.add)} ج</b></div></div><div style="margin-top:10px;font-weight:800;font-size:16px;color:${c.d>0?'var(--amb)':c.d<0?'var(--ok)':'var(--tx)'}">${c.d>0?'العميل يدفع '+N(c.d)+' ج':c.d<0?'ترجّع للعميل '+N(-c.d)+' ج':'مفيش فرق في السعر'}</div>`}
function exLine(o,i){
  const u=o.units[0],it=items.find(x=>x.id===o.nid),cols=it?colorsOf(it):[];
  let h=`<div style="border:1px solid var(--bd);border-radius:12px;padding:8px;margin-top:8px;background:var(--card)"><div class="nm" style="font-size:14px">${esc(u.name)}</div><div class="sub">${lineLabel(u)} • متاح ${o.units.length} • ${N(u.price)} ج</div>
  <div style="display:flex;align-items:center;gap:8px;margin-top:6px;font-size:13px"><span class="mut">العدد</span><input class="xn" data-i="${i}" type="number" inputmode="numeric" min="0" value="${o.n}" style="width:60px;padding:6px;text-align:center"><button class="btn g" data-xall="${i}" style="font-size:12px;padding:5px 10px">الكل</button></div>`;
  if(o.n>0){
    h+=`<div class="chips" style="gap:8px;overflow:visible;margin-top:8px"><button class="chip ${o.mode==='same'?'on':''}" data-xm="${i}|same">نفس القطعة</button><button class="chip ${o.mode==='other'?'on':''}" data-xm="${i}|other">قطعة تانية من المحل</button></div>`;
    if(o.mode==='other')h+=`<button class="btn g" data-xp="${i}" style="width:100%;margin-top:8px;font-size:13px">${o.picked&&it?esc(it.name):'اختار قطعة من المحل'}</button>`;
    if(exOk(o)&&it){
      if(o.ni<0)h+='<div class="sub" style="color:var(--red);margin-top:8px">القطعة دي خلصت</div>';
      else h+=`<div class="row" style="gap:6px;padding:8px 0 4px;border:0"><select class="xs" data-i="${i}" style="flex:1 1 0;min-width:0;font-size:13px;padding:6px 4px">${it.sizes.map((x,j)=>x.q>0?`<option value="${j}" ${j===o.ni?'selected':''}>${esc(szT(x))} (${x.q})</option>`:'').join('')}</select>${cols.length>1?`<select class="xc" data-i="${i}" style="flex:1 1 0;min-width:0;font-size:13px;padding:6px 4px">${cols.map(c=>`<option value="${esc(c)}" ${c===o.nc?'selected':''} ${avail(it,o.ni,c)<1?'disabled':''}>${esc(c)}</option>`).join('')}</select>`:''}</div>
      <label style="margin:0;font-size:12px">سعر القطعة الجديدة (الأصلي ${N(lpOf(it,{i:o.ni}))} ج)<input class="xpr" data-i="${i}" type="number" inputmode="decimal" placeholder="${lpOf(it,{i:o.ni})}" value="${esc(o.np)}" style="margin-top:4px"></label>`}}
  return h+'</div>'}
function drawEx(){
  const s0=$('.sh')?$('.sh').scrollTop:0;
  EX.lines.forEach(o=>{if(o.n>0&&exOk(o))exDef(o)});
  sheet(`<div class="nm" style="font-size:17px">استبدال أوردر ${NUMS.get(EX.key)||''}</div><div class="sub">اختار القطع اللي هتتبدل، وبعدين القطعة الجديدة لكل واحدة</div>
  ${EX.lines.map((o,i)=>exLine(o,i)).join('')}<div id="exs"></div>
  <button class="btn" id="exok" style="margin-top:12px;width:100%">تأكيد الاستبدال</button>`,close,1);
  const L=i=>EX.lines[+i];
  document.querySelectorAll('.xn').forEach(e=>{e.onchange=()=>{const o=L(e.dataset.i);o.n=Math.max(0,Math.min(o.units.length,Math.floor(+e.value)||0));drawEx()}});
  document.querySelectorAll('[data-xall]').forEach(b=>b.onclick=()=>{const o=L(b.dataset.xall);o.n=o.units.length;drawEx()});
  document.querySelectorAll('[data-xm]').forEach(b=>b.onclick=()=>{const [i,m]=b.dataset.xm.split('|'),o=L(i);if(o.mode===m)return;o.mode=m;o.picked=false;o.nid=o.units[0].itemId;o.ni=-1;o.nc='';o.np='';drawEx()});
  document.querySelectorAll('[data-xp]').forEach(b=>b.onclick=()=>exPick(+b.dataset.xp));
  document.querySelectorAll('.xs').forEach(e=>e.onchange=()=>{const o=L(e.dataset.i);o.ni=+e.value;o.nc='';o.np='';drawEx()});
  document.querySelectorAll('.xc').forEach(e=>e.onchange=()=>{const o=L(e.dataset.i);o.nc=e.value;drawEx()});
  document.querySelectorAll('.xpr').forEach(e=>e.oninput=()=>{L(e.dataset.i).np=e.value;exSumUi()});
  $("#exok").onclick=exConfirm;exSumUi();
  const sh=$('.sh');if(sh)sh.scrollTop=s0}
function exPick(i){
  const o=EX.lines[i];
  sheet(`<div class="nm" style="font-size:16px">اختار القطعة الجديدة</div><div style="display:flex;gap:8px;margin-top:8px"><input id="pq" placeholder="ابحث بالاسم أو الكود أو اللون…" style="flex:1 1 0;min-width:0"><button class="btn g" id="psc2" aria-label="مسح باركود" style="padding:10px 12px">📷</button></div><div id="pl"></div>`,()=>drawEx(),1);
  $('#psc2').onclick=()=>scanSheet(code=>{const it=items.find(x=>normCode(x.code).toLowerCase()===normCode(code).toLowerCase());
    if(!it)return toast('مفيش قطعة بالكود ده');if(!tot(it))return toast('القطعة دي خلصت');
    o.nid=it.id;o.ni=-1;o.nc='';o.np='';o.picked=true;o.mode='other';drawEx()},'مسح قطعة الاستبدال');
  const fill=()=>{const t=norm($('#pq').value),l=items.filter(x=>!t||norm([x.name,x.color,x.code,x.cat].join(' ')).includes(t));
    $('#pl').innerHTML=l.map(x=>`<div class="row" data-pk="${x.id}" style="cursor:pointer;opacity:${tot(x)?1:.4}">${photosOf(x)[0]?`<img src="${esc(photosOf(x)[0])}" style="width:44px;height:44px;object-fit:cover;border-radius:8px" alt="">`:''}<div class="grow"><div class="nm" style="font-size:14px">${esc(x.name)}</div><div class="sub">${esc([x.color,x.code&&'كود '+x.code].filter(Boolean).join(' • '))}</div></div><div class="pr">${N(x.price)}</div><span class="mut">${tot(x)}</span></div>`).join('')||'<div class="empty">مفيش نتائج</div>';
    document.querySelectorAll('#pl [data-pk]').forEach(r=>r.onclick=()=>{const it=items.find(x=>x.id===r.dataset.pk);if(!it||!tot(it))return toast('القطعة دي خلصت');o.nid=it.id;o.ni=-1;o.nc='';o.np='';o.picked=true;o.mode='other';drawEx()})};
  $('#pq').oninput=fill;fill()}
async function exConfirm(){
  if(!openDay()){autoClose();return toast('اليوم مقفول، افتح يوم جديد')}
  const sel=EX.lines.filter(o=>o.n>0);if(!sel.length)return toast('اختار القطع اللي هتتبدل');
  const need=new Map();
  for(const o of sel){if(!exOk(o))return toast('اختار القطعة الجديدة');const it=items.find(x=>x.id===o.nid);if(!it||o.ni<0)return toast('القطعة الجديدة خلصت');
    const x=it.sizes[o.ni],u=o.units[0];
    if(it.id===u.itemId&&x.s===u.size&&(o.nc||'')===(u.color||''))return toast('اختار مقاس أو لون مختلف عن القطعة القديمة');
    if(!(exPrice(o,it)>=0))return toast('اكتب السعر');
    const k=it.id+'|'+o.ni+'|'+o.nc;need.set(k,(need.get(k)||0)+o.n)}
  for(const [k,n] of need){const [id,i,c]=k.split('|'),it=items.find(x=>x.id===id);if(n>avail(it,+i,c))return toast('العدد أكبر من المتاح: '+it.name)}
  const c=exCalc();$('#exok').disabled=true;
  try{const ts=Date.now(),u0=sel[0].units[0],oid=u0.oid||uid('o'),px={pay:u0.pay||'cash',...(u0.cname?{cname:u0.cname}:{}),...(u0.cphone?{cphone:u0.cphone}:{})},olds=[],news=[],adj=[];let k=0;
    sel.forEach(o=>{const it=items.find(x=>x.id===o.nid),x=it.sizes[o.ni],p=exPrice(o,it),u=o.units[0];
      o.units.slice(0,o.n).forEach(y=>olds.push(y));
      adj.push({itemId:u.itemId,size:u.size,st:u.st,color:u.color,d:o.n},{itemId:it.id,size:x.s,st:x.t,color:o.nc,d:-o.n});
      for(let j=0;j<o.n;j++)news.push({id:uid('s'),data:{itemId:it.id,name:it.name,color:o.nc||it.color||'',code:it.code||'',size:x.s,st:x.t||'size',list:lpOf(it,{i:o.ni}),price:p,...cstO(it),oid,ts:ts+(++k),exch:1,...px}})});
    if(px.pay==='split'){const sp=olds.reduce((t,y)=>t+(+y.price||0),0),sw=olds.reduce((t,y)=>t+(+y.wal||0),0),rt=sp>0?sw/sp:0;news.forEach(n=>{n.data.wal=Math.round(n.data.price*rt*100)/100})}
    await Promise.all([...olds.map(y=>db.collection('sales').doc(y.id).update({ret:ts,refund:y.price,exch:1})),...news.map(n=>db.collection('sales').doc(n.id).set(n.data))]);
    await restock(adj);editSales=false;close();
    toast(c.d>0?'اتسجل الاستبدال • العميل يدفع '+N(c.d)+' ج':c.d<0?'اتسجل الاستبدال • ترجّع للعميل '+N(-c.d)+' ج':'اتسجل الاستبدال بدون فرق سعر',async()=>{await restock(adj.map(a=>({...a,d:-a.d})));await Promise.all([...news.map(n=>db.collection('sales').doc(n.id).delete()),...olds.map(y=>db.collection('sales').doc(y.id).update({ret:0,refund:0,exch:0}))])})}
  catch(e){toast('فشل، جرب تاني');const b=$('#exok');if(b)b.disabled=false}}
function retEdit(key){
  const units=sales.filter(x=>okey(x)===key&&x.ret).sort((a,b)=>a.ts-b.ts);if(!units.length)return close();
  const lines=lineGroups(units);
  sheet(`<div class="nm" style="font-size:17px">تعديل مرتجع أوردر ${NUMS.get(key)||''}</div>
  ${lines.map((o,i)=>`<div style="border:1px solid var(--bd);border-radius:12px;padding:8px;margin-top:8px;background:var(--card)"><div class="nm" style="font-size:14px">${esc(o.units[0].name)} <span class="pr">×${o.units.length}</span></div><div class="sub">${lineLabel(o.units[0])} • ${dy(o.units[0].ret)}</div>
   <div style="display:flex;align-items:center;gap:8px;margin-top:6px;font-size:13px"><span class="mut">المبلغ الكلي</span><input class="rr" data-i="${i}" type="number" inputmode="decimal" readonly tabindex="-1" value="${Math.round(o.units.reduce((a,x)=>a+(+x.refund||0),0)*100)/100}" style="width:100px;padding:6px"><span class="grow"></span><button class="btn r" data-cu="${i}" style="font-size:12px;padding:6px 10px">إلغاء المرتجع</button></div></div>`).join('')}
  <button class="btn" id="rs" style="display:none">حفظ المبالغ</button>`);
  $('#rs').onclick=async()=>{try{const ws=[];lines.forEach((o,i)=>{const v=document.querySelector('.rr[data-i="'+i+'"]').value;if(v===''||!(+v>=0))throw new Error('x');const rf=splitC(+v,o.units.length);o.units.forEach((x,k)=>ws.push(db.collection('sales').doc(x.id).update({refund:rf[k]})))});await Promise.all(ws);editSales=false;close();toast('اتعدلت المبالغ')}catch(e){toast('اكتب المبالغ صح')}};
  document.querySelectorAll('[data-cu]').forEach(b=>b.onclick=()=>{const o=lines[+b.dataset.cu];ask('تلغي مرتجع الصنف ده؟ القطع هتتخصم من المخزن تاني.','أيوه، إلغاء المرتجع',async()=>{
    await restock([{itemId:o.units[0].itemId,size:o.units[0].size,st:o.units[0].st,color:o.units[0].color,d:-o.units.length}]);
    await Promise.all(o.units.map(x=>db.collection('sales').doc(x.id).update({ret:0,refund:0})));editSales=false;toast('اتلغى المرتجع')})});
}
function cancelOrder(key){
  if(ROLE!=='admin')return toast('إلغاء الأوردر للمسؤول بس — استخدم "مرتجع"');
  const mem=sales.filter(x=>okey(x)===key);if(!mem.length)return;
  ask('تلغي الأوردر كله وترجع القطع للمخزن؟ (القطع اللي اترجعت منه هتتمسح من السجل كمان)','أيوه، إلغاء الأوردر',async()=>{
    const snap=mem.map(x=>{const {id,...r}=x;return[id,r]}),adj=mem.filter(x=>!x.ret).map(x=>({itemId:x.itemId,size:x.size,st:x.st,color:x.color,d:1}));
    await restock(adj);
    await Promise.all(snap.map(([id])=>db.collection('sales').doc(id).delete()));editSales=false;
    toast('اتلغى الأوردر',async()=>{await restock(adj.map(a=>({...a,d:-1})));await Promise.all(snap.map(([id,r])=>db.collection('sales').doc(id).set(r)))})})}

/* =====================================================================
   v3 — إضافات (كلها جوّه نفس الملف ونفس السكريبت)
   ===================================================================== */

