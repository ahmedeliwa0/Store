function dragTile(t,onDrop){
  let timer=null,sx=0,sy=0,act=false,cl=null,over=null,cw=0,chh=0;
  const clean=()=>{clearTimeout(timer);if(cl){cl.remove();cl=null}if(over){over.style.outline='';over=null}t.style.opacity='';act=false;window.__drag=0};
  t.addEventListener('touchstart',e=>{if(e.touches.length!==1)return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;act=false;clearTimeout(timer);
    timer=setTimeout(()=>{act=true;window.__drag=1;hap(15);const r=t.getBoundingClientRect();cw=r.width;chh=r.height;cl=t.cloneNode(true);
      cl.style.cssText='position:fixed;z-index:60;pointer-events:none;margin:0;width:'+cw+'px;left:'+r.left+'px;top:'+r.top+'px;opacity:.93;transform:scale(1.06);box-shadow:0 14px 32px rgba(0,0,0,.5)';
      document.body.appendChild(cl);t.style.opacity='.3'},220)},{passive:true});
  t.addEventListener('touchmove',e=>{const p=e.touches[0];
    if(!act){if(Math.hypot(p.clientX-sx,p.clientY-sy)>9)clearTimeout(timer);return}
    if(e.cancelable)e.preventDefault();
    cl.style.left=(p.clientX-cw/2)+'px';cl.style.top=(p.clientY-chh/2)+'px';
    if(p.clientY<150)window.scrollBy(0,-12);else if(p.clientY>innerHeight-90)window.scrollBy(0,12);
    const el=document.elementFromPoint(p.clientX,p.clientY),tg=el&&el.closest?el.closest('[data-s]'):null,nt=tg&&tg!==t?tg:null;
    if(nt!==over){if(over)over.style.outline='';over=nt;if(over){over.style.outline='3px solid var(--ac)';over.style.outlineOffset='-3px';hap(6)}}},{passive:false});
  t.addEventListener('touchend',e=>{if(!act){clean();return}if(e.cancelable)e.preventDefault();const tg=over;clean();if(tg)onDrop(t.dataset.s,tg.dataset.s)},{passive:false});
  t.addEventListener('touchcancel',clean)}
async function stkMerge(a,b){const s=stk.find(x=>x.id===a),t=stk.find(x=>x.id===b);if(!s||!t||a===b)return;
  if(s.item)return toast('القطعة دي ليها تفاصيل، افتحها وانقلها للمعرض الأول');
  if(s.code)return toast('القطعة دي ليها كود وعدد، مينفعش تتجمع');
  const old=photosOf(t),np=[...old,...photosOf(s)],{id:_,...sd}=s;
  try{await db.collection('stock').doc(b).update({photo:np[0],photos:np});await db.collection('stock').doc(a).delete();
    toast('اتجمّعوا ('+np.length+' صور)',async()=>{await db.collection('stock').doc(a).set(sd);await db.collection('stock').doc(b).update({photo:old[0]||'',photos:old})})}
  catch(e){toast('فشل، جرب تاني')}}
async function stkDelIds(ids){if(ROLE==='staff')return toast('مش مسموح للموظف');
  const snap=ids.map(id=>stk.find(x=>x.id===id)).filter(Boolean).map(x=>{const {id,...d}=x;return[id,d]});
  await Promise.all(snap.map(([id])=>db.collection('stock').doc(id).delete()));
  toast('اتحذف '+snap.length+(snap.length===1?' مربع':' مربعات'),()=>Promise.all(snap.map(([id,d])=>db.collection('stock').doc(id).set(d))))}
function stkEditMenu(){
  sheet(`<div class="nm" style="font-size:18px">تعديل المخزن</div>
  <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">
  <button class="btn g" id="m1" style="padding:14px;font-size:16px;text-align:start">ترتيب الصور وتجميعها<br><small class="mut" style="font-weight:400">اسحب مربع فوق مربع، أو افتح مربع وانقل صوره</small></button>
  <button class="btn g" id="m2" style="padding:14px;font-size:16px;text-align:start">اختيار وحذف<br><small class="mut" style="font-weight:400">حدد القطع اللي عايز تحذفها</small></button>
  <button class="btn r" id="m3" style="padding:14px;font-size:16px;text-align:start">حذف كل المخزن<br><small style="font-weight:400">${stk.length} مربع</small></button></div>
  <button class="btn g" id="m0" style="margin-top:12px;width:100%">إغلاق</button>`);
  $('#m0').onclick=close;
  $('#m1').onclick=()=>{close();stkMode='org';stkSel.clear();renderStock()};
  $('#m2').onclick=()=>{close();stkMode='del';stkSel.clear();renderStock()};
  $('#m3').onclick=()=>ask('تمسح كل المخزن ('+stk.length+' مربع)؟ هيظهر زر تراجع لثواني بعد المسح.','أيوه، امسح الكل',()=>stkDelIds(stk.map(x=>x.id)))}
