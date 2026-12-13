/* the cost field of the draft, from the money module */
import { cstO } from '../data/money';

/* The item editor and every sheet that slides up over the page.

 A sheet is the modal the shop works inside: the piece form, the piece card,
 the stock boxes, the tools. This file owns the sheet frame (the overlay, the
 swipe-down to close, the scroll lock, the back stack), the piece form and its
 draft (the `ed` object), the photo preparation and the save.

 The draft used to be a page variable that the stock screen and the shape
 screen wrote into directly. It belongs to the form, so it lives here now and
 the page reads and writes it through getEd/setEd — the same behaviour, one
 owner. Everything the page still owns (the pieces, the store, the config, the
 helpers) comes in through the surface below. Behaviour is unchanged. */

export interface SheetDeps {
$: (sel: string) => any;
esc: (s: any) => string;
N: (n: any) => string;
ic: (n: string) => string;
hap: (n?: any) => void;
toast: (m: string, undo?: any) => void;
uid: (p: string) => string;
norm: (s: any) => string;
db: () => any;
items: () => any[];
stk: () => any[];
/** the config document, as the page currently has it */
cfg: () => any;
/** the page replaces the config object, so it is set through the page */
setCfg: (v: any) => void;
ROLE: () => any;
PROFIT_ON: () => any;
LOCS: () => any[];
GRPS: () => any[];
allLocs: () => any[];
allGrps: () => any[];
grpName: (k: string) => string;
colorsOf: (it: any) => string[];
cqGet: (x: any, c: string) => any;
cqPrGet: (x: any, c: string) => any;
szH: (x: any) => string;
szPr: (it: any, x: any) => string;
szList: () => string[];
saveSz: (x: any, sc: string[]) => any;
openSizes: (back: any) => void;
rowData: (r: any) => any;
anch: (y0: any, id: string) => void;
ytop: (id: string) => any;
lockS: (on: any) => void;
navPush: (b?: any, kind?: any) => void;
navDrop: () => void;
stepBack: () => any;
consumeGuard: () => void;
delDoc: (c: string, id: string) => Promise<any>;
toStock: (it: any) => Promise<any>;
sellForm2: (id: string, i: number) => void;
ensureCodes: (it: any) => Promise<any>;
bcBlock: (it: any) => string;
bcBind: (it: any) => void;
gal: (it: any) => string;
scanSheet: (onCode: (code: string) => void, title: string) => void;
stkShow: (id: string) => void;
addRow: () => string;
renLRow: () => string;
renRow: () => string;
}

