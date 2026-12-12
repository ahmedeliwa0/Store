
const LOW=2;
const $=s=>document.querySelector(s);
const LOCS=['أ','ب','ت','ث','ج'],GRPS=[['kg','أطفال بناتي'],['kb','أطفال أولادي'],['ab','كبار أولادي'],['ag','كبار بناتي']];
const allLocs=()=>[...LOCS.filter(l=>!(cfg.hl||[]).includes(l)),...(cfg.locs||[])],allGrps=()=>[...GRPS.filter(g=>!(cfg.hg||[]).includes(g[0])).map(g=>[g[0],(cfg.gn||{})[g[0]]||g[1]]),...(cfg.grps||[]).map(g=>[g.k,g.n])];
const grpName=k=>(allGrps().find(g=>g[0]===k)||['',''])[1];
const addRow=()=>`<div style="display:flex;gap:8px;margin:6px 0"><input id="eai" placeholder="${getEd().addMode==='l'?'اسم المكان الجديد':'اسم القسم الجديد'}" style="flex:1 1 0;min-width:0"><button class="btn g" id="eaa">إضافة</button></div>`;
const renLRow=()=>`<div style="display:flex;gap:8px;margin:6px 0"><input id="elri" value="${esc(getEd().renL)}" style="flex:1 1 0;min-width:0"><button class="btn g" id="elrb">حفظ</button></div>`; const renRow=()=>`<div style="display:flex;gap:8px;margin:6px 0"><input id="eri" value="${esc(grpName(getEd().renK))}" style="flex:1 1 0;min-width:0"><button class="btn g" id="erb">حفظ</button></div>`; 
const szPr=(it,x)=>spOf(it,x)!==+it.price?`<div class="sub" style="font-weight:600">${N(spOf(it,x))} ج</div>`:'';
/* the theme paints at the same point it always did: before the tabs are wired */
THEME.start();
const hap=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
/* the tabs, their pill and the touch guards */
TABS.start();