async function boxMove(x,idxs,mode,tg){
  const ph=photosOf(x),picked=idxs.map(i=>ph[i]),rest=ph.filter((_,i)=>!idxs.includes(i));
  if(!rest.length&&x.item){toast('القطعة دي ليها تفاصيل، سيب فيها صورة واحدة على الأقل');return false}
  const {id:xid,...xd}=x,created=[],t=Date.now();let tOld=null;
  try{
    if(mode==='new'){const k=uid('k');created.push(k);await db.collection('stock').doc(k).set({photo:picked[0],photos:picked,note:'',ts:t})}
    else if(mode==='each')await Promise.all(picked.map((p,j)=>{const k=uid('k');created.push(k);return db.collection('stock').doc(k).set({photo:p,photos:[p],note:'',ts:t+j})}));
    else if(mode==='to'){tOld=photosOf(tg);const np=[...tOld,...picked];await db.collection('stock').doc(tg.id).update({photo:np[0],photos:np})}
    if(rest.length)await db.collection('stock').doc(xid).update({photo:rest[0],photos:rest});else await db.collection('stock').doc(xid).delete();
    toast(mode==='del'?'اتحذفت '+picked.length+(picked.length===1?' صورة':' صور'):'اتنقلت '+picked.length+(picked.length===1?' صورة':' صور'),async()=>{
      await db.collection('stock').doc(xid).set(xd);await Promise.all(created.map(k=>db.collection('stock').doc(k).delete()));
      if(tOld)await db.collection('stock').doc(tg.id).update({photo:tOld[0]||'',photos:tOld})});
    return true}catch(e){toast('فشل، جرب تاني');return false}}
function boxOpen(id,sel){const x=stk.find(i=>i.id===id);if(!x)return close();const ph=photosOf(x);sel=sel||new Set();const ns=sel.size;
  sheet(`<div class="nm" style="font-size:18px">${esc((x.item&&x.item.name)||x.note||'مربع')} (${ph.length} ${ph.length===1?'صورة':'صور'})</div><div class="sub" style="margin-top:2px">اضغط على الصور اللي عايزها وبعدين اختار</div>
  <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">${ph.map((u,i)=>`<div data-bi="${i}" style="position:relative;aspect-ratio:1;border-radius:10px;overflow:hidden;outline:${sel.has(i)?'3px solid var(--ac)':'0'};outline-offset:-3px"><img src="${esc(u)}" alt="" draggable="false" style="width:100%;height:100%;object-fit:cover;display:block;${sel.has(i)?'opacity:.65':''}">${sel.has(i)?'<span style="position:absolute;top:6px;inset-inline-start:6px;width:24px;height:24px;border-radius:50%;background:var(--ac);color:var(--acx);display:flex;align-items:center;justify-content:center;font-weight:700">✓</span>':''}</div>`).join('')}</div>
  <div style="display:flex;flex-direction:column;gap:8px;margin-top:14px">
  ${ph.length>1?`<button class="btn g" id="bnw" ${ns?'':'disabled'}>مربع جديد بالصور المختارة${ns?' ('+ns+')':''}</button>`:''}
  ${ns>1&&ph.length>1?`<button class="btn g" id="beh">كل صورة في مربع لوحدها</button>`:''}
  <button class="btn g" id="bmv" ${ns?'':'disabled'}>نقل لمربع تاني…</button>
  <button class="btn r" id="bdl" ${ns?'':'disabled'}>حذف الصور المختارة</button></div>`);
  document.querySelectorAll('[data-bi]').forEach(d=>d.onclick=()=>{const i=+d.dataset.bi;sel.has(i)?sel.delete(i):sel.add(i);boxOpen(id,sel)});
  const run=async(mode,tg)=>{const ok=await boxMove(x,[...sel].sort((a,b)=>a-b),mode,tg);if(ok)close()};
  if($('#bnw'))$('#bnw').onclick=()=>run('new');if($('#beh'))$('#beh').onclick=()=>run('each');
  $('#bdl').onclick=()=>run('del');$('#bmv').onclick=()=>boxPick(x,sel)}
