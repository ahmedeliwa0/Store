/* The demo data: the sample pieces the advanced screen can drop into the
   database, and the one button that clears them again.

   Everything it writes is tagged, so clearing only ever removes what this file
   made. The role and the toast come in below, and the id helper from the text
   module. Behaviour is unchanged. */

import { uid } from '../data/text';

export interface SeedDeps {
  ROLE: () => string;
  toast: (m: string, undo?: any) => void;
}

export function createSeed(pg: SeedDeps) {

/* ---------- 19) بيانات تجريبية: صور متولدة في التطبيق + إضافة/مسح آمن ---------- */
const SEED_TAG='demo-seed-1';
const SEED_HEX={'أبيض':'#f0f0f0','أسود':'#23232b','رمادي':'#9aa0a6','أزرق':'#2f5fa8','أزرق فاتح':'#6fa8dc',
  'أحمر':'#c0392b','بيج':'#d8c9a3','كحلي':'#22314f','موف':'#a4417a','أصفر':'#e8c33a','أخضر':'#2f7d6b','وردي':'#d97ba0'};
const SEED_SPEC=[
  {n:'تيشيرت قطن رجالي',cat:'تيشيرتات',code:'TS101',price:250,cost:150,loc:'أ',cols:['أبيض','أسود','رمادي'],
   sizes:['M','L','XL','XXL'],grid:[[6,4,2],[5,3,1],[3,2,0],[0,0,0]]},
  {n:'بنطلون جينز',cat:'بناطيل',code:'JN201',price:480,cost:300,loc:'ب',cols:['أزرق','أسود'],
   sizes:['40','42','44','46'],grid:[[4,3],[5,2],[2,1],[0,0]]},
  {n:'فستان سواريه',cat:'فساتين',code:'DR301',price:1200,cost:700,loc:'ج',cols:['أحمر'],
   sizes:['S','M','L'],grid:[[2],[1],[0]],prPerSize:true},
  {n:'جاكيت شتوي',cat:'جاكيتات',code:'JK401',price:850,cost:520,loc:'أ',cols:['بيج','أسود'],
   sizes:['L','XL','XXL'],grid:[[3,2],[2,1],[0,0]]},
  {n:'جيبة بليسيه',cat:'جيبات',code:'SK501',price:390,cost:210,loc:'ب',cols:['أسود','بيج'],
   sizes:['S','M','L'],grid:[[4,2],[3,1],[0,0]]},
  {n:'قميص كلاسيك',cat:'قمصان',code:'SH601',price:320,cost:180,loc:'أ',cols:['أبيض','أزرق فاتح'],
   sizes:['M','L','XL'],grid:[[5,3],[4,2],[1,0]],prPerSize:true},
  {n:'تيشيرت أطفال',cat:'تيشيرتات',code:'KD701',price:150,cost:80,loc:'ت',cols:['موف','أصفر'],
   sizes:['4-5 سنين','6-7 سنين'],grid:[[8,5],[4,2]],age:true},
  {n:'طقم رياضي',cat:'أطقم',code:'TR801',price:700,cost:430,loc:'ب',cols:['كحلي'],
   sizes:['ONE'],grid:[[0]]}
];
function seedShape(x,cat){
  x.beginPath();
  if(cat==='بناطيل'){
    x.moveTo(116,74);x.lineTo(204,74);x.lineTo(208,104);x.lineTo(198,258);x.lineTo(166,258);
    x.lineTo(160,150);x.lineTo(154,258);x.lineTo(122,258);x.lineTo(112,104);x.closePath();
  }else if(cat==='فساتين'){
    x.moveTo(122,74);x.quadraticCurveTo(160,92,198,74);x.lineTo(214,110);
    x.quadraticCurveTo(252,190,250,252);x.lineTo(70,252);x.quadraticCurveTo(68,190,106,110);x.closePath();
  }else if(cat==='جيبات'){
    x.moveTo(124,84);x.lineTo(196,84);x.lineTo(240,244);x.lineTo(80,244);x.closePath();
  }else{
    x.moveTo(120,74);x.lineTo(200,74);x.lineTo(248,108);x.lineTo(230,152);x.lineTo(206,140);
    x.lineTo(206,254);x.lineTo(114,254);x.lineTo(114,140);x.lineTo(90,152);x.lineTo(72,108);x.closePath();
  }
}
function seedPhoto(sp){
  const c=document.createElement('canvas');c.width=320;c.height=320;const x=c.getContext('2d');
  x.fillStyle='#f4f1ea';x.fillRect(0,0,320,320);
  x.strokeStyle='rgba(0,0,0,.10)';x.lineWidth=2;x.strokeRect(6,6,308,308);
  x.fillStyle=SEED_HEX[sp.cols[0]]||'#6c63ff';
  x.strokeStyle='rgba(0,0,0,.28)';x.lineWidth=3;x.lineJoin='round';
  seedShape(x,sp.cat);x.fill();x.stroke();
  if(sp.cat!=='بناطيل'&&sp.cat!=='جيبات'&&sp.cat!=='فساتين'){
    x.fillStyle='#f4f1ea';x.beginPath();x.arc(160,74,26,0,Math.PI);x.fill();
  }
  if(sp.cols.length>1){x.fillStyle=SEED_HEX[sp.cols[1]]||'rgba(0,0,0,.25)';x.globalAlpha=.85;
    x.fillRect(114,226,92,14);x.globalAlpha=1}
  x.direction='rtl';x.textAlign='center';x.fillStyle='#2a2a33';
  let fs=21;do{x.font='bold '+fs+'px system-ui,-apple-system,sans-serif';fs-=1}
  while(x.measureText(sp.n).width>280&&fs>12);
  x.fillText(sp.n,160,284);
  return c.toDataURL('image/jpeg',.7);
}
function seedDoc(sp){
  const cols=sp.cols||[],grid=sp.grid||[];
  const sizes=(sp.sizes||[]).map((s,si)=>{
    const row={s,t:sp.age?'age':'size'};
    if(sp.prPerSize)row.pr=Math.round(sp.price*(1+0.06*si)/5)*5;
    const cq=cols.map((c,ci)=>({c,q:(grid[si]&&+grid[si][ci])||0}));
    if(cq.length){row.cq=cq;row.q=cq.reduce((a,e)=>a+e.q,0)}else row.q=(grid[si]&&+grid[si][0])||0;
    return row});
  const photo=seedPhoto(sp);
  return {name:sp.n,code:sp.code,cat:sp.cat,color:cols.join('، '),price:sp.price,cost:sp.cost,
    photo,photos:[photo],sizes,loc:sp.loc||'',grp:'',seed:SEED_TAG,ts:Date.now()};
}
function seedAsk(title,body,okText){
  return new Promise(res=>{
    try{const o=document.getElementById('seedask');if(o)o.remove()}catch(e){}
    const ov=document.createElement('div');ov.id='seedask';
    ov.style.cssText='position:fixed;inset:0;z-index:1006;background:rgba(7,7,12,.9);color:#efeef8;display:flex;align-items:center;justify-content:center;padding:22px;direction:rtl;font-family:inherit';
    const w=document.createElement('div');w.style.cssText='width:100%;max-width:340px;background:#12121c;border:1px solid #252437;border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:12px;text-align:center';
    const h=document.createElement('div');h.style.cssText='font-size:17px;font-weight:800';h.textContent=title;
    const p=document.createElement('div');p.style.cssText='font-size:13px;line-height:1.9;color:#c9c7dd';p.textContent=body;
    const b1=document.createElement('button');b1.textContent=okText;b1.id='seedok';
    b1.style.cssText='border:0;background:#6c63ff;color:#fff;border-radius:12px;padding:14px;font:inherit;font-weight:800;font-size:15px';
    const b2=document.createElement('button');b2.textContent='إلغاء';b2.id='seedno';
    b2.style.cssText='border:1px solid #252437;background:none;color:#8f8ea8;border-radius:12px;padding:12px;font:inherit';
    b1.onclick=()=>{ov.remove();res(true)};b2.onclick=()=>{ov.remove();res(false)};
    w.appendChild(h);w.appendChild(p);w.appendChild(b1);w.appendChild(b2);ov.appendChild(w);
    document.body.appendChild(ov);
  });
}
async function seedCreate(){
  if(pg.ROLE()!=='admin')return pg.toast('لصاحب المحل بس');
  const fs=window.__rawFs&&window.__rawFs();if(!fs)return pg.toast('مفيش اتصال بقاعدة البيانات');
  const yes=await seedAsk('بيانات تجريبية؟','هيتعمل '+SEED_SPEC.length+' قطعة بصور وأسعار وكميات، ومتعلّمة بعلامة خاصة عشان تمسحها لوحدها بعدين.');
  if(!yes)return;
  pg.toast('جاري إنشاء البيانات…');
  let made=0,failed=0;
  for(const sp of SEED_SPEC){
    try{await fs.collection('items').doc(uid('i')).set(seedDoc(sp));made++}catch(e){failed++}
  }
  if(failed)pg.toast('اتعملت '+made+' قطعة، و'+failed+' فشلت');
  else pg.toast('اتعملت '+made+' قطعة تجريبية');
}
async function seedClear(){
  if(pg.ROLE()!=='admin')return pg.toast('لصاحب المحل بس');
  const fs=window.__rawFs&&window.__rawFs();if(!fs)return pg.toast('مفيش اتصال بقاعدة البيانات');
  let mine=[];
  try{const s=await fs.collection('items').get();mine=s.docs.filter(d=>(d.data()||{}).seed===SEED_TAG)}catch(e){return pg.toast('مش قادر أقرأ القطع')}
  if(!mine.length)return pg.toast('مفيش بيانات تجريبية');
  const yes=await seedAsk('مسح البيانات التجريبية؟','هيتشال '+mine.length+' قطعة ات عملت من الزرار ده. أي قطعة تانية مش هتتأثر.');
  if(!yes)return;
  let gone=0,failed=0;
  for(const d of mine){
    if((d.data()||{}).seed!==SEED_TAG)continue;
    try{await fs.collection('items').doc(d.id).delete();gone++}catch(e){failed++}
  }
  if(failed)pg.toast('اتمسحت '+gone+' قطعة، و'+failed+' فشلت');
  else pg.toast('اتمسحت '+gone+' قطعة تجريبية');
}


  return { seedCreate, seedClear, SEED_TAG };
}
