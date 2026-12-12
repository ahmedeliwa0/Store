function toolsSheet(){
  sheet(`<div class="nm" style="font-size:18px">أدوات</div>
  <label>اليوم</label>${dayBar().replace('margin-bottom:10px','margin-bottom:0')}
  <label>المظهر</label><div class="chips" style="gap:8px;overflow:visible;flex-wrap:wrap">${[['dark','moon','داكن'],['light','sun','فاتح'],['auto','auto','تلقائي']].map(([k,i,t])=>`<button class="chip ${THM()===k?'on':''}" data-th="${k}" style="padding:12px 18px;font-size:16px">${ic(i)}${t}</button>`).join('')}</div>
  <button class="btn g" id="tdl" style="width:100%;margin-top:12px;padding:16px;font-size:16px">سجل الأيام (${days.filter(d=>d.close).length})</button>
  <button class="btn g" id="tcnt" style="width:100%;margin-top:10px;padding:16px;font-size:16px">جرد المخزون</button>
  <button class="btn g" id="tbk" style="width:100%;margin-top:10px;padding:16px;font-size:16px">حفظ نسخة احتياطية</button>
  <button class="btn g" id="tlo" style="width:100%;margin-top:10px;padding:16px;font-size:16px">تسجيل خروج</button>
  <label class="btn g" id="trl" style="display:block;position:relative;text-align:center;margin:10px 0 0;padding:16px;font-size:16px;color:var(--tx)">استرجاع من نسخة<input id="trs" type="file" style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label>
  `);
  document.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{setTheme(b.dataset.th);toolsSheet()});
  if($('#de'))$('#de').onclick=dayEnd;if($('#ds'))$('#ds').onclick=dayStart;
  if($('#tlo'))$('#tlo').onclick=()=>window.__logout&&window.__logout();$('#tcnt').onclick=countSheet;$('#tbk').onclick=doBackup;$('#tdl').onclick=daysSheet;
  $('#trs').onchange=e=>{const f=e.target.files[0];if(f)doRestore(f)}}
function daysSheet(){
  sheet(`<div class="nm" style="font-size:18px">سجل الأيام</div><div style="margin-top:10px">${dayLog()}</div>${days.some(d=>d.close)?'<button class="btn r" id="clrd" style="margin-top:14px;width:100%">مسح سجل الأيام</button>':''}`,toolsSheet);
  document.querySelectorAll('[data-dg]').forEach(r=>r.onclick=()=>dayShifts(+r.dataset.dg));
  if($('#clrd'))$('#clrd').onclick=()=>ask('تمسح سجل الأيام المقفولة كله؟ مش هينفع ترجعه. (اليوم المفتوح لو فيه مش هيتمسح)','أيوه، امسح',async()=>{await Promise.all(days.filter(d=>d.close).map(d=>db.collection('days').doc(d.id).delete()));toast('اتمسح سجل الأيام')})}
const BK_DAYS=7;let bkHid=0;
function bkBan(){const el=$('#bkbn');if(!el)return;
  let hid=bkHid;try{hid=Math.max(hid,+localStorage.getItem('jard-bk-hide')||0)}catch(e){}
  const has=items.length||sales.length||stk.length,age=lastBk?Date.now()-lastBk:Infinity;
  if(!(ready&&lastBk!==null&&has&&age>BK_DAYS*864e5&&Date.now()>hid)){if(el.innerHTML)el.innerHTML='';return}
  const dd=Math.floor(age/864e5);
  setH(el,`<div style="display:flex;align-items:center;gap:10px;margin:8px 14px 0;padding:10px 12px;border:1px solid var(--amb);border-radius:14px;background:var(--card)"><div class="grow" style="min-width:0"><b style="color:var(--amb);font-size:14px">${lastBk?'آخر نسخة احتياطية من '+dd+' يوم':'لسه ما عملتش نسخة احتياطية'}</b><div class="sub">احفظ نسخة علشان بياناتك تفضل في أمان</div></div><button class="btn" id="bkgo" style="font-size:13px;padding:8px 12px;white-space:nowrap">احفظ نسخة</button><button class="chip" id="bkx" aria-label="إخفاء" style="padding:6px 11px">×</button></div>`,e=>{e.querySelector('#bkgo').onclick=doBackup;e.querySelector('#bkx').onclick=()=>{bkHid=Date.now()+864e5;try{localStorage.setItem('jard-bk-hide',String(bkHid))}catch(x){}bkBan()}})}