function boxPick(x,sel){const others=stk.filter(o=>o.id!==x.id);
  sheet(`<div class="nm" style="font-size:18px">انقل ${sel.size} ${sel.size===1?'صورة':'صور'} لأنهي مربع؟</div>
  ${others.length?`<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">${others.map(o=>`<div class="card" data-tg="${o.id}">${coverH(photosOf(o))}</div>`).join('')}</div>`:'<div class="empty">مفيش مربعات تانية. استخدم "مربع جديد بالصور المختارة".</div>'}`,()=>boxOpen(x.id,sel));
  document.querySelectorAll('[data-tg]').forEach(c=>c.onclick=async()=>{const tg=stk.find(o=>o.id===c.dataset.tg);if(!tg)return;const ok=await boxMove(x,[...sel].sort((a,b)=>a-b),'to',tg);if(ok)close()})}
const normCode=s=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\s+/g,' ').trim();
function stkCover(x){const ph=photosOf(x);
  if(!ph.length&&x.code&&!x.item)return `<div class="ph" style="aspect-ratio:3/2;flex-direction:column;line-height:1.15"><b style="font-size:34px;color:var(--ac);font-variant-numeric:tabular-nums">${+x.qty||1}</b><span>قطعة</span></div>`;
  return coverH(ph)}
function stkBody(x){const code=x.code||(x.item&&x.item.code)||'',nm=(x.item&&x.item.name)||x.note||'',co=x.code&&!x.item&&!photosOf(x).length;
  return `<div class="b">${nm||!code?`<div class="nm">${esc(nm||'بدون اسم')}</div>`:''}${x.item?`<div class="sub">${N(x.item.price)} ج • ${tot(x.item)} قطعة</div>`:(x.code&&!co&&(+x.qty||1)>1?`<div class="sub">${+x.qty} قطعة</div>`:'')}${code?`<div style="direction:ltr;text-align:left;unicode-bidi:isolate;font-weight:700;font-size:${co?16:14}px;margin-top:${nm?4:0}px">${esc(code)}</div>`:''}</div>`}
function kcBind(){const inp=$('#kc'),kq=$('#kq'),btn=$('#kca'),st=$('#kcs');if(!inp||!btn||!kq)return;let cnt=0;
  const go=async()=>{const code=normCode(inp.value);if(!code){inp.focus();return}
    const add=Math.min(100000,Math.max(1,Math.floor(+normCode(kq.value))||1));inp.value='';kq.value='';inp.focus();const k=code.toLowerCase(),ex=stk.find(s=>s.code&&String(s.code).toLowerCase()===k);
    try{let n=add;
      if(ex){n=(+ex.qty||1)+add;await db.collection('stock').doc(ex.id).update({qty:n})}
      else await db.collection('stock').doc(uid('k')).set({code,qty:add,photo:'',photos:[],note:'',ts:Date.now()});
      cnt+=add;hap(10);st.style.color=ex?'var(--amb)':'var(--ac)';
      st.textContent=(ex?'اتكرر الكود ':'كود جديد ')+(ex?ex.code:code)+' • العدد '+n+' • اتسجل '+cnt+' قطعة'}
    catch(e){st.style.color='var(--red)';st.textContent='الحفظ فشل، جرب تاني'}};
  btn.onclick=go;inp.onkeydown=kq.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}}}
function kcRow(x){return `<div class="row" style="margin-top:6px"><div class="grow"><div class="sub">الكود</div><b style="direction:ltr;unicode-bidi:isolate;display:inline-block">${esc(x.code)}</b></div><button class="btn g" id="kdn" style="padding:6px 14px;font-size:18px">−</button><input id="kq" type="number" inputmode="numeric" enterkeyhint="done" min="1" value="${+x.qty||1}" style="width:76px;flex:0 0 76px;min-width:0;text-align:center;font-size:18px;font-weight:700;padding:6px 4px"><button class="btn g" id="kup" style="padding:6px 14px;font-size:18px">+</button></div>`}
function kcShowBind(id){const up=$('#kup'),dn=$('#kdn');if(!up||!dn)return;
  const set=async d=>{const x=stk.find(i=>i.id===id);if(!x)return;const c=+x.qty||1,n=Math.max(1,c+d);if(n===c)return;hap(8);
    try{await db.collection('stock').doc(id).update({qty:n});stkShow(id)}catch(e){toast('فشل، جرب تاني')}};
  const qi=$('#kq');if(qi){const go=async()=>{const x=stk.find(i=>i.id===id);if(!x)return;const c=+x.qty||1,n=Math.max(1,Math.floor(+qi.value)||c);if(n===c){qi.value=c;return}hap(8);try{await db.collection('stock').doc(id).update({qty:n});stkShow(id)}catch(e){toast('فشل، جرب تاني')}};qi.onblur=go;qi.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();qi.blur()}};qi.onfocus=()=>{qi.placeholder=qi.value;qi.value=''}}
  up.onclick=()=>set(1);dn.onclick=()=>set(-1)}
