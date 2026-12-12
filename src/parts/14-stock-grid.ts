/* شريط التحديد/الترتيب ثابت فوق آخر الصفوف. الصفحة بتحجز 80px للأزرار الثابتة
   أصلاً، فلو الشريط أطول من كده (شاشة ضيقة + منطقة آمنة تحت) بيغطي آخر صف.
   بنحسب الفرق من ارتفاع الشريط الحقيقي ونحجزه في شبكة المخزون. */
const MBAR_GAP=14,BODY_RESERVE=80;
const mbarReserve=h=>Math.max(0,Math.ceil(+h||0)+MBAR_GAP-BODY_RESERVE);
function reserveBar(vw){const g=vw.querySelector('#sgrid');if(!g)return;
  const b=vw.querySelector('.mbar');
  if(!b){g.style.paddingBottom='';return}
  /* لو المتصفح لسه ماقاسش الشريط، بنحجز ارتفاعه المعتاد */
  const h=b.getBoundingClientRect().height||48;
  g.style.paddingBottom='calc('+mbarReserve(h)+'px + env(safe-area-inset-bottom,0px))'}

/* ---------- 5) المخزون: بحث وفلاتر فورية ---------- */
let stkSrch='',stkF='all';
function renderStock(){
  const m=stkMode,n=stk.length,t=norm(stkSrch);
  const filtered=()=>{const qq=norm(stkSrch);return stk.filter(x=>{
    if(stkF==='det'&&!x.item)return false;
    if(stkF==='code'&&!(x.code&&!x.item))return false;
    if(stkF==='noph'&&photosOf(x).length)return false;
    if(!qq)return true;
    const blob=[x.note,x.code,x.item&&x.item.name,x.item&&x.item.code,x.item&&x.item.color,x.item&&x.item.cat,(x.item&&x.item.sizes||[]).map(szT).join(' ')].filter(Boolean).join(' ');
    return norm(blob).includes(qq)})};
  const base=filtered();
  const cardH=x=>{const on=stkSel.has(x.id),np=photosOf(x).length;
    return `<div class="card" data-s="${x.id}" style="${m==='del'&&on?'outline:3px solid var(--red);outline-offset:-3px;':''}">${stkCover(x)}${m==='del'?`<span style="position:absolute;top:8px;inset-inline-start:8px;width:26px;height:26px;border-radius:50%;border:2px solid #fff;background:${on?'var(--red)':'rgba(0,0,0,.4)'};color:#fff;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700">${on?'✓':''}</span>`:''}${m==='org'&&np>1?`<span style="position:absolute;top:8px;inset-inline-start:8px;background:var(--ac);color:var(--acx);border-radius:10px;padding:1px 8px;font-size:12px;font-weight:700">${np} صور</span>`:''}${stkBody(x)}</div>`};
  const top=!m?`<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><input id="stkq" placeholder="ابحث في المخزون بالكود أو الاسم…" value="${esc(stkSrch)}" style="flex:1 1 0;min-width:0">${n?`<button class="btn g" id="sedit" style="padding:7px 12px;font-size:13px;border-radius:18px;white-space:nowrap">تعديل</button>`:''}</div>
    <div class="chips" style="padding:0 0 8px">${[['all','الكل ('+n+')'],['det','بتفاصيل'],['code','كود بس'],['noph','من غير صور']].map(([k,l])=>`<button class="chip ${stkF===k?'on':''}" data-sf="${k}">${l}</button>`).join('')}</div>`
    :`<div class="sub" style="margin-bottom:10px">${m==='del'?'اضغط على القطع اللي عايز تحذفها':'اضغط ضغطة طويلة على مربع واسحبه فوق مربع تاني علشان يتجمعوا. واضغط على أي مربع لفتحه ونقل صوره.'}</div>`;
  const bar=m==='del'?`<div class="mbar"><span class="grow" style="font-size:14px">${stkSel.size} مختار</span><button class="btn g" id="sall" style="padding:7px 12px;font-size:13px">${stkSel.size===n?'إلغاء التحديد':'تحديد الكل'}</button><button class="btn r" id="sdelsel" style="padding:7px 14px;font-size:13px" ${stkSel.size?'':'disabled'}>حذف</button><button class="btn" id="sdone" style="padding:7px 14px;font-size:13px">تم</button></div>`
    :m==='org'?`<div class="mbar"><span class="grow" style="font-size:14px">وضع الترتيب</span><button class="btn" id="sdone" style="padding:7px 18px;font-size:13px">تم</button></div>`
    :`<button class="fab" id="addS">+ إضافة${stkDraft&&stkDraft.items.length?' ('+stkDraft.items.length+')':''}</button>`;
  const gh=base.length?base.map(cardH).join(''):`<div class="empty" style="grid-column:1/-1">${ready?(n?'مفيش نتائج':'المخزون فاضي. دوس "+ إضافة".'):'جاري التحميل…'}</div>`;
  const bindCard=c=>{const id=c.dataset.s;c.onclick=()=>{if(m==='del'){stkSel.has(id)?stkSel.delete(id):stkSel.add(id);renderStock()}else if(m==='org')boxOpen(id);else stkShow(id)};if(m==='org')dragTile(c,stkMerge)};
  const shell=top+'\u0001'+bar,vw=$('#view'),g0=vw.querySelector('#sgrid');
  if(g0&&stkShell===shell){const tmp=document.createElement('div');tmp.innerHTML=gh;morphGrid(g0,tmp,'s',bindCard)}
  else{vw.innerHTML=`${top}<div class="grid" id="sgrid">${gh}</div>${bar}`;stkShell=shell;vw.querySelectorAll('#sgrid>[data-s]').forEach(e=>{e._h=e.outerHTML;bindCard(e)})}
  reserveBar(vw);
  const done=()=>{stkMode=null;stkSel.clear();renderStock()};
  if($('#stkq')){$('#stkq').oninput=e=>{stkSrch=e.target.value;const g1=$('#sgrid');if(!g1)return;
    const l2=filtered(),tmp=document.createElement('div');
    tmp.innerHTML=l2.length?l2.map(cardH).join(''):`<div class="empty" style="grid-column:1/-1">مفيش نتائج</div>`;
    morphGrid(g1,tmp,'s',bindCard)}}
  document.querySelectorAll('[data-sf]').forEach(b=>b.onclick=()=>{stkF=b.dataset.sf;stkShell=null;renderStock()});
  if($('#sedit'))$('#sedit').onclick=stkEditMenu;
  if($('#sdone'))$('#sdone').onclick=done;
  if($('#addS'))$('#addS').onclick=stkAdd;
  if($('#sall'))$('#sall').onclick=()=>{if(stkSel.size===stk.length)stkSel.clear();else stk.forEach(x=>stkSel.add(x.id));renderStock()};
  if($('#sdelsel'))$('#sdelsel').onclick=async()=>{const ids=[...stkSel];if(!ids.length)return;$('#sdelsel').disabled=true;
    try{await stkDelIds(ids);stkSel.clear();stkMode=null;renderStock()}catch(e){toast('الحذف فشل، جرب تاني');renderStock()}};
}

