/* ---------- 16) لمسات الشكل ---------- */
(function(){
  if(document.getElementById('polish'))return;
  const st=document.createElement('style');st.id='polish';
  st.textContent=`
  :root{--rad:14px}
  body{background-image:radial-gradient(900px 320px at 100% -5%,rgba(116,102,247,.10),transparent 65%),radial-gradient(700px 260px at 0% 0%,rgba(76,214,138,.05),transparent 60%)}
  :root[data-jt=light] body{background-image:radial-gradient(900px 320px at 100% -5%,rgba(91,76,224,.07),transparent 65%)}
  header .tabs{box-shadow:0 4px 18px rgba(0,0,0,.22)}
  :root[data-jt=light] header .tabs{box-shadow:0 4px 14px rgba(30,20,90,.08)}
  .card{box-shadow:0 1px 3px rgba(0,0,0,.16);transition:transform .12s ease,box-shadow .18s ease}
  .card:active{transform:scale(.985)}
  .sc,.sale{border-radius:var(--rad)}
  .sc b{letter-spacing:-.2px}
  .btn{border-radius:11px;transition:transform .1s ease,filter .15s ease}
  .btn:active{transform:scale(.97);filter:brightness(1.08)}
  .chip{font-weight:600;transition:background .15s,border-color .15s,transform .1s}
  .chip:active{transform:scale(.97)}
  input,select,textarea{border-radius:11px}
  input:focus,select:focus,textarea:focus{outline:none;border-color:var(--ac);box-shadow:0 0 0 3px rgba(116,102,247,.20)}
  label{font-size:12.5px;font-weight:600}
  .nm{letter-spacing:-.1px}
  .sh{border-top:1px solid var(--bd);box-shadow:0 -8px 40px rgba(0,0,0,.45)}
  table th{font-weight:700;font-size:11.5px;text-transform:none}
  @media(min-width:760px){main{max-width:760px;margin:0 auto}.grid{grid-template-columns:repeat(4,1fr)}}
  @media(prefers-reduced-motion:reduce){.card,.btn,.chip{transition:none}}`;
  document.head.appendChild(st)})();

/* مسح كود → كارت القطعة (تفاصيل + إضافة للأوردر + تعديل + ملصق) */
function scanForOrder(){scanSheet(code=>openScanResult(code),'مسح قطعة للأوردر')}