function renderStock(){
  const m=stkMode,n=stk.length;
  const cardH=x=>{const on=stkSel.has(x.id),np=photosOf(x).length;
    return `<div class="card" data-s="${x.id}" style="${m==='del'&&on?'outline:3px solid var(--red);outline-offset:-3px;':''}">${stkCover(x)}${m==='del'?`<span style="position:absolute;top:8px;inset-inline-start:8px;width:26px;height:26px;border-radius:50%;border:2px solid #fff;background:${on?'var(--red)':'rgba(0,0,0,.4)'};color:#fff;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700">${on?'✓':''}</span>`:''}${m==='org'&&np>1?`<span style="position:absolute;top:8px;inset-inline-start:8px;background:var(--ac);color:var(--acx);border-radius:10px;padding:1px 8px;font-size:12px;font-weight:700">${np} صور</span>`:''}${stkBody(x)}</div>`};
  const top=!m?(n?`<div style="display:flex;margin-bottom:10px"><button class="btn g" id="sedit" style="padding:7px 14px;font-size:13px;border-radius:18px">تعديل المخزن</button></div>`:''):`<div class="sub" style="margin-bottom:10px">${m==='del'?'اضغط على القطع اللي عايز تحذفها':'اضغط ضغطة طويلة على مربع واسحبه فوق مربع تاني علشان يتجمعوا. واضغط على أي مربع لفتحه ونقل صوره.'}</div>`;
  const bar=m==='del'?`<div class="mbar"><span class="grow" style="font-size:14px">${stkSel.size} مختار</span><button class="btn g" id="sall" style="padding:7px 12px;font-size:13px">${stkSel.size===n?'إلغاء التحديد':'تحديد الكل'}</button><button class="btn r" id="sdelsel" style="padding:7px 14px;font-size:13px" ${stkSel.size?'':'disabled'}>حذف</button><button class="btn" id="sdone" style="padding:7px 14px;font-size:13px">تم</button></div>`
    :m==='org'?`<div class="mbar"><span class="grow" style="font-size:14px">وضع الترتيب</span><button class="btn" id="sdone" style="padding:7px 18px;font-size:13px">تم</button></div>`
    :`<button class="fab" id="addS">+ إضافة${stkDraft&&stkDraft.items.length?' ('+stkDraft.items.length+')':''}</button>`;
  const gh=n?stk.map(cardH).join(''):`<div class="empty" style="grid-column:1/-1">${ready?'المخزون فاضي. دوس "+ إضافة".':'جاري التحميل…'}</div>`;
  const bindCard=c=>{const id=c.dataset.s;c.onclick=()=>{if(m==='del'){stkSel.has(id)?stkSel.delete(id):stkSel.add(id);renderStock()}else if(m==='org')boxOpen(id);else stkShow(id)};if(m==='org')dragTile(c,stkMerge)};
  const shell=top+'\u0001'+bar,vw=$('#view'),g0=vw.querySelector('#sgrid');
  if(g0&&stkShell===shell){const tmp=document.createElement('div');tmp.innerHTML=gh;morphGrid(g0,tmp,'s',bindCard)}
  else{vw.innerHTML=`${top}<div class="grid" id="sgrid">${gh}</div>${bar}`;stkShell=shell;vw.querySelectorAll('#sgrid>[data-s]').forEach(e=>{e._h=e.outerHTML;bindCard(e)})}
  const done=()=>{stkMode=null;stkSel.clear();renderStock()};
  if($('#sedit'))$('#sedit').onclick=stkEditMenu;
  if($('#sdone'))$('#sdone').onclick=done;
  if($('#addS'))$('#addS').onclick=stkAdd;
  if($('#sall'))$('#sall').onclick=()=>{if(stkSel.size===stk.length)stkSel.clear();else stk.forEach(x=>stkSel.add(x.id));renderStock()};
  if($('#sdelsel'))$('#sdelsel').onclick=async()=>{const ids=[...stkSel];if(!ids.length)return;$('#sdelsel').disabled=true;
    try{await stkDelIds(ids);stkSel.clear();stkMode=null;renderStock()}catch(e){toast('الحذف فشل، جرب تاني');renderStock()}};
}
async function toStock(it){const {id,photo,photos,...rest}=it;
  await db.collection('stock').doc(uid('k')).set({photo:photosOf(it)[0]||'',photos:photosOf(it),note:it.name,ts:Date.now(),itemId:id,item:rest});
  await db.collection('items').doc(id).delete()}
