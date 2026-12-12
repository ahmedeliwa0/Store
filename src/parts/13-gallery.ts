/* ---------- 4) المعرض: نفس التفاعل القديم + فلتر بيغطي كل خصائص القطعة ---------- */
function invLive(){
  const cats=(facetDefs().find(f=>f.k==='cat')||{vals:[]}).vals;
  const sel=FQV('cat');
  const ch=`<button class="chip ${!sel.size?'on':''}" data-fk="cat" data-fv="">الكل (${items.filter(matchesF).reduce((a,i)=>a+tot(i),0)})</button>`+
    cats.map(c=>`<button class="chip ${sel.has(c.v)?'on':''}" data-fk="cat" data-fv="${esc(c.v)}">${esc(c.label)} (${c.n})</button>`).join('');
  setH($('#chipsw'),ch,el=>el.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{const k=b.dataset.fk;if(b.dataset.fv==='')dropF(k);else toggleF(k,b.dataset.fv);renderInv()}));
  setH($('#fbar'),fBar(),bindC);
  {const f=fRows();setH($('#gchips'),f[0],bindF);setH($('#lchips'),f[1],bindF)}
  setH($('#lowban'),lowBanH(),lowBanBind);
  setH($('#ordb'),`${ic('rcpt')}أوردر${getOrd().length?' ('+getOrd().reduce((a,l)=>a+l.n,0)+')':''}`);
  grid()}

function renderInv(){
  if($('#grid')&&$('#sq')&&$('#chipsw')&&$('#gchips')&&$('#lchips')&&$('#fbar')&&$('#ordb')){invLive();return}
  $('#view').innerHTML=`<div style="display:flex;gap:8px;align-items:center"><input id="sq" placeholder="ابحث بالاسم أو الكود أو اللون أو المقاس…" value="${esc(q)}" style="flex:1 1 0;min-width:0"><button class="btn g" id="sqs" aria-label="مسح باركود" style="padding:10px 12px">📷</button></div>
  <style>#lchips:empty{display:none}</style>
  <div class="chips" id="chipsw"></div>
  <div class="chips" id="gchips"></div><div class="chips" id="lchips"></div>
  <div id="fbar">${fBar()}</div>
  <div style="display:flex;gap:8px;margin:0 0 10px"><button class="btn" id="add" style="padding:8px 16px;font-size:14px;border-radius:20px">+ قطعة جديدة</button></div>
  <div id="lowban">${lowBanH()}</div>
  <div class="grid" id="grid"></div>
  <button class="fab sm" id="ordb" style="inset-inline-start:auto;inset-inline-end:18px">${ic('rcpt')}أوردر${getOrd().length?' ('+getOrd().reduce((a,l)=>a+l.n,0)+')':''}</button>`;
  $('#sq').oninput=e=>{q=e.target.value;grid()};
  $('#sqs').onclick=()=>scanSheet(code=>{
    const hit=findByCode(code);
    if(hit){q=hit.it.code||hit.it.name;const s=$('#sq');if(s)s.value=q;grid();toast('لقيت: '+hit.it.name+(hit.si>=0?' — '+szT(hit.it.sizes[hit.si]):''))}
    else{q=code;const s=$('#sq');if(s)s.value=q;grid();toast('مفيش قطعة بالكود ده')}},'مسح للبحث');
  $('#add').onclick=()=>edit(null);$('#ordb').onclick=openOrder;
  invLive();
  bindC();bindF();lowBanBind();grid()}

function grid(){
  const g=$('#grid');if(!g)return;
  const t=norm(q);
  const l=items.filter(i=>matchesF(i)&&(!lowF||tot(i)<=LOW)&&(!t||norm(searchBlob(i)).includes(t)));
  if(lowF)l.sort((a,b)=>tot(a)-tot(b));
  const tmp=document.createElement('div');
  tmp.innerHTML=l.length?l.map(i=>{const t2=tot(i);return `<div class="card" data-id="${i.id}" style="display:flex;flex-direction:column">
   ${coverH(photosOf(i))}
   <span class="tag ${t2===0?'z':t2<=2?'l':''}">${t2===0?'خلصت':t2+' متاح'}</span>
   <div class="b" style="flex:1;display:flex;flex-direction:column"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px"><div class="nm">${esc(i.name)}</div>${i.code?`<span class="sub" style="font-size:12px;unicode-bidi:isolate;margin:0">${esc(i.code)}</span>`:''}</div><div class="sub" style="display:grid;grid-template-rows:repeat(3,auto);grid-auto-flow:column;justify-content:start;column-gap:16px;row-gap:1px">${colorsOf(i).map(c=>`<span>${esc(c)}</span>`).join('')}</div>${i.loc?`<div class="sub" style="margin-top:4px;font-weight:600">القسم ${esc(i.loc)}</div>`:''}<div class="pr" style="white-space:nowrap;margin-top:auto;padding-top:8px;text-align:left">${N(i.price)} ج</div></div></div>`}).join(''):
   `<div class="empty" style="grid-column:1/-1">${ready?(items.length?'مفيش نتائج':'لسه مفيش قطع. دوس "قطعة جديدة".'):'جاري التحميل…'}</div>`;
  morphGrid(g,tmp,'id',c=>{c.onclick=()=>show(c.dataset.id)})}