async function doBackup(){
  let dl=null;try{dl=await window.claude.use('downloads')}catch(e){}
  if(!dl)return toast('الحفظ مش متاح هنا');
  const d=new Date(),nm='jard-almahal-backup-'+d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'.json';
  toast('جاري تجهيز النسخة مع الصور…');
  const urls=new Set();[...items,...stk].forEach(o=>[o.photo,...(o.photos||[])].forEach(u=>{if(u&&!/^data:/.test(u))urls.add(u)}));
  const photos={};let bad=0;const ul=[...urls];
  for(let i=0;i<ul.length;i+=6)await Promise.all(ul.slice(i,i+6).map(async u=>{try{const r=await Promise.race([fetch(u),new Promise((_,j)=>setTimeout(()=>j(0),15000))]);if(!r.ok)throw 0;const b=await r.blob();photos[u]=await new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(f.result);f.onerror=rej;f.readAsDataURL(b)})}catch(e){bad++}}));
  if(bad)toast(bad+' صورة ماقدرتش أحفظها (الرابط مش شغال)');
  const data=JSON.stringify({app:'jard-almahal',v:2,ts:Date.now(),items,sales,stock:stk,days,expenses,cfg:(cfg.locs&&cfg.locs.length)||(cfg.grps&&cfg.grps.length)||(cfg.sz&&cfg.sz.length)?[{id:'lists',locs:cfg.locs||[],grps:cfg.grps||[],hg:cfg.hg||[],hl:cfg.hl||[],gn:cfg.gn||{},sz:cfg.sz||[]}]:[],photos});
  try{await dl.save({filename:nm,data});toast('اتحفظت النسخة');lastBk=Date.now();bkBan();try{await db.collection('cfg').doc('backup').set({ts:lastBk})}catch(e2){}}catch(e){toast(e&&e.code==='declined'?'اتلغى الحفظ':'الحفظ فشل، جرب تاني')}}
async function fixPhotos(P,L){
  const ks=Object.keys(P||{});if(!ks.length)return;toast('جاري استرجاع الصور…');
  const map={},blobOf=du=>{const[h,b]=du.split(','),m=(h.match(/:(.*?);/)||[])[1]||'image/jpeg',s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new Blob([a],{type:m})};
  const small=du=>new Promise(r=>{const im=new Image();im.onerror=()=>r(du);im.onload=()=>{const k=Math.min(1,360/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);r(c.toDataURL('image/jpeg',.7))};im.src=du});
  let as=null;if(navigator.onLine){try{as=await Promise.race([window.claude.use('assets'),new Promise(r=>setTimeout(()=>r(null),6000))])}catch(e){}}
  for(let i=0;i<ks.length;i+=4)await Promise.all(ks.slice(i,i+4).map(async u=>{
    try{if(navigator.onLine){const r=await Promise.race([fetch(u),new Promise((_,j)=>setTimeout(()=>j(0),8000))]);if(r.ok){map[u]=u;return}}}catch(e){}
    try{if(as){const r=await Promise.race([as.upload(blobOf(P[u])),new Promise((_,j)=>setTimeout(()=>j(0),12000))]);if(r&&r.url){map[u]=r.url;return}}}catch(e){}
    map[u]=await small(P[u])}));
  L.forEach(([c,o])=>{if(c!=='items'&&c!=='stock')return;if(o.photo&&map[o.photo])o.photo=map[o.photo];if(Array.isArray(o.photos))o.photos=o.photos.map(u=>map[u]||u)})}
function doRestore(f){
  const fr=new FileReader();fr.onerror=()=>toast('الملف مش بيتقري');
  fr.onload=()=>{let d;try{d=JSON.parse(fr.result)}catch(e){return toast('الملف مش نسخة صحيحة')}
    if(!d||d.app!=='jard-almahal'||(d.v!==1&&d.v!==2))return toast('الملف مش نسخة من إدارة المتجر');
    const L=[['items',d.items],['sales',d.sales],['stock',d.stock],['days',d.days],['expenses',d.expenses],['cfg',d.cfg]].flatMap(([c,a])=>Array.isArray(a)?a.filter(o=>o&&o.id).map(o=>[c,o]):[]);
    if(!L.length)return toast('النسخة فاضية');
    ask('هترجع '+L.length+' سجل من نسخة '+dy(d.ts)+'. اللي بنفس الرقم هيتبدل بالقديم، واللي مش في النسخة هيفضل زي ما هو.','أيوه، استرجع',async()=>{
      await fixPhotos(d.photos,L);
      for(let i=0;i<L.length;i+=25)await Promise.all(L.slice(i,i+25).map(([c,o])=>{const {id,...r}=o;if(c==='cfg'){const cur=cfg.grps||[],m={locs:[...new Set([...(cfg.locs||[]),...(r.locs||[])])],grps:[...cur,...(r.grps||[]).filter(g=>!cur.some(x=>x.k===g.k))]};return db.collection('cfg').doc(id).set(m)}return db.collection(c).doc(id).set(r)}));
      toast('اترجعت النسخة')})};
  fr.readAsText(f)}