/* كارت القطعة بعد المسح: الصورة، الاسم، الكود، المقاسات والألوان بالأعداد، السعر، آخر حركة */
function openScanResult(code){
  const hit=findByCode(code);
  if(!hit){
    sheet(`<div class="nm" style="font-size:17px">مفيش قطعة بالكود ده</div>
    <div class="dis" style="margin:10px 0;font-size:17px;text-align:center;font-weight:800">${esc(code)}</div>
    <button class="btn" id="snew" style="width:100%;padding:14px">أضف قطعة بالكود ده</button>
    <button class="btn g" id="sagain" style="width:100%;margin-top:8px;padding:12px">امسح تاني</button>`,close,1);
    $('#snew').onclick=()=>newItemWithCode(code);
    $('#sagain').onclick=()=>scanForOrder();
    return}
  const it=hit.it,vs=variantCodes(it),ph=photosOf(it)[0];
  const mv=sales.filter(x=>x.itemId===it.id||(it.code&&x.code===it.code)).sort((a,b)=>b.ts-a.ts)[0];
  const lastMove=mv?((mv.ret?'مرتجع':'بيع')+' • '+dy(mv.ts)+' • '+N(mv.price)+' ج'+(mv.size?' • '+mv.size:'')+(mv.color?' • '+mv.color:'')):'مفيش حركة مسجلة';
  const marked=v=>hit.si===v.si&&(hit.ci<0||hit.ci===v.ci);
  const rows=vs.map((v,i)=>`<div class="row" data-svi="${i}" style="cursor:pointer;${marked(v)?'outline:2px solid var(--ac);border-radius:10px':''}">
    <div class="grow"><div class="nm" style="font-size:13.5px">${esc(v.label)}</div>${v.bc?`<div class="sub">كود ${esc(v.bc)}</div>`:''}</div>
    <div style="font-weight:800;color:${v.q>0?'var(--ok)':'var(--red)'}">${v.q}</div></div>`).join('');
  sheet(`<div class="nm" style="font-size:17px">${esc(it.name)}</div>
  <div style="display:flex;gap:10px;margin-top:10px;align-items:flex-start">
    ${ph?`<img src="${esc(ph)}" style="width:88px;height:88px;object-fit:cover;border-radius:12px" alt="">`:''}
    <div class="grow">
      <div class="sub">كود: <b style="color:var(--tx)">${esc(code)}</b>${it.code&&it.code!==code?' • كود القطعة '+esc(it.code):''}</div>
      <div style="font-size:19px;font-weight:800;margin-top:4px">${N(it.price)} ج</div>
      <div class="sub">${esc([it.cat,it.loc].filter(Boolean).join(' • '))}</div>
      <div class="sub">${vs.reduce((a,v)=>a+v.q,0)} قطعة متاحة</div>
    </div></div>
  <div class="sub" style="margin-top:12px;font-weight:700">المقاسات والألوان (المتاح)</div>
  <div>${rows||'<div class="empty">مفيش مقاسات</div>'}</div>
  <div class="sub" style="margin-top:12px">آخر حركة: ${esc(lastMove)}</div>
  <div style="display:flex;gap:8px;margin-top:14px">
    <button class="btn grow" id="sadd" style="padding:14px">أضف للأوردر</button>
    <button class="btn g" id="sedit" style="padding:14px">تعديل</button>
    <button class="btn g" id="sprt" style="padding:14px">ملصق</button></div>
  <button class="btn g" id="sagain" style="width:100%;margin-top:8px;padding:12px">امسح تاني</button>`,close,1);
  const addVariant=v=>{
    if(!v)return;
    if(v.q<1)return toast('المقاس ده خلص');
    addLine(it.id,v.si,v.ci>=0?v.c:undefined);
    drawOrder()};
  const add=()=>{
    if(hit.si<0)return chooseVar(it.id,null,pickItem);
    addVariant({si:hit.si,ci:hit.ci,c:hit.c,q:avail(it,hit.si,hit.c)})};
  $('#sadd').onclick=add;
  $('#sedit').onclick=()=>edit(it.id);
  $('#sprt').onclick=()=>printLabelItem(it);
  $('#sagain').onclick=()=>scanForOrder();
  document.querySelectorAll('[data-svi]').forEach(r=>r.onclick=()=>addVariant(vs[+r.dataset.svi]))}

/* كود جديد مش موجود في المخزون: نفتح شاشة الإضافة والكود متكتوب جاهز */
function newItemWithCode(code){
  setEd({id:null,name:'',code:code,cat:'',color:'',price:'',photo:'',sizes:[{s:'',q:1}]});
  drawEd()}

/* ملصق قطعة واحدة (كل مقاس ولون بكوده) */
function printLabelItem(it){
  printCSS();
  const vs=variantCodes(it).filter(v=>v.bc);
  if(!vs.length)return toast('القطعة دي ملهاش أكواد باركود لسه');
  let box=document.getElementById('lblprint');
  if(box)box.remove();
  box=document.createElement('div');box.id='lblprint';
  vs.forEach(v=>{
    const d=document.createElement('div');d.className='lbl';
    const nm=document.createElement('div');nm.className='n';nm.textContent=it.name;
    const sm=document.createElement('div');sm.className='s';sm.textContent=v.label;
    const pz=document.createElement('div');pz.className='p';pz.textContent=N(it.price)+' ج';
    const cv=document.createElement('canvas');
    d.appendChild(nm);d.appendChild(sm);d.appendChild(pz);d.appendChild(cv);
    box.appendChild(d);
    drawBarcode(cv,v.bc,{w:200,h:38})});
  document.body.appendChild(box);
  setTimeout(()=>{window.print();setTimeout(()=>{try{box.remove()}catch(e){}},2500)},200)}

