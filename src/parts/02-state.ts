
let db=null,items=[],stk=[],sales=[],days=[],expenses=[],salesLoaded=false,tab='inv',q='',cat='',gF='',lF='',lOpen=false,cfg={locs:[],grps:[],hg:[],hl:[],gn:{},sz:[]},range='today',ready=false,editSales=false,sq2='',stab='s',wday=-1,sview='n',lowF=false,lastBk=null,payF='all';
const LOW=2;
const $=s=>document.querySelector(s);
const LOCS=['أ','ب','ت','ث','ج'],GRPS=[['kg','أطفال بناتي'],['kb','أطفال أولادي'],['ab','كبار أولادي'],['ag','كبار بناتي']];
const allLocs=()=>[...LOCS.filter(l=>!(cfg.hl||[]).includes(l)),...(cfg.locs||[])],allGrps=()=>[...GRPS.filter(g=>!(cfg.hg||[]).includes(g[0])).map(g=>[g[0],(cfg.gn||{})[g[0]]||g[1]]),...(cfg.grps||[]).map(g=>[g.k,g.n])];
const grpName=k=>(allGrps().find(g=>g[0]===k)||['',''])[1];
const addRow=()=>`<div style="display:flex;gap:8px;margin:6px 0"><input id="eai" placeholder="${getEd().addMode==='l'?'اسم المكان الجديد':'اسم القسم الجديد'}" style="flex:1 1 0;min-width:0"><button class="btn g" id="eaa">إضافة</button></div>`;
const renLRow=()=>`<div style="display:flex;gap:8px;margin:6px 0"><input id="elri" value="${esc(getEd().renL)}" style="flex:1 1 0;min-width:0"><button class="btn g" id="elrb">حفظ</button></div>`; const renRow=()=>`<div style="display:flex;gap:8px;margin:6px 0"><input id="eri" value="${esc(grpName(getEd().renK))}" style="flex:1 1 0;min-width:0"><button class="btn g" id="erb">حفظ</button></div>`; 
const szPr=(it,x)=>spOf(it,x)!==+it.price?`<div class="sub" style="font-weight:600">${N(spOf(it,x))} ج</div>`:'';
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