let CNT={};
function cntRows(){const r=[];items.forEach(it=>(it.sizes||[]).forEach((x,i)=>{const cs=x.cq&&x.cq.length?x.cq.map(e=>e.c):[''];cs.forEach(c=>r.push({it,i,c,k:it.id+'|'+i+'|'+c,rec:c?cqGet(x,c):(+x.q||0)}))}));return r}
function countSheet(){CNT={};
  sheet(`<div class="nm" style="font-size:18px">جرد المخزون</div><input id="cq" placeholder="ابحث بالاسم أو الكود أو اللون…" style="margin-top:8px"><div id="cl"></div>
  <div id="cs" class="sub" style="margin-top:12px;font-weight:700"></div><button class="btn" id="cap" style="margin-top:10px;width:100%;padding:14px;font-size:16px">تطبيق الفروق</button>`,()=>toolsSheet(),1);
  const sum=()=>{const R=cntRows().filter(r=>CNT[r.k]!=null),dif=R.filter(r=>CNT[r.k]!==r.rec),neg=dif.reduce((a,r)=>a+Math.min(0,CNT[r.k]-r.rec),0),pos=dif.reduce((a,r)=>a+Math.max(0,CNT[r.k]-r.rec),0);
    $('#cs').textContent=R.length?'اتعدّ '+R.length+' خانة • فيها فروق '+dif.length+(dif.length?' • نقص '+(-neg)+' • زيادة '+pos:''):'';return dif};
  const fill=()=>{const t=norm($('#cq').value),l=items.filter(i=>!t||norm([i.name,i.color,i.code,i.cat].join(' ')).includes(t));
    $('#cl').innerHTML=l.map(it=>`<div style="border:1px solid var(--bd);border-radius:12px;padding:10px;margin-top:10px;background:var(--card)"><div class="nm">${esc(it.name)}${it.code?` <span class="mut" style="font-weight:400">كود ${esc(it.code)}</span>`:''}</div>${(it.sizes||[]).map((x,i)=>{const cs=x.cq&&x.cq.length?x.cq.map(e=>e.c):[''];return `<div style="margin-top:8px"><div class="sub" style="font-weight:700">${esc(szT(x))}</div><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:4px;align-items:start">${cs.map(c=>{const rec=c?cqGet(x,c):(+x.q||0),k=it.id+'|'+i+'|'+c;return `<label style="display:block;min-width:0;margin:0;font-size:12px"><span style="display:block;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${c?esc(c):'العدد'}</span><span class="mut" style="display:block;margin-bottom:3px">مسجل ${rec}</span><input class="cin" data-k="${esc(k)}" data-r="${rec}" type="number" inputmode="numeric" min="0" value="${CNT[k]==null?'':CNT[k]}" style="font-size:15px;padding:7px 6px"><span class="cd" data-k="${esc(k)}" style="display:block;min-height:16px;margin-top:2px;font-size:12px;font-weight:700"></span></label>`}).join('')}</div></div>`}).join('')}</div>`).join('')||'<div class="empty">مفيش نتائج</div>';
    const mark=(i)=>{const k=i.dataset.k,r=+i.dataset.r,sp=[...document.querySelectorAll('.cd')].find(e=>e.dataset.k===k);if(!sp)return;
      if(CNT[k]==null){sp.textContent='';return}const d=CNT[k]-r;sp.textContent=d===0?'مطابق':(d>0?'زيادة ':'نقص ')+Math.abs(d);sp.style.color=d===0?'var(--mut)':d>0?'var(--amb)':'var(--red)'};
    document.querySelectorAll('.cin').forEach(i=>{mark(i);i.oninput=()=>{if(i.value==='')delete CNT[i.dataset.k];else CNT[i.dataset.k]=Math.max(0,Math.floor(+i.value)||0);mark(i);sum()}})};
  $('#cq').oninput=fill;fill();sum();
  $('#cap').onclick=()=>{const dif=sum();if(!dif.length)return toast('مفيش فروق');
    ask('هتحدّث '+dif.length+' خانة فيها فروق في المخزون؟','أيوه، طبّق',async()=>{const by=new Map();dif.forEach(r=>{if(!by.has(r.it.id))by.set(r.it.id,{it:r.it,sz:r.it.sizes.map(cpS)});const x=by.get(r.it.id).sz[r.i],v=CNT[r.k];
        if(r.c){const e=(x.cq||[]).find(e=>e.c===r.c);if(e)e.q=v;x.q=x.cq.reduce((a,e)=>a+e.q,0)}else x.q=v});
      await Promise.all([...by.values()].map(o=>db.collection('items').doc(o.it.id).update({sizes:o.sz})));toast('اتحدّث المخزون')})}}