let stkDraft=null,stkQ=Promise.resolve();
const dSrc=e=>e.d||e.u;
function normG(G,n){const seen=new Set,out=[];(G||[]).forEach(l=>{const m=l.filter(i=>i<n&&!seen.has(i));m.forEach(i=>seen.add(i));if(m.length)out.push(m)});for(let i=0;i<n;i++)if(!seen.has(i))out.push([i]);return out}
function dProg(){const D=stkDraft;if(!D)return;const n=D.items.length,dn=D.items.filter(e=>e.d||e.err).length;
  document.querySelectorAll('.dprog').forEach(el=>{el.textContent=dn<n?'جاري تجهيز الصور في الخلفية ('+dn+' من '+n+')…':'الصور جاهزة ✓'})}
function draftAdd(files){if(!stkDraft)stkDraft={items:[],G:null,mode:null,cam:false};
  files.forEach(f=>{const e={u:URL.createObjectURL(f),d:null,err:false};
    e.p=stkQ=stkQ.then(()=>photoNew(f)).then(d=>{e.d=d}).catch(()=>{e.err=true}).then(dProg);stkDraft.items.push(e)})}
function draftClear(){if(stkDraft)stkDraft.items.forEach(e=>{try{URL.revokeObjectURL(e.u)}catch(x){}});stkDraft=null}
async function draftSave(groups){const items=stkDraft.items;await Promise.all(items.map(e=>e.p));
  const docs=groups.map(l=>l.map(i=>items[i]).filter(e=>e&&e.d)).filter(l=>l.length),total=groups.reduce((a,l)=>a+l.length,0),ok=docs.reduce((a,l)=>a+l.length,0),t=Date.now();
  await Promise.all(docs.map((l,j)=>db.collection('stock').doc(uid('k')).set({photo:l[0].d,photos:l.map(e=>e.d),note:'',ts:t+j})));
  return{boxes:docs.length,photos:ok,bad:total-ok}}
