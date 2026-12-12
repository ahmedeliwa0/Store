let rAF=0,stkShell=null;
function rnc(c){if(ready&&RELV[tab]&&!RELV[tab].includes(c))return;if(rAF)return;rAF=requestAnimationFrame(()=>{rAF=0;render()})}
function morphGrid(g,tmp,dk,bind){
  const nk=[...tmp.children];
  if(!nk.length||!nk[0].dataset||!nk[0].dataset[dk]){g.replaceChildren(...nk);return}
  const cur=new Map();[...g.children].forEach(el=>{if(el.dataset&&el.dataset[dk])cur.set(el.dataset[dk],el);else el.remove()});
  const want=new Set(nk.map(e=>e.dataset[dk]));
  cur.forEach((el,id)=>{if(!want.has(id)){el.remove();cur.delete(id)}});
  let prev=null;
  nk.forEach(n=>{const id=n.dataset[dk],h=n.outerHTML;let el=cur.get(id);
    if(!el||el._h!==h){n._h=h;bind(n);if(el)el.replaceWith(n);el=n}
    const nx=prev?prev.nextSibling:g.firstChild;if(el!==nx)g.insertBefore(el,nx);prev=el})}
function setH(el,h,after){const t=document.createElement('div');t.innerHTML=h;if(t.innerHTML===el.innerHTML)return;el.innerHTML=h;if(after)after(el)}
function invLive(){
  const cats=[...new Set(items.map(i=>i.cat).filter(Boolean))];
  const ch=`<button class="chip ${!cat?'on':''}" data-c="">الكل (${items.filter(fm).reduce((a,i)=>a+tot(i),0)})</button>${cats.map(c=>`<button class="chip ${cat===c?'on':''}" data-c="${esc(c)}">${esc(c)} (${items.filter(i=>i.cat===c&&fm(i)).reduce((a,i)=>a+tot(i),0)})</button>`).join('')}`;
  setH($('#chipsw'),ch,el=>el.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{cat=b.dataset.c;renderInv()}));
  setH($('#fbar'),fBar(),bindC);
  {const f=fRows();setH($('#gchips'),f[0],bindF);setH($('#lchips'),f[1],bindF)}
  setH($('#ordb'),`${ic('rcpt')}أوردر${ord.length?' ('+ord.reduce((a,l)=>a+l.n,0)+')':''}`);
  grid()}
function render(){
  if(window.__drag)return;if(tab!=='stk'&&(stkMode||stkSel.size)){stkMode=null;stkSel.clear()}
  $('#t1').className=tab==='inv'?'on':'';$('#t2').className=tab==='sales'?'on':'';$('#t3').className=tab==='stk'?'on':'';movePill();
  if(!db)return;bkBan();
  if(document.activeElement&&document.activeElement.id==='sq'){grid();return}
  if(document.activeElement&&document.activeElement.id==='sq2'){salesList();return}
  tab==='inv'?renderInv():tab==='sales'?renderSales():renderStock();
  if(tabAnim){const v=$('#view');v.classList.remove('fadein');void v.offsetWidth;v.classList.add('fadein');tabAnim=false}
}
function renderInv(){
  if($('#grid')&&$('#sq')&&$('#chipsw')&&$('#gchips')&&$('#lchips')&&$('#fbar')&&$('#ordb')){invLive();return}
  const cats=[...new Set(items.map(i=>i.cat).filter(Boolean))];
  $('#view').innerHTML=`<input id="sq" placeholder="ابحث بالاسم أو اللون أو الكود أو المقاس…" value="${esc(q)}">
  <style>#lchips:empty{display:none}</style><div class="chips" id="gchips">${fRows()[0]}</div><div class="chips" id="lchips">${fRows()[1]}</div>
  <div class="chips" id="chipsw"><button class="chip ${!cat?'on':''}" data-c="">الكل (${items.filter(fm).reduce((a,i)=>a+tot(i),0)})</button>${cats.map(c=>`<button class="chip ${cat===c?'on':''}" data-c="${esc(c)}">${esc(c)} (${items.filter(i=>i.cat===c&&fm(i)).reduce((a,i)=>a+tot(i),0)})</button>`).join('')}</div>
  <div id="fbar">${fBar()}</div>
  <div style="display:flex;margin:0 0 10px"><button class="btn" id="add" style="padding:8px 16px;font-size:14px;border-radius:20px">+ قطعة جديدة</button></div>
  <div class="grid" id="grid"></div>
  <button class="fab sm" id="ordb" style="inset-inline-start:auto;inset-inline-end:18px">${ic('rcpt')}أوردر${ord.length?' ('+ord.reduce((a,l)=>a+l.n,0)+')':''}</button>`;
  $('#sq').oninput=e=>{q=e.target.value;grid()};
  document.querySelectorAll('#chipsw .chip').forEach(b=>b.onclick=()=>{cat=b.dataset.c;renderInv()});bindF();bindC();
  $('#add').onclick=()=>edit(null);$('#ordb').onclick=openOrder;grid();
}
function grid(){
  const g=$('#grid');if(!g)return;
  const l=items.filter(i=>(!cat||i.cat===cat)&&(!gF||i.grp===gF)&&(!lF||i.loc===lF)&&(!lowF||tot(i)<=LOW)&&((i.name||'')+' '+(i.loc?'القسم '+i.loc+' ':'')+(i.grp?grpName(i.grp)+' ':'')+(i.color||'')+' '+(i.code||'')+' '+(i.sizes||[]).map(x=>x.s+' '+szS(x.t,x.s)).join(' ')).toLowerCase().includes(q.trim().toLowerCase()));
  if(lowF)l.sort((a,b)=>tot(a)-tot(b));
  const tmp=document.createElement('div');tmp.innerHTML=l.length?l.map(i=>{const t=tot(i);return `<div class="card" data-id="${i.id}" style="display:flex;flex-direction:column">
   ${coverH(photosOf(i))}
   <span class="tag ${t===0?'z':t<=2?'l':''}">${t===0?'خلصت':t+' متاح'}</span>
   <div class="b" style="flex:1;display:flex;flex-direction:column"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px"><div class="nm">${esc(i.name)}</div>${i.code?`<span class="sub" style="font-size:12px;unicode-bidi:isolate;margin:0">${esc(i.code)}</span>`:''}</div><div class="sub" style="display:grid;grid-template-rows:repeat(3,auto);grid-auto-flow:column;justify-content:start;column-gap:16px;row-gap:1px">${colorsOf(i).map(c=>`<span>${esc(c)}</span>`).join('')}</div>${i.loc?`<div class="sub" style="margin-top:4px;font-weight:600">القسم ${esc(i.loc)}</div>`:''}<div class="pr" style="white-space:nowrap;margin-top:auto;padding-top:8px;text-align:left">${N(i.price)} ج</div></div></div>`}).join(''):
   `<div class="empty" style="grid-column:1/-1">${ready?(items.length?'مفيش نتائج':'لسه مفيش قطع. دوس "قطعة جديدة".'):'جاري التحميل…'}</div>`;
  morphGrid(g,tmp,'id',c=>{c.onclick=()=>show(c.dataset.id)});
}
const ytop=id=>{const a=$(id);return a?a.getBoundingClientRect().top:null};
const anch=(y0,id)=>{const sh=$('.sh'),a=$(id);if(y0==null||!sh||!a)return;sh.scrollTop+=a.getBoundingClientRect().top-y0};
const lockS=on=>{const v=on?'hidden':'';document.documentElement.style.overflow=v;document.body.style.overflow=v};
