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
function render(){
  if(window.__drag)return;if(tab!=='stk'&&(stkMode||stkSel.size)){stkMode=null;stkSel.clear()}
  $('#t1').className=tab==='inv'?'on':'';$('#t2').className=tab==='sales'?'on':'';$('#t3').className=tab==='stk'?'on':'';movePill();
  if(!db)return;bkBan();
  if(document.activeElement&&document.activeElement.id==='sq'){grid();return}
  if(document.activeElement&&document.activeElement.id==='sq2'){salesList();return}
  tab==='inv'?renderInv():tab==='sales'?renderSales():renderStock();
  if(tabAnim){const v=$('#view');v.classList.remove('fadein');void v.offsetWidth;v.classList.add('fadein');tabAnim=false}
}
const ytop=id=>{const a=$(id);return a?a.getBoundingClientRect().top:null};
const anch=(y0,id)=>{const sh=$('.sh'),a=$(id);if(y0==null||!sh||!a)return;sh.scrollTop+=a.getBoundingClientRect().top-y0};
const lockS=on=>{const v=on?'hidden':'';document.documentElement.style.overflow=v;document.body.style.overflow=v};