function draftSingle(){close();toast('جاري حفظ الصورة…');draftSave([[0]]).then(r=>{draftClear();toast(r.photos?'اتضافت صورة':'الصورة فشلت')}).catch(()=>toast('الحفظ فشل، افتح إضافة وكمّل'))}
function stkAdd(){
  const D=stkDraft,n=D?D.items.length:0,ls='position:relative;margin:0;text-align:center;font-size:16px;color:var(--tx)',is='position:absolute;inset:0;opacity:0;width:100%;height:100%';
  sheet(`<div class="nm" style="font-size:18px">إضافة للمخزون</div>
  <label>إضافة بالكود</label><div style="display:flex;gap:8px"><input id="kc" placeholder="اكتب الكود واضغط إضافة" autocomplete="off" autocapitalize="off" style="flex:1 1 0;min-width:0;width:auto"><input id="kq" type="text" inputmode="numeric" placeholder="العدد" aria-label="العدد (اختياري)" autocomplete="off" style="flex:0 0 68px;width:68px;min-width:0;text-align:center;padding:6px 4px"><button class="btn g" id="ksc" aria-label="مسح كود" style="padding:10px 12px">📷</button><button class="btn" id="kca" style="padding:10px 22px;white-space:nowrap">إضافة</button></div><div id="kcs" class="sub" style="margin:6px 0 4px;min-height:20px"></div>
  ${n?`<div style="display:flex;gap:8px;margin-top:12px"><button class="btn grow" id="sres" style="padding:12px">كمّل الصور اللي اخترتها (${n})</button><button class="btn r" id="sdis" style="padding:12px">مسح</button></div><div class="sub dprog" style="margin-top:6px"></div>`:''}
  <div style="display:flex;gap:8px;margin-top:12px"><label class="btn g grow" style="${ls}">${ic('image')}من المعرض<input id="sf" type="file" accept="image/*" multiple style="${is}"></label><label class="btn g grow" style="${ls}">${ic('cam')}تصوير<input id="sf2" type="file" accept="image/*" capture="environment" style="${is}"></label></div>
  <button class="btn g" id="sn2" style="margin-top:10px;width:100%">+ قطعة بتفاصيلها (اسم، سعر، ألوان، مقاسات)</button><button class="btn g" id="sc" style="margin-top:14px;width:100%">إغلاق</button>`);
  dProg();
  $('#sc').onclick=close;kcBind();if($('#ksc'))$('#ksc').onclick=()=>scanSheet(c=>{const i=$('#kc');if(i)i.value=c;const b=$('#kca');if(b)b.click()},'مسح كود الإضافة');$('#sn2').onclick=()=>{ed={id:null,name:'',code:'',cat:'',color:'',price:'',photos:[],sizes:[{s:'',q:1}],stockId:uid('k'),stockNew:true};drawEd()};
  if($('#sres'))$('#sres').onclick=()=>{D.cam&&D.items.length?stkCam():stkGroup()};
  if($('#sdis'))$('#sdis').onclick=()=>{draftClear();stkAdd()};
  const go=cam=>e=>{const fs=[...e.target.files];e.target.value='';if(!fs.length)return;draftAdd(fs);const d=stkDraft;
    if(cam){d.cam=true;stkCam();return}
    if(d.items.length===1){draftSingle();return}
    d.cam=false;stkGroup()};
  $('#sf').onchange=go(false);$('#sf2').onchange=go(true);
}
function stkCam(){const D=stkDraft;if(!D||!D.items.length)return stkAdd();const ps=D.items;D.cam=true;
  const ls='position:relative;margin:12px 0 0;text-align:center;font-size:16px;color:var(--tx);padding:14px',is='position:absolute;inset:0;opacity:0;width:100%;height:100%';
  sheet(`<div class="nm" style="font-size:18px">صور متصوّرة (${ps.length})</div><div class="sub dprog" style="margin-top:4px"></div>
  <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">${ps.map((e,i)=>`<div style="position:relative"><img src="${esc(dSrc(e))}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px"><b data-cx="${i}" style="position:absolute;top:4px;inset-inline-end:4px;background:var(--red);color:#fff;border-radius:50%;width:24px;height:24px;text-align:center;line-height:24px;font-size:15px">×</b></div>`).join('')}</div>
  <label class="btn g" style="${ls}">${ic('cam')}صورة تانية<input id="cf" type="file" accept="image/*" capture="environment" style="${is}"></label>
  <button class="btn" id="cdn" style="margin-top:10px;width:100%;padding:14px;font-size:16px">${ps.length>1?'تم، كمّل':'حفظ'}</button>`,()=>stkAdd());
  dProg();
  $('#cf').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;draftAdd([f]);stkCam()};
  document.querySelectorAll('[data-cx]').forEach(b=>b.onclick=()=>{const r=ps.splice(+b.dataset.cx,1)[0];try{URL.revokeObjectURL(r.u)}catch(x){}D.G=null;ps.length?stkCam():(draftClear(),stkAdd())});
  $('#cdn').onclick=()=>{if(ps.length>1){D.cam=false;return stkGroup()}draftSingle()}}
