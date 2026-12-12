/* Barcodes: the EAN-13 the shop scans, the code-128 label it prints, the label
   sheet, and the block of codes on the piece card.

   The label scope belongs to the screen and lives here. The pieces, the store,
   the filters and the sheet helpers come in below. Behaviour is unchanged. */

export interface BarcodeDeps {
  $: (sel: string) => any;
  db: () => any;
  items: () => any[];
  lowRows: () => any[];
  matchesF: (it: any) => boolean;
  searchBlob: (it: any) => string;
  norm: (s: any) => string;
  normCode: (s: any) => string;
  sheet: (html: string, back?: any, lg?: boolean) => void;
  toolsSheet: () => void;
  esc: (s: any) => string;
  szT: (x: any) => string;
}

export function createBarcode(pg: BarcodeDeps) {
  const sheet = pg.sheet;
  const $ = pg.$;

/* ---------- 14) باركود Code128 + أكواد مولّدة + ورقة ملصقات ---------- */
const C128=["11011001100","11001101100","11001100110","10010011000","10010001100","10001001100","10011001000","10011000100","10001100100","11001001000","11001000100","11000100100","10110011100","10011011100","10011001110","10111001100","10011101100","10011100110","11001110010","11001011100","11001001110","11011100100","11001110100","11101101110","11101001100","11100101100","11100100110","11101100100","11100110100","11100110010","11011011000","11011000110","11000110110","10100011000","10001011000","10001000110","10110001000","10001101000","10001100010","11010001000","11000101000","11000100010","10110111000","10110001110","10001101110","10111011000","10111000110","10001110110","11101110110","11010001110","11000101110","11011101000","11011100010","11011101110","11101011000","11101000110","11100010110","11101101000","11101100010","11100011010","11101111010","11001000010","11110001010","10100110000","10100001100","10010110000","10010000110","10000101100","10000100110","10110010000","10110000100","10011010000","10011000010","10000110100","10000110010","11000010010","11001010000","11110111010","11000010100","10001111010","10100111100","10010111100","10010011110","10111100100","10011110100","10011110010","11110100100","11110010100","11110010010","11011011110","11011110110","11110110110","10101111000","10100011110","10001011110","10111101000","10111100010","11110101000","11110100010","10111011110","10111101110","11101011110","11110101110","11010000100","11010010000","11010011100","1100011101011"];

/* تشفير Code128-B: 107 نمط، كل رمز 11 وحدة (الوقف 13) */
function code128(str){
  const s=String(str||'').replace(/[^\x20-\x7E]/g,'');
  if(!s)return '';
  let out=C128[104],sum=104;
  for(let i=0;i<s.length;i++){const v=s.charCodeAt(i)-32;out+=C128[v];sum+=v*(i+1)}
  return out+C128[sum%103]+C128[106]}

function drawBarcode(cv,text,opt){
  opt=opt||{};
  const pat=code128(text);
  if(!pat){cv.width=cv.height=1;return}
  const dpr=Math.min(2,window.devicePixelRatio||1);
  const W=opt.w||240,H=opt.h||54,txtH=opt.text===false?0:11;
  const mods=pat.length+16,mw=Math.max(1,Math.floor(W/mods)),bw=mods*mw;
  cv.width=Math.round(bw*dpr);cv.height=Math.round((H+txtH)*dpr);
  cv.style.width=bw+'px';cv.style.height=(H+txtH)+'px';cv.style.display='block';
  const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  g.fillStyle='#fff';g.fillRect(0,0,bw,H+txtH);
  g.fillStyle='#000';
  for(let i=0;i<pat.length;i++)if(pat[i]==='1')g.fillRect((8+i)*mw,0,mw,H);
  if(txtH){g.font='bold 9px ui-monospace,monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(text,bw/2,H+txtH/2)}}

/* أكواد قصيرة ثابتة: للقطعة، ولكل مقاس/لون */
const B32='0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const b32n=(n,len)=>{let s='';for(let i=0;i<len;i++){s=B32[n%32]+s;n=Math.floor(n/32)}return s};
function genBase(it){
  let h=2166136261;const src=String(it.id||'')+'|'+String(it.name||'');
  for(let i=0;i<src.length;i++){h^=src.charCodeAt(i);h=Math.imul(h,16777619)}
  return 'J'+b32n(h>>>0,4)}
const genTail=()=>b32n(Math.floor(Math.random()*1024),2);
function variantCodes(it){
  const out=[];
  (it.sizes||[]).forEach((x,si)=>{
    if(x.cq&&x.cq.length)x.cq.forEach((e,ci)=>out.push({si,ci,c:e.c,bc:e.bc||'',size:x,label:pg.szT(x)+(e.c?' • '+e.c:''),q:e.q}));
    else out.push({si,ci:-1,c:'',bc:x.bc||'',size:x,label:pg.szT(x),q:+x.q||0});
  });
  return out}

async function ensureCodes(it){
  if(!it)return null;
  const bc=it.bc||genBase(it);
  let changed=!it.bc;
  const sz=JSON.parse(JSON.stringify(it.sizes||[]));
  sz.forEach((x,si)=>{
    if(x.cq&&x.cq.length){x.cq.forEach(e=>{if(!e.bc){e.bc=bc+'-'+(si+1)+'-'+genTail();changed=true}})}
    else if(!x.bc){x.bc=bc+'-'+(si+1);changed=true}});
  if(changed&&pg.db()){try{await pg.db().collection('items').doc(it.id).update({bc,sizes:sz})}catch(e){}}
  return {bc,sizes:sz,changed}}

/* البحث عن قطعة/مقاس بكود ممسوح أو مكتوب */
function findByCode(code){
  const c=pg.normCode(code).toUpperCase();
  if(!c)return null;
  for(const it of pg.items())for(const v of variantCodes(it))
    if(v.bc&&v.bc.toUpperCase()===c)return{it,si:v.si,ci:v.ci,c:v.c};
  for(const it of pg.items()){
    if(it.bc&&it.bc.toUpperCase()===c)return{it,si:-1,ci:-1,c:''};
    if(it.code&&pg.normCode(it.code).toUpperCase()===c)return{it,si:-1,ci:-1,c:''}}
  return null}

/* ورقة ملصقات: 3 × 8 في صفحة A4 */
function printCSS(){
  if(document.getElementById('lblcss'))return;
  const st=document.createElement('style');st.id='lblcss';
  st.textContent='#lblprint{display:none}@media print{body *{visibility:hidden!important}#lblprint,#lblprint *{visibility:visible!important}'
   +'#lblprint{display:grid!important;position:absolute;inset:0;grid-template-columns:repeat(3,1fr);gap:3mm;padding:6mm;background:#fff}'
   +'.lbl{border:1px dashed #bbb;border-radius:2mm;padding:2mm;text-align:center;break-inside:avoid;color:#000;font-family:system-ui,sans-serif;background:#fff}'
   +'.lbl .n{font-size:8pt;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
   +'.lbl .s{font-size:7pt;color:#333}.lbl .p{font-size:9pt;font-weight:800}.lbl canvas{max-width:100%;height:auto}'
   +'#lblprint .lbl,#lblprint .lbl *{color:#000!important}#lblprint .lbl{border:1px solid #e3e3e3;border-radius:2px}'
   +'@page{size:A4;margin:0}}';
  document.head.appendChild(st)}

let LBL_SCOPE='all';
function openLabels(){
  printCSS();
  const lowIds=pg.lowRows().map(r=>r.it.id);
  const list=()=>LBL_SCOPE==='low'?pg.items().filter(i=>lowIds.includes(i.id)):
    (LBL_SCOPE==='filtered'?pg.items().filter(i=>pg.matchesF(i)&&(!q||pg.norm(pg.searchBlob(i)).includes(pg.norm(q)))):pg.items());
  const total=list().reduce((a,it)=>a+variantCodes(it).length,0);
  pg.sheet(`<div class="nm" style="font-size:18px">ملصقات الباركود</div>
  <div class="sub">التطبيق بيولّد كود لكل مقاس وكل لون، والملصقات بتطبع على A4 (24 ملصق في الصفحة)</div>
  <label>القطع</label><div class="chips" style="flex-wrap:wrap;overflow:visible;padding:0">
    <button class="chip ${LBL_SCOPE==='all'?'on':''}" data-ls="all">كل القطع (${pg.items().length})</button>
    <button class="chip ${LBL_SCOPE==='filtered'?'on':''}" data-ls="filtered">المفلترة (${pg.items().filter(i=>pg.matchesF(i)).length})</button>
    <button class="chip ${LBL_SCOPE==='low'?'on':''}" data-ls="low">النواقص (${lowIds.length})</button></div>
  <div class="sub" style="margin-top:10px;font-weight:700">${total} ملصق • ${Math.ceil(total/24)||1} صفحة</div>
  <button class="btn" id="lgen" style="width:100%;margin-top:10px;padding:14px">تجهيز الملصقات</button>
  <div id="lprev"></div>
  <div id="lblprint"></div>`,pg.toolsSheet,1);
  document.querySelectorAll('[data-ls]').forEach(b=>b.onclick=()=>{LBL_SCOPE=b.dataset.ls;openLabels()});
  $('#lgen').onclick=async()=>{
    const bt=$('#lgen');bt.disabled=true;bt.textContent='جاري تجهيز الأكواد…';
    const box=$('#lblprint'),prev=$('#lprev');
    box.innerHTML='';prev.innerHTML='';
    let n=0;
    for(const it0 of list()){
      const codes=await ensureCodes(it0);
      const it={...it0,...(codes||{})};
      for(const v of variantCodes(it)){
        if(!v.bc)continue;
        const d=document.createElement('div');d.className='lbl';
        const nm=document.createElement('div');nm.className='n';nm.textContent=it.name;
        const sm=document.createElement('div');sm.className='s';sm.textContent=v.label;
        const pz=document.createElement('div');pz.className='p';pz.textContent=N(it.price)+' ج';
        const cv=document.createElement('canvas');
        d.appendChild(nm);d.appendChild(sm);d.appendChild(pz);d.appendChild(cv);
        box.appendChild(d);n++;
        drawBarcode(cv,v.bc,{w:200,h:38});
        if(n<=6){const cp=d.cloneNode(true);prev.appendChild(cp);drawBarcode(cp.querySelector('canvas'),v.bc,{w:130,h:30})}
        d.dataset.bc=v.bc;
      }}
    bt.disabled=false;bt.textContent='اطبع ('+n+' ملصق)';
    bt.onclick=()=>window.print();
    const note=document.createElement('div');note.className='sub';note.style.fontWeight='700';
    note.textContent=n+' ملصق جاهز. اضغط اطبع، وبعدين قصّهم والصقهم على القطع.';
    prev.insertBefore(note,prev.firstChild);
  };
}

/* كود القطعة والمقاس في شاشة العرض */
function bcBlock(it){
  const vs=variantCodes(it).filter(v=>v.bc);
  if(!vs.length)return '';
  return `<div style="margin-top:10px;border-top:1px solid var(--bd);padding-top:8px"><div class="sub" style="font-weight:700;margin-bottom:6px">أكواد الباركود</div>
  ${vs.map(v=>`<div style="display:flex;gap:8px;align-items:center;padding:3px 0"><span class="sub grow" style="min-width:0">${pg.esc(v.label)}</span><canvas data-bcx="${pg.esc(v.bc)}"></canvas></div>`).join('')}
  <button class="btn g" id="bcpr" style="width:100%;margin-top:8px;font-size:13px;padding:8px">طباعة ملصقات</button></div>`}
function bcBind(it){
  document.querySelectorAll('[data-bcx]').forEach(cv=>drawBarcode(cv,cv.dataset.bcx,{w:150,h:34}));
  if($('#bcpr'))$('#bcpr').onclick=openLabels;
}


  return {
    code128, drawBarcode, genBase, genTail, variantCodes, ensureCodes, findByCode,
    printCSS, openLabels, bcBlock, bcBind,
  };
}