export function createSheets(d: SheetDeps) {
/* the piece being edited, or the stock piece being turned into one */
let ed: any = null;

/* The page names this file reads. Each one is a thunk on the page side, so a
   name declared later in the page is there by the time a sheet opens. */
const $ = d.$;
const esc = d.esc;
const N = d.N;
const ic = d.ic;
const hap = d.hap;
const toast = d.toast;
const uid = d.uid;
const norm = d.norm;
const allLocs = d.allLocs;
const allGrps = d.allGrps;
const grpName = d.grpName;
const colorsOf = d.colorsOf;
const cqGet = d.cqGet;
const cqPrGet = d.cqPrGet;
const szH = d.szH;
const szPr = d.szPr;
const szList = d.szList;
const saveSz = d.saveSz;
const openSizes = d.openSizes;
const rowData = d.rowData;
const anch = d.anch;
const ytop = d.ytop;
const lockS = d.lockS;
const navPush = d.navPush;
const navDrop = d.navDrop;
const stepBack = d.stepBack;
const consumeGuard = d.consumeGuard;
const delDoc = d.delDoc;
const toStock = d.toStock;
const sellForm2 = d.sellForm2;
const ensureCodes = d.ensureCodes;
const bcBlock = d.bcBlock;
const bcBind = d.bcBind;
const gal = d.gal;
const scanSheet = d.scanSheet;
const stkShow = d.stkShow;
const addRow = d.addRow;
const renLRow = d.renLRow;
const renRow = d.renRow;
/* the config is read and replaced, so it goes through the page both ways */
const CFG = { get v(): any { return d.cfg(); }, set v(x: any) { d.setCfg(x); } };

let SHEETSEQ=0;
function sheet(h,b,lg){const fresh=!$('#modal').firstChild;lockS(1);const f=b||close;navPush(b);$('#modal').dataset.seq=String(++SHEETSEQ);$('#modal').innerHTML=`<div class="ov${fresh?' ovin':''}"><div class="sh${lg?' lg':''}${fresh?' shin':''}"><div class="bkbar"><button class="btn g" id="sback">${ic('arrow')}رجوع</button></div>${h}</div></div>`;
  $('#sback').onclick=()=>{if(typeof stepBack==='function'&&stepBack())return;try{f()}catch(e){}}
  $('.ov').onclick=e=>{if(e.target.classList.contains('ov'))close()};
  const sh=$('.sh'),ov=$('.ov');let y0=null,dy=0,t0=0;
  sh.addEventListener('touchstart',e=>{y0=null;if(sh.scrollTop>0||e.touches.length!==1||(e.target.closest&&e.target.closest('input,textarea,select')))return;y0=e.touches[0].clientY;dy=0;t0=Date.now();sh.style.transition='none'},{passive:true});
  sh.addEventListener('touchmove',e=>{if(y0==null)return;dy=e.touches[0].clientY-y0;if(dy<=0||sh.scrollTop>0){dy=0;sh.style.transform='';return}
    if(e.cancelable)e.preventDefault();sh.style.transform='translateY('+dy+'px)';ov.style.background='rgba(0,0,0,'+(.45*(1-Math.min(1,dy/500)))+')'},{passive:false});
  const end=()=>{if(y0==null)return;const v=dy/Math.max(1,Date.now()-t0);y0=null;sh.style.transition='transform .22s cubic-bezier(.4,0,.2,1)';
    if(dy>110||(dy>40&&v>.6)){hap(8);sh.style.transform='translateY(110%)';ov.style.transition='background .22s';ov.style.background='rgba(0,0,0,0)';setTimeout(close,200)}
    else{sh.style.transform='';ov.style.background=''}};
  sh.addEventListener('touchend',end);sh.addEventListener('touchcancel',end)}
function closeNow(){$('#modal').innerHTML='';ed=null;lockS(0)}
function close(){closeNow();navDrop();if(typeof consumeGuard==='function')consumeGuard()}

function show(id){
  const it=d.items().find(i=>i.id===id);if(!it){close();return}
  /* لو القطعة لسه من غير أكواد باركود، نولّدها مرة واحدة ونعيد الرسم —
     بس لو شاشة القطعة دي لسه هي اللي مفتوحة، مش شيت تاني فتح في النص */
  if(!it.bc&&!show._busy&&typeof ensureCodes==='function'){show._busy=1;const mine=++SHEETSEQ;Promise.resolve(ensureCodes(it)).then(()=>{show._busy=0;if($('#modal')&&$('#modal').firstChild&&+$('#modal').dataset.seq===mine)show(id)}).catch(()=>{show._busy=0})}
  sheet(`${gal(it)}
  <div class="row"><div class="grow"><div class="nm" style="font-size:18px">${esc(it.name)}</div><div class="sub">${esc([it.cat,it.color,it.code&&'كود '+it.code].filter(Boolean).join(' • '))}</div></div><div class="pr" style="font-size:18px">${N(it.price)} ج</div></div>
  ${it.loc||it.grp?`<div class="sub" style="margin:6px 0;font-weight:600">${[it.loc&&'القسم '+it.loc,it.grp&&grpName(it.grp)].filter(Boolean).join(' • ')}</div>`:''}
  ${(it.sizes||[]).map((x,i)=>`<div class="row"><div class="grow">${szH(x)}${szPr(it,x)}${x.cq?`<div class="sub">${x.cq.map(e=>esc(e.c)+' '+e.q).join(' • ')}</div>`:''}</div><span class="q ${x.q<1?'z':x.q<=1?'l':''}" style="min-width:64px;white-space:nowrap">${x.q} <small style="font-weight:400">قطعة</small></span><button class="btn" data-i="${i}" ${x.q<1?'disabled':''}>بيع</button></div>`).join('')||'<div class="empty">مفيش مقاسات</div>'}
  ${bcBlock(it)}
  <div style="display:flex;gap:8px;margin-top:14px"><button class="btn g grow" id="ed" style="font-size:13px;padding:7px 10px">تعديل</button><button class="btn g grow" id="cl" style="font-size:13px;padding:7px 10px">إغلاق</button></div>
  <div style="display:flex;gap:8px;margin-top:8px"><button class="btn g grow" id="tk" style="font-size:13px;padding:7px 10px">إرسال للمخزون</button><button class="btn r" id="dl2" style="font-size:13px;padding:7px 10px">حذف</button></div>`);
  document.querySelectorAll('.sh [data-i]').forEach(b=>b.onclick=()=>sellForm2(id,+b.dataset.i));
  initGal();bcBind(it);$('#ed').onclick=()=>edit(id);$('#cl').onclick=close;
  $('#tk').onclick=()=>ask('تبعت القطعة دي للمخزون؟ هتختفي من المعرض ومش هتتباع لحد ما ترجعها.','أيوه، ابعتها',()=>toStock(it));
  $('#dl2').onclick=()=>ask('تحذف القطعة نهائيا؟ سجل مبيعاتها هيفضل موجود.','أيوه، احذف',()=>delDoc('items',id));
}
function edit(id){
  const it=id?d.items().find(i=>i.id===id):null;
  ed=it?JSON.parse(JSON.stringify(it)):{id:null,name:'',code:'',cat:'',color:'',price:'',photo:'',sizes:[{s:'',q:1}]};
  drawEd();
}
function sync(){if(!ed||!$('#ec'))return;ed.code=$('#ecd').value;ed.cat=$('#ec').value;ed.name=ed.cat;ed.cl=$('#ecl').value;ed.price=$('#epr').value;if($('#ecs'))ed.cost=$('#ecs').value;
  ed.sizes=[...document.querySelectorAll('.srow')].map(r=>rowData(r))}
function fitIn(el){el.style.width='0px';const w=el.scrollWidth+8+(el.list?34:0);el.style.width=Math.max(110,w)+'px'}
function drawEd(){
  const y0=ytop('#as');
  if(!ed.cols)ed.cols=colorsOf(ed);if(!ed.photos)ed.photos=ed.photo?[ed.photo]:[];
  ed.sizes.forEach(x=>{if(ed.cols.length&&!x.cq)x.cq=ed.cols.map((c,i)=>({c,q:i?0:+x.q||0}))});
  const cats=[...new Set(d.items().map(i=>i.cat).filter(Boolean))];
  sheet(`<div class="nm" style="font-size:18px">${ed.stockId?(ed.stockNew?'قطعة جديدة في المخزون':'تعديل تفاصيل المخزون'):ed.id?'تعديل القطعة':'قطعة جديدة'}</div>
  <div style="display:flex;gap:8px;overflow-x:auto;margin-top:10px">${ed.photos.map((u,i)=>`<div style="position:relative;flex:0 0 84px"><img data-pc="${i}" src="${esc(u)}" style="width:84px;height:84px;object-fit:cover;border-radius:10px;border:2px solid ${i?'var(--bd)':'var(--ac)'}" alt=""><b data-px="${i}" style="position:absolute;top:2px;right:2px;background:var(--red);color:#fff;border-radius:50%;width:22px;height:22px;text-align:center;line-height:22px;font-size:14px">×</b>${i?'':'<span class="tag" style="top:auto;bottom:4px;right:4px;left:auto;font-size:11px">الرئيسية</span>'}</div>`).join('')}</div>${ed.photos.length>1?'':''}
  <label>الصورة</label><div style="display:flex;gap:8px"><label class="btn g grow" style="position:relative;margin:0;text-align:center;font-size:16px;color:var(--tx)">${ic('image')}من المعرض<input id="ef" type="file" accept="image/*" multiple style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label><label class="btn g grow" style="position:relative;margin:0;text-align:center;font-size:16px;color:var(--tx)">${ic('cam')}تصوير<input id="ef2" type="file" accept="image/*" capture="environment" style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label></div>
  <div style="display:flex;gap:8px"><div style="flex:1 1 0;min-width:0"><label>الاسم</label><input id="ec" value="${esc(ed.cat||ed.name)}" placeholder="بناطيل، تيشيرتات…"></div><div style="flex:1 1 0;min-width:0"><label>الكود</label><div style="display:flex;gap:6px"><input id="ecd" value="${esc(ed.code||'')}" style="flex:1 1 0;min-width:0"><button type="button" class="btn g" id="escd" aria-label="مسح كود" style="padding:8px 10px">📷</button></div></div></div>
  <label style="display:flex;justify-content:space-between;align-items:center;gap:8px">الألوان <button type="button" class="chip" id="ecqp" style="font-size:12px">${ed.cqP?'أسعار لكل لون ✓':'سعر لكل لون'}</button></label><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px">${ed.cols.map((c,i)=>`<span class="chip on">${esc(c)} <b data-rc="${i}" style="padding:0 4px">×</b></span>`).join('')}</div>${ed.cols.length===1&&/\s/.test(ed.cols[0])?`<div class="dis" style="margin-bottom:6px">لو "${esc(ed.cols[0])}" لونين، امسحها (×) وضيف كل لون لوحده.</div>`:''}<div style="display:flex;gap:8px"><input id="ecl" value="${esc(ed.cl||'')}" style="flex:0 0 150px;width:150px;min-width:0"><button class="btn g" id="acl" style="white-space:nowrap">+ لون</button></div>
  <div style="display:flex;gap:8px"><div style="flex:1 1 0;min-width:0"><label>سعر البيع (ج)</label><input id="epr" type="number" inputmode="decimal" value="${esc(ed.price)}"></div><div style="flex:1 1 0;min-width:0"><label>سعر الشراء (ج)</label><input id="ecs" type="number" inputmode="decimal" value="${esc(ed.cost==null?'':ed.cost)}"></div></div><div id="epf" class="sub" style="margin:6px 0 2px;min-height:18px"></div>
  <div style="display:flex;justify-content:space-between;align-items:center"><label>القسم (مكان القطعة في المحل)</label><span style="display:flex;gap:6px"><button class="chip" data-rl="1">✎</button><button class="chip" data-dl="1" style="color:var(--red)">×</button></span></div><div class="chips" style="flex-wrap:wrap">${allLocs().map(l=>`<button class="chip ${ed.loc===l?'on':''}" data-el="${l}">${l}</button>`).join('')}<button class="chip" data-add="l">+ مكان</button></div>${ed.addMode==='l'?addRow():''}${ed.renL?renLRow():''}<div style="display:flex;justify-content:space-between;align-items:center"><label>التبويب</label><span style="display:flex;gap:6px"><button class="chip" data-rg="1">✎</button><button class="chip" data-dg="1" style="color:var(--red)">×</button></span></div><div class="chips" style="flex-wrap:wrap">${allGrps().map(([k,n])=>`<button class="chip ${ed.grp===k?'on':''}" data-eg="${k}">${n}</button>`).join('')}<button class="chip" data-add="g">+ قسم</button></div>${ed.addMode==='g'?addRow():''}${ed.renK?renRow():''}
  <label style="display:flex;justify-content:space-between;align-items:center;gap:8px">المقاس والعدد والسعر <button type="button" class="chip" id="esz" style="font-size:12px">المقاسات الجاهزة ✎</button></label><style>.srow input::placeholder{font-size:11px;opacity:.7}</style>
  ${ed.sizes.map((x,i)=>{const bt=x.t==='both',pa=bt?(x.a!=null?x.a:String(x.s).split(' / ')[0]):'',pb=bt?(x.b!=null?x.b:(String(x.s).split(' / ')[1]||'')):'';return `<div class="srow" style="padding:10px 0;border-bottom:1px solid var(--bd)"><div class="row" style="border:0;padding:0;flex-wrap:nowrap;gap:5px"><select class="st" style="flex:${bt?'1 1 0;min-width:96px':'0 0 72px'};padding:11px 2px;font-size:14px"><option value="size" ${x.t!=='age'&&!bt?'selected':''}>مقاس</option><option value="age" ${x.t==='age'?'selected':''}>عمر</option><option value="both" ${bt?'selected':''}>مقاس وعمر</option></select>${bt?'':`<input class="ss" value="${esc(x.s)}" placeholder="${x.t==='age'?'مثلاً: 10 سنين':'مثلاً: 42 / L'}" style="flex:1 1 0;min-width:0;width:auto;padding:11px 6px">`}${ed.cols.length?'':`<input class="sq" type="number" inputmode="numeric" style="flex:0 0 44px;min-width:0;width:auto;text-align:center;padding:11px 2px" value="${x.q}">`}<input class="spr" type="number" inputmode="decimal" placeholder="سعر ${esc(ed.price)}" value="${x.pr!=null&&x.pr!==''?esc(x.pr):''}" style="flex:0 0 66px;min-width:0;width:auto;text-align:center;padding:11px 2px;font-size:14px;border-color:var(--ac);background:var(--ac2)"><button class="btn r" data-d="${i}" style="padding:10px 9px">×</button></div>${bt?`<div style="display:flex;flex-direction:column;gap:6px;margin-top:6px"><label style="margin:0;font-size:12px">المقاس<input class="sa" value="${esc(pa)}" placeholder="مثلاً: L / 42"></label><label style="margin:0;font-size:12px">العمر<input class="sb" value="${esc(pb)}" placeholder="مثلاً: 10 سنين"></label></div>`:''}${ed.cols.length?`<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${ed.cols.map(c=>`<label style="flex:1 1 28%;margin:0">${esc(c)}<input class="cqi" data-c="${esc(c)}" type="number" inputmode="numeric" value="${cqGet(x,c)}">${ed.cqP?`<input class="cqp" data-c="${esc(c)}" type="number" inputmode="decimal" placeholder="سعر" value="${esc(cqPrGet(x,c))}" style="margin-top:2px;font-size:12px;padding:4px">`:''}</label>`).join('')}</div>`:''}</div>`}).join('')}
  <div class="chips" style="flex-wrap:wrap;overflow:visible;padding:6px 0">${szList().map(s=>`<button type="button" class="chip" data-szq="${esc(s)}">+ ${esc(s)}</button>`).join('')}</div>
  <button class="btn g" id="as" style="margin-top:8px">+ مقاس</button>
  <div style="display:flex;gap:8px;margin-top:16px"><button class="btn grow" id="sv">حفظ</button><button class="btn g" id="cn">إلغاء</button></div>
  ${ed.id?'<button class="btn r" id="dl" style="margin-top:12px;width:100%">حذف القطعة</button>':''}`,()=>ed.id?show(ed.id):ed.fromStock?stkShow(ed.fromStock):ed.stockId&&!ed.stockNew?stkShow(ed.stockId):close());anch(y0,'#as');if(d.ROLE()==='staff'&&ed.id)['#epr','#ecs'].forEach(k=>{const e=$(k);if(e)e.disabled=true});document.querySelectorAll('.fit').forEach(el=>{fitIn(el);el.addEventListener('input',()=>fitIn(el))});
  {const pf=()=>{const o=$('#epf'),pe=$('#epr'),ce=$('#ecs');if(!o||!pe||!ce)return;if(!d.PROFIT_ON()){o.innerHTML='';return}const a=+pe.value,c=+ce.value;if(pe.value===''||ce.value===''||isNaN(a)||isNaN(c)){o.innerHTML='';return}const pr=a-c;o.innerHTML='الربح: <b style="color:'+(pr>=0?'var(--ok)':'var(--red)')+'">'+N(pr)+' ج</b> • نسبة الربح: <b>'+(a>0?Math.round(pr/a*100)+'%':'—')+'</b> من البيع'};['#epr','#ecs'].forEach(q=>{const e=$(q);if(e)e.addEventListener('input',pf)});pf()}
  const pick=async e=>{const fs=[...e.target.files];if(!fs.length)return;sync();let ok=0;
    for(const f of fs){toast('جاري تجهيز الصورة '+(ok+1)+' من '+fs.length+'…');try{ed.photos.push(await photoNew(f));ok++}catch(x){toast('الصورة فشلت ('+((x&&x.message)||'')+')')}}drawEd()};
  $('#ef').onchange=pick;$('#ef2').onchange=pick;
  $('#ef').onclick=$('#ef2').onclick=()=>toast('بيفتح الاختيار…');
  document.querySelectorAll('[data-pc]').forEach(b=>b.onclick=()=>{sync();const i=+b.dataset.pc;if(i){const [u]=ed.photos.splice(i,1);ed.photos.unshift(u);drawEd()}});
  document.querySelectorAll('[data-px]').forEach(b=>b.onclick=()=>{sync();ed.photos.splice(+b.dataset.px,1);drawEd()});
  $('#as').onclick=()=>{sync();ed.sizes.push({s:'',q:1,t:(ed.sizes[ed.sizes.length-1]||{}).t||'size'});drawEd()};
  if($('#esz'))$('#esz').onclick=()=>{sync();openSizes(drawEd)};
  if($('#ecqp'))$('#ecqp').onclick=()=>{sync();ed.cqP=!ed.cqP;drawEd()};
  if($('#escd'))$('#escd').onclick=()=>{sync();scanSheet(c=>{ed.code=c;drawEd()},'مسح كود القطعة')};
  document.querySelectorAll('[data-szq]').forEach(b=>b.onclick=()=>{sync();const v=b.dataset.szq;if((ed.sizes||[]).some(x=>norm(x.s)===norm(v)))return toast('المقاس موجود');ed.sizes.push({s:v,q:0,t:'size'});drawEd()});
  document.querySelectorAll('.st').forEach(s=>s.onchange=()=>{sync();drawEd()});
  $('#acl').onclick=()=>{sync();const v=(ed.cl||'').trim();if(v){ed.cols.push(v);ed.cl=''}drawEd()};
  $('#ecl').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#acl').click()}};
  document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{sync();ed.renK=null;ed.renL=null;ed.addMode=ed.addMode===b.dataset.add?null:b.dataset.add;drawEd();const i=$('#eai');if(i)i.focus()});
  {const eaa=$('#eaa');if(eaa){const go=async()=>{const n=$('#eai').value.trim();if(!n)return;sync();const m=ed.addMode,nc={...CFG.v,locs:[...(CFG.v.locs||[])],grps:[...(CFG.v.grps||[])]};
    if(m==='l'){if(!allLocs().includes(n))nc.locs.push(n);ed.loc=n}
    else{const ex=allGrps().find(g=>g[1]===n);if(ex)ed.grp=ex[0];else{const k='c'+Date.now().toString(36);nc.grps.push({k,n});ed.grp=k}}
    CFG.v=nc;ed.addMode=null;drawEd();try{await d.db().collection('cfg').doc('lists').set(nc)}catch(e){toast('فشل حفظ الإضافة، جرب تاني')}};
    eaa.onclick=go;$('#eai').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}}}}
  document.querySelectorAll('[data-dl]').forEach(b=>b.onclick=async e=>{e.stopPropagation();const n=ed.loc;if(!n)return toast('اختار المكان الأول');if(d.items().some(i=>i.loc===n)||d.stk().some(x=>x.item&&x.item.loc===n))return toast('فيه قطع في المكان ده');sync();if(ed.loc===n)ed.loc='';CFG.v={...CFG.v,locs:(CFG.v.locs||[]).filter(x=>x!==n),hl:d.LOCS().includes(n)?[...(CFG.v.hl||[]),n]:(CFG.v.hl||[])};drawEd();try{await d.db().collection('cfg').doc('lists').set(CFG.v)}catch(x){toast('فشل، جرب تاني')}});
  document.querySelectorAll('[data-rl]').forEach(b=>b.onclick=e=>{e.stopPropagation();sync();if(!ed.loc)return toast('اختار المكان الأول');ed.renL=ed.loc;ed.renK=null;ed.addMode=null;drawEd()});
  {const eb=$('#elrb');if(eb){const go=async()=>{const n=$('#elri').value.trim(),o=ed.renL;if(!n)return;if(n===o){ed.renL=null;return drawEd()}if(allLocs().includes(n))return toast('الاسم ده موجود');sync();
    CFG.v={...CFG.v,locs:d.LOCS().includes(o)?[...(CFG.v.locs||[]),n]:(CFG.v.locs||[]).map(x=>x===o?n:x),hl:d.LOCS().includes(o)?[...(CFG.v.hl||[]),o]:(CFG.v.hl||[])};if(ed.loc===o)ed.loc=n;ed.renL=null;drawEd();
    try{await d.db().collection('cfg').doc('lists').set(CFG.v);await Promise.all([...d.items().filter(i=>i.loc===o).map(i=>d.db().collection('items').doc(i.id).update({loc:n})),...d.stk().filter(x=>x.item&&x.item.loc===o).map(x=>d.db().collection('stock').doc(x.id).update({item:{...x.item,loc:n}}))])}catch(x){toast('فشل، جرب تاني')}};eb.onclick=go;$('#elri').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}}}}
  document.querySelectorAll('[data-rg]').forEach(b=>b.onclick=e=>{e.stopPropagation();sync();if(!ed.grp)return toast('اختار التبويب الأول');ed.renK=ed.grp;ed.renL=null;ed.addMode=null;drawEd()});
  {const erb=$('#erb');if(erb){const go=async()=>{const n=$('#eri').value.trim(),k=ed.renK;if(!n)return;if(allGrps().some(g=>g[1]===n&&g[0]!==k))return toast('الاسم ده موجود');sync();CFG.v=d.GRPS().some(g=>g[0]===k)?{...CFG.v,gn:{...(CFG.v.gn||{}),[k]:n}}:{...CFG.v,grps:(CFG.v.grps||[]).map(g=>g.k===k?{...g,n}:g)};ed.renK=null;drawEd();try{await d.db().collection('cfg').doc('lists').set(CFG.v)}catch(x){toast('فشل، جرب تاني')}};erb.onclick=go;$('#eri').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}}}}
  document.querySelectorAll('[data-dg]').forEach(b=>b.onclick=async e=>{e.stopPropagation();const k=ed.grp;if(!k)return toast('اختار التبويب الأول');if(d.items().some(i=>i.grp===k)||d.stk().some(x=>x.item&&x.item.grp===k))return toast('فيه قطع في القسم ده');sync();if(ed.grp===k)ed.grp='';CFG.v={...CFG.v,grps:(CFG.v.grps||[]).filter(g=>g.k!==k),hg:d.GRPS().some(g=>g[0]===k)?[...(CFG.v.hg||[]),k]:(CFG.v.hg||[])};drawEd();try{await d.db().collection('cfg').doc('lists').set(CFG.v)}catch(x){toast('فشل، جرب تاني')}});
  document.querySelectorAll('[data-el]').forEach(b=>b.onclick=()=>{sync();ed.loc=ed.loc===b.dataset.el?'':b.dataset.el;drawEd()});
  document.querySelectorAll('[data-eg]').forEach(b=>b.onclick=()=>{sync();ed.grp=ed.grp===b.dataset.eg?'':b.dataset.eg;drawEd()});
  document.querySelectorAll('[data-rc]').forEach(b=>b.onclick=()=>{sync();ed.cols.splice(+b.dataset.rc,1);drawEd()});
  document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{sync();ed.sizes.splice(+b.dataset.d,1);drawEd()});
  $('#cn').onclick=()=>ed.id?show(ed.id):ed.stockId&&!ed.stockNew?stkShow(ed.stockId):close();
  const svRun=async()=>{sync();
    {const seen=new Set();for(const x of ed.sizes){const bt=x.t==='both',k=(bt?'b|'+String(x.a!=null?x.a:String(x.s).split(' / ')[0]).trim()+'|'+String(x.b!=null?x.b:(String(x.s).split(' / ')[1]||'')).trim():(x.t==='age'?'a|':'s|')+String(x.s).trim()).toLowerCase();if(!bt&&!String(x.s).trim())continue;if(seen.has(k))return toast('المقاس '+(bt?(x.a!=null?x.a:String(x.s).split(' / ')[0])+' / '+(x.b!=null?x.b:(String(x.s).split(' / ')[1]||'')):x.s)+' متكرر — ادمجه في صف واحد');seen.add(k)}}
    ed.name=(ed.cat||'');if(!ed.name.trim())return toast('اكتب الاسم');if(ed.price===''||+ed.price<0)return toast('اكتب السعر');if(JSON.stringify(ed.photos||[]).length>200000)return toast('الصور كتيرة، شيل بعضها');
    const SC=[...(ed.cols||[]),...(ed.cl&&ed.cl.trim()?[ed.cl.trim()]:[])];const sizes=ed.sizes.filter(x=>x.s.trim()).map(x=>saveSz(x,SC));
    const id=ed.id||ed.restoreId||ed.saveId||(ed.saveId=uid('i'));
    if(ed.stockId){try{const itm={name:ed.name.trim(),code:(ed.code||'').trim(),cat:ed.cat.trim(),color:SC.join('، '),price:+ed.price,...cstO(ed),sizes,loc:ed.loc||'',grp:ed.grp||''},ph=ed.photos||[],base={photo:ph[0]||'',photos:ph,note:itm.name,item:itm};
      if(ed.stockNew)await d.db().collection('stock').doc(ed.stockId).set({...base,ts:Date.now()});else await d.db().collection('stock').doc(ed.stockId).update(base);toast('اتحفظت');close()}catch(e){toast('الحفظ فشل، جرب تاني')}return}
    try{await d.db().collection('items').doc(id).set({name:ed.name.trim(),code:(ed.code||'').trim(),cat:ed.cat.trim(),color:[...(ed.cols||[]),...(ed.cl&&ed.cl.trim()?[ed.cl.trim()]:[])].join('، '),price:+ed.price,...cstO(ed),photo:(ed.photos||[])[0]||'',photos:ed.photos||[],sizes,loc:ed.loc||'',grp:ed.grp||''});if(ed.fromStock)await d.db().collection('stock').doc(ed.fromStock).delete();toast('اتحفظت');close()}
    catch(e){toast('الحفظ فشل، جرب تاني')}};
  /* ضغطة سريعة مرتين كانت بتحفظ القطعة مرتين: كل نداء كان بياخد رقم جديد.
     القفل ده متزامن (قبل أي await)، والرقم بيتخزن على المسودة فإعادة المحاولة
     بعد فشل بتكتب على نفس المستند بدل ما تعمل قطعة تانية. */
  let svBusy=false;
  $('#sv').onclick=async()=>{if(svBusy)return;svBusy=true;try{await svRun()}finally{svBusy=false}};
  if($('#dl'))$('#dl').onclick=()=>{const did=ed.id;ask('تحذف القطعة دي؟ سجل مبيعاتها هيفضل موجود.','أيوه، احذف',()=>delDoc('items',did))};
}
function photo(file){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>{
  const m=640,k=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  c.toBlob(async b=>{try{if(!navigator.onLine)throw 0;const a=await window.claude.use('assets');
    if(a){const r=await a.upload(b);return res(r.url)}}catch(e){}
    const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=rej;
    const c2=document.createElement('canvas');const k2=Math.min(1,360/Math.max(c.width,c.height));c2.width=c.width*k2;c2.height=c.height*k2;
    c2.getContext('2d').drawImage(c,0,0,c2.width,c2.height);c2.toBlob(b2=>fr.readAsDataURL(b2),'image/jpeg',.7)},'image/jpeg',.8)};
  im.onerror=rej;im.src=URL.createObjectURL(file)})}

