
let stkMode=null;const stkSel=new Set();
let db=null,items=[],stk=[],sales=[],days=[],expenses=[],salesLoaded=false,tab='inv',q='',cat='',gF='',lF='',lOpen=false,cfg={locs:[],grps:[],hg:[],hl:[],gn:{},sz:[]},range='today',ed=null,ready=false,editSales=false,sq2='',stab='s',wday=-1,sview='n',lowF=false,lastBk=null,payF='all';
const LOW=2;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IC={gear:'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
rcpt:'<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
cam:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-2.93 1.41-1.41m11.32-11.32 1.41-1.41M2 12h2m16 0h2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41"/>',
auto:'<circle cx="12" cy="12" r="9"/><path style="fill:currentColor" d="M12 3v18a9 9 0 0 0 0-18Z"/>',
arrow:'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const N=n=>(Math.round((+n||0)*100)/100).toLocaleString('en-US');
const tot=it=>(it.sizes||[]).reduce((a,x)=>a+(+x.q||0),0);
const LOCS=['أ','ب','ت','ث','ج'],GRPS=[['kg','أطفال بناتي'],['kb','أطفال أولادي'],['ab','كبار أولادي'],['ag','كبار بناتي']];
const allLocs=()=>[...LOCS.filter(l=>!(cfg.hl||[]).includes(l)),...(cfg.locs||[])],allGrps=()=>[...GRPS.filter(g=>!(cfg.hg||[]).includes(g[0])).map(g=>[g[0],(cfg.gn||{})[g[0]]||g[1]]),...(cfg.grps||[]).map(g=>[g.k,g.n])];
const grpName=k=>(allGrps().find(g=>g[0]===k)||['',''])[1];
const addRow=()=>`<div style="display:flex;gap:8px;margin:6px 0"><input id="eai" placeholder="${ed.addMode==='l'?'اسم المكان الجديد':'اسم القسم الجديد'}" style="flex:1 1 0;min-width:0"><button class="btn g" id="eaa">إضافة</button></div>`;
const renLRow=()=>`<div style="display:flex;gap:8px;margin:6px 0"><input id="elri" value="${esc(ed.renL)}" style="flex:1 1 0;min-width:0"><button class="btn g" id="elrb">حفظ</button></div>`; const renRow=()=>`<div style="display:flex;gap:8px;margin:6px 0"><input id="eri" value="${esc(grpName(ed.renK))}" style="flex:1 1 0;min-width:0"><button class="btn g" id="erb">حفظ</button></div>`; 
function fBar(){const p=[];if(cat)p.push(cat);if(gF)p.push(grpName(gF));if(lF)p.push('مكان '+lF);if(lowF)p.push('الناقص');if(!p.length)return '';
  return `<div style="display:flex;justify-content:flex-end;margin:0 0 8px"><button class="chip" data-clr="1">مسح الفلاتر</button></div>`}

function fRows(){const gc=k=>items.filter(i=>i.grp===k&&(!lF||i.loc===lF)&&(!cat||i.cat===cat)).reduce((a,i)=>a+tot(i),0),lc=l=>items.filter(i=>i.loc===l&&(!gF||i.grp===gF)&&(!cat||i.cat===cat)).reduce((a,i)=>a+tot(i),0);
  const g=`<button class="chip ${lF?'on':''}" data-lt="1">الأقسام${lF?': '+lF:''} ${lOpen?'▴':'▾'}</button><button class="chip ${lowF?'on':''}" data-low="1" style="color:var(--amb)">الناقص (${items.filter(i=>tot(i)<=LOW&&(!cat||i.cat===cat)&&(!gF||i.grp===gF)&&(!lF||i.loc===lF)).length})</button><button class="chip ${!gF?'on':''}" data-g="">الكل</button>${allGrps().map(([k,n])=>`<button class="chip ${gF===k?'on':''}" data-g="${k}">${n} (${gc(k)})</button>`).join('')}`;
  const l=lOpen?`<button class="chip ${!lF?'on':''}" data-l="">كل الأماكن</button>${allLocs().map(l=>`<button class="chip ${lF===l?'on':''}" data-l="${l}">${l} (${lc(l)})</button>`).join('')}`:'';
  return [g,l]}

const spOf=(it,x)=>x&&x.pr!=null&&x.pr!==''&&+x.pr>=0?+x.pr:+it.price;
const cstO=e=>e.cost!==''&&e.cost!=null&&!isNaN(+e.cost)&&+e.cost>=0?{cost:+e.cost}:{};
const lpOf=(it,l)=>{const x=(it.sizes||[])[l.i],ce=x&&x.cq&&x.cq.find(e=>e.c===l.c);return (ce&&ce.pr!=null&&ce.pr!==''&&+ce.pr>=0)?+ce.pr:spOf(it,x)};
const cqPrGet=(x,c)=>{const e=(x.cq||[]).find(e=>e.c===c);return e&&e.pr!=null?e.pr:''};
const szPr=(it,x)=>spOf(it,x)!==+it.price?`<div class="sub" style="font-weight:600">${N(spOf(it,x))} ج</div>`:'';
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const hap=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
function toast(m,undo){const t=$('#toast');t.textContent=m;t.classList.remove('in');void t.offsetWidth;t.style.display='flex';t.classList.add('in');hap(undo?[14,40,14]:12);
  if(undo){const b=document.createElement('button');b.textContent='تراجع';b.className='tund';
    b.onclick=async()=>{b.disabled=true;clearTimeout(toast.h);try{await undo();t.textContent='اتراجع عن الحذف';hap(18)}catch(e){t.textContent='التراجع فشل'}toast.h=setTimeout(()=>t.style.display='none',1800)};t.appendChild(b)}
  clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',undo?2500:2600)}
async function delDoc(c,id){if(ROLE==='staff'&&(c==='items'||c==='expenses'||c==='stock'))return toast('مش مسموح للموظف');const arr={items:items,stock:stk,expenses:expenses}[c],o=arr.find(x=>x.id===id);if(!o)return;const {id:_,...data}=o;
  await db.collection(c).doc(id).delete();toast('اتحذفت',()=>db.collection(c).doc(id).set(data))}
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('.btn,.chip,.card,.tabs button'))hap(6)},{passive:true});
let thmMem=null;const MM=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
const THM=()=>{if(thmMem)return thmMem;try{return localStorage.getItem('jard-theme')||'dark'}catch(e){return'dark'}};
function applyTheme(){const m=THM();document.documentElement.dataset.jt=m==='auto'?(MM&&!MM.matches?'light':'dark'):m;try{const c=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();const t=document.querySelector('meta[name=theme-color]');if(t&&c)t.setAttribute('content',c)}catch(e){}}
function setTheme(t){thmMem=t;try{localStorage.setItem('jard-theme',t)}catch(e){}applyTheme();try{if(db&&ROLE==='admin')db.collection('cfg').doc('theme').set({m:t})}catch(e){}}
applyTheme();if(MM&&MM.addEventListener)MM.addEventListener('change',applyTheme);
{const inField=e=>e.target&&e.target.closest&&e.target.closest('input,textarea,select');
['contextmenu','selectstart','dragstart'].forEach(t=>document.addEventListener(t,e=>{if(!inField(e))e.preventDefault()}))}
let tabAnim=false;
function goTab(t){if(t===tab){render();return}const pv=viewState();tabAnim=true;tab=t;editSales=false;render();if(viewState().tab!==pv.tab)viewPush(pv)}
$('#t1').onclick=()=>goTab('inv');$('#t2').onclick=()=>goTab('sales');$('#t3').onclick=()=>goTab('stk');$('#tools').onclick=()=>toolsSheet();
function movePill(){const b=document.querySelector('.tabs button.on'),p=$('#pill');if(!b||!p)return;
  if(!movePill.init){p.style.transition='none';p.style.left=b.offsetLeft+'px';p.style.width=b.offsetWidth+'px';void p.offsetWidth;p.style.transition='';movePill.init=1}
  else{p.style.left=b.offsetLeft+'px';p.style.width=b.offsetWidth+'px'}}
window.addEventListener('resize',()=>{const p=$('#pill');if(p){p.style.transition='none';movePill.init=0;movePill();void p.offsetWidth;p.style.transition=''}});