function stkGroup(){const D=stkDraft;if(!D||!D.items.length)return stkAdd();const ps=D.items;let mode=D.mode,G=normG(D.G,ps.length);
  const setMode=m=>{mode=m;G=m==='all'?[ps.map((_,i)=>i)]:ps.map((_,i)=>[i]);draw()};
  const tile=(l,k)=>{const n=l.length,wide=mode==='all'&&n>1,cols=wide?3:(n<=1?1:n<=4?2:3),shown=l.slice(0,9);
    const imgs=shown.map(i=>`<img src="${esc(dSrc(ps[i]))}" alt="" draggable="false" style="width:100%;${wide?'aspect-ratio:1;':'height:100%;'}object-fit:cover;display:block;min-height:0">`).join('');
    return `<div class="gt" data-k="${k}" style="position:relative;${wide?'grid-column:1/-1;':'aspect-ratio:1;'}border-radius:12px;overflow:hidden;border:2px solid ${n>1?'var(--ac)':'var(--bd)'};background:var(--card)">
      <div style="${wide?'':'position:absolute;inset:0;'}display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));grid-auto-rows:${wide?'auto':'1fr'};gap:2px">${imgs}</div>
      ${n>1?`<span style="position:absolute;bottom:5px;inset-inline-start:5px;background:var(--ac);color:var(--acx);border-radius:10px;padding:1px 8px;font-size:12px;font-weight:700">${n} صور</span>`:''}
      ${n>1&&mode==='custom'?`<button class="btn r" data-sp="${k}" style="position:absolute;top:5px;inset-inline-end:5px;padding:2px 10px;font-size:12px">فك</button>`:''}</div>`};
  const draw=()=>{
    D.mode=mode;D.G=G;D.cam=false;const sc=$('.sh')?$('.sh').scrollTop:0;
    const cs='padding:13px 12px;font-size:15px;border-radius:14px;width:100%;text-align:start;white-space:normal;line-height:1.4';
    sheet(`<div class="nm" style="font-size:18px">${ps.length} صور، تحب تضيفهم إزاي؟</div><div class="sub dprog" style="margin-top:4px"></div>
    <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">
    <button class="chip ${mode==='sep'?'on':''}" data-m="sep" style="${cs}">كل صورة لوحدها<br><small class="mut">${ps.length} مربعات منفصلة في المخزون</small></button>
    <button class="chip ${mode==='all'?'on':''}" data-m="all" style="${cs}">كلهم في مربع واحد<br><small class="mut">مربع واحد فيه ${ps.length} صور</small></button>
    <button class="chip ${mode==='custom'?'on':''}" data-m="custom" style="${cs}">أنا أختار<br><small class="mut">اسحب صورة وسيبها فوق صورة تانية علشان يتجمعوا</small></button></div>
    ${mode==='custom'?`<div class="sub" style="margin-top:12px">اضغط على الصورة ثانية واحدة وسيبها تتحرك، واسحبها فوق الصورة اللي عايزها معاها وسيبها. الزر «فك» بيفصل المجموعة.</div>`:''}
    <div id="gg" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">${G.map((l,k)=>tile(l,k)).join('')}</div>
    <button class="btn" id="gok" style="margin-top:16px;width:100%;padding:14px;font-size:16px" ${mode?'':'disabled'}>${mode?'حفظ ('+G.length+(G.length===1?' مربع':' مربعات')+')':'اختار الأول'}</button>`,()=>stkAdd());
    const s2=$('.sh');if(s2)s2.scrollTop=sc;dProg();
    document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
    document.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{const k=+b.dataset.sp;G.splice(k,1,...G[k].map(i=>[i]));hap(10);draw()});
    if(mode==='custom')document.querySelectorAll('.gt').forEach(t=>{
      let timer=null,sx=0,sy=0,act=false,cl=null,over=null,cw=0,chh=0;const k=+t.dataset.k;
      const clean=()=>{clearTimeout(timer);if(cl){cl.remove();cl=null}if(over){over.style.outline='';over=null}t.style.opacity='';act=false};
      t.addEventListener('touchstart',e=>{if(e.target.closest('[data-sp]'))return;e.stopPropagation();if(e.touches.length!==1)return;
        sx=e.touches[0].clientX;sy=e.touches[0].clientY;act=false;clearTimeout(timer);
        timer=setTimeout(()=>{act=true;hap(15);const r=t.getBoundingClientRect();cw=r.width;chh=r.height;cl=t.cloneNode(true);
          cl.style.cssText='position:fixed;z-index:60;pointer-events:none;margin:0;width:'+cw+'px;height:'+chh+'px;left:'+r.left+'px;top:'+r.top+'px;opacity:.93;transform:scale(1.08);box-shadow:0 14px 32px rgba(0,0,0,.5)';
          document.body.appendChild(cl);t.style.opacity='.3'},170)},{passive:true});
      t.addEventListener('touchmove',e=>{const p=e.touches[0];
        if(!act){if(Math.hypot(p.clientX-sx,p.clientY-sy)>9)clearTimeout(timer);return}
        if(e.cancelable)e.preventDefault();e.stopPropagation();
        cl.style.left=(p.clientX-cw/2)+'px';cl.style.top=(p.clientY-chh/2)+'px';
        const sh=$('.sh');if(sh){const b=sh.getBoundingClientRect();if(p.clientY<b.top+70)sh.scrollTop-=10;else if(p.clientY>b.bottom-70)sh.scrollTop+=10}
        const el=document.elementFromPoint(p.clientX,p.clientY),tg=el&&el.closest?el.closest('.gt'):null,nt=tg&&tg!==t?tg:null;
        if(nt!==over){if(over)over.style.outline='';over=nt;if(over){over.style.outline='3px solid var(--ac)';over.style.outlineOffset='2px';hap(6)}}},{passive:false});
      const end=e=>{if(!act){clean();return}e.stopPropagation();const tg=over;clean();
        if(tg){const to=+tg.dataset.k;if(to!==k&&G[to]&&G[k]){G[to]=[...G[to],...G[k]];G.splice(k,1);hap([10,30,10]);draw()}}};
      t.addEventListener('touchend',end);t.addEventListener('touchcancel',clean)});
    $('#gok').onclick=async()=>{if(!mode)return;const b=$('#gok');b.disabled=true;
      if(D.items.some(e=>!e.d&&!e.err))b.textContent='مستني تجهيز الصور…';
      try{const r=await draftSave(G);draftClear();toast(r.photos?'اتضافت '+r.photos+' صور في '+r.boxes+(r.boxes===1?' مربع':' مربعات')+(r.bad?' (فشلت '+r.bad+')':''):'الصور فشلت');close()}
      catch(e){toast('الحفظ فشل، جرب تاني');b.disabled=false;draw()}}};
  draw()}