function photoNew(file){return new Promise((res,rej)=>{
  const fr=new FileReader();fr.onerror=()=>rej(new Error('read'));
  fr.onload=()=>{const im=new Image();im.onerror=()=>rej(new Error('decode'));
    im.onload=()=>{const k=Math.min(1,640/Math.max(im.width,im.height)),c=document.createElement('canvas');
      c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      const small=()=>{const k2=Math.min(1,360/Math.max(c.width,c.height)),c2=document.createElement('canvas');c2.width=Math.round(c.width*k2);c2.height=Math.round(c.height*k2);c2.getContext('2d').drawImage(c,0,0,c2.width,c2.height);return c2.toDataURL('image/jpeg',.7)};
      const to=(ms,v)=>new Promise((r,j)=>setTimeout(()=>v?j(new Error('t')):r(null),ms));
      c.toBlob(async b=>{
        try{if(!navigator.onLine)throw 0;const a=await Promise.race([window.claude.use('assets'),to(6000)]);
          if(a&&b){const r=await Promise.race([a.upload(b),to(12000,1)]);if(r&&r.url)return res(r.url)}}catch(e){}
        res(small())},'image/jpeg',.8)};
    im.src=fr.result};
  fr.readAsDataURL(file)})}

/* the confirm dialog every screen uses: a question, one button that runs it */
function ask(msg,ok,fn){sheet(`<div class="nm" style="font-size:17px;line-height:1.6">${esc(msg)}</div><div style="display:flex;gap:8px;margin-top:16px"><button class="btn r grow" id="yes">${esc(ok)}</button><button class="btn g grow" id="no">رجوع</button></div>`);
  $('#no').onclick=close;$('#yes').onclick=async()=>{$('#yes').disabled=true;try{await fn();close()}catch(e){toast('فشل، جرب تاني');$('#yes').disabled=false}}}
function initGal(){const g=$('#gal');if(!g)return;const n=g.children.length,dir=getComputedStyle(g).direction==='rtl'?-1:1;
  const cur=()=>Math.round(Math.abs(g.scrollLeft)/(g.clientWidth+8));
  const go=i=>g.scrollTo({left:dir*Math.max(0,Math.min(n-1,i))*(g.clientWidth+8),behavior:'smooth'});
  g.onscroll=()=>{$('#gcn').textContent=(Math.min(n-1,cur())+1)+' / '+n};
  $('#gnx').onclick=()=>go(cur()+1);$('#gpv').onclick=()=>go(cur()-1)}

return {
  sheet, closeNow, close, show, edit, sync, fitIn, drawEd, photo, photoNew, ask, initGal,
  getEd: () => ed,
  setEd: (v: any) => { ed = v; },
};
}