function stkShow(id){const x=stk.find(i=>i.id===id);if(!x)return close();const it=x.item;
  sheet(`${gal(x)}
  ${it?`<div class="row"><div class="grow"><div class="nm" style="font-size:18px">${esc(it.name)}</div><div class="sub">${esc([it.cat,it.color,it.code&&'كود '+it.code].filter(Boolean).join(' • '))}</div></div><div class="pr" style="font-size:18px">${N(it.price)} ج</div></div>
  ${it.loc||it.grp?`<div class="sub" style="margin:6px 0;font-weight:600">${[it.loc&&'القسم '+it.loc,it.grp&&grpName(it.grp)].filter(Boolean).join(' • ')}</div>`:''}
  ${(it.sizes||[]).map(s=>`<div class="row"><div class="grow">${szH(s)}${szPr(it,s)}${s.cq?`<div class="sub">${s.cq.map(e=>esc(e.c)+' '+e.q).join(' • ')}</div>`:''}</div><span class="q" style="min-width:64px;white-space:nowrap">${s.q} <small style="font-weight:400">قطعة</small></span></div>`).join('')}`:`${x.code?kcRow(x):''}<div class="sub" style="margin:10px 0">${esc(x.note||(x.code?'':'لسه مفيش تفاصيل للقطعة دي'))}</div>`}
  <div style="display:flex;gap:8px;margin-top:14px"><button class="btn grow" id="sm">نقل للمعرض</button><button class="btn g grow" id="se">${it?'تعديل التفاصيل':'إضافة التفاصيل'}</button></div>
  <div style="display:flex;gap:8px;margin-top:10px"><button class="btn g grow" id="sx">إغلاق</button><button class="btn r" id="sd">حذف</button></div>`);
  initGal();$('#sx').onclick=close;kcShowBind(id);
  const phs=x.photos&&x.photos.length?x.photos:(x.photo?[x.photo]:[]);
  $('#se').onclick=()=>{ed={...(it?JSON.parse(JSON.stringify(it)):{name:x.note||'',code:x.code||'',cat:'',color:'',price:'',sizes:[{s:'',q:+x.qty||1}]}),id:null,photos:[...phs],stockId:id};drawEd()};
  $('#sd').onclick=()=>ask('تحذف القطعة دي من المخزون؟','أيوه، احذف',()=>delDoc('stock',id));
  $('#sm').onclick=()=>{if(it){ed={...JSON.parse(JSON.stringify(it)),id:null,restoreId:x.itemId,photos:[...phs],fromStock:id}}else ed={id:null,name:x.note||'',code:x.code||'',cat:'',color:'',price:'',photos:[...phs],sizes:[{s:'',q:+x.qty||1}],fromStock:id};drawEd()};
}
const lastV={},RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function animAll(){document.querySelectorAll('.sum b[id^=v]').forEach(el=>{
  const txt=el.textContent,m=txt.match(/-?[\d,]+(\.\d+)?/);if(!m)return;
  const to=parseFloat(m[0].replace(/,/g,'')),pre=txt.slice(0,m.index),suf=txt.slice(m.index+m[0].length),from=lastV[el.id]??0;lastV[el.id]=to;
  cancelAnimationFrame(el._r);if(RM||from===to||document.hidden)return;
  const whole=Number.isInteger(to)&&Number.isInteger(from),t0=performance.now(),dur=650;
  const step=now=>{const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);let v=from+(to-from)*e;v=p>=1?to:(whole?Math.round(v):Math.round(v*100)/100);el.textContent=pre+N(v)+suf;if(p<1)el._r=requestAnimationFrame(step)};
  el.textContent=pre+N(from)+suf;el._r=requestAnimationFrame(step)})}
