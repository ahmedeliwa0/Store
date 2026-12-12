/* The stock count (جرد المخزون): every size and colour of every piece on one
   card, the shop types what it counted, and the screen shows the difference and
   writes it back.

   The counted numbers and the row builder belong to this screen; the pieces,
   the store and the sheet helpers come in through the surface below. Behaviour
   is unchanged. */

export interface CountDeps {
  items: () => any[];
  $: (sel: string) => any;
  db: () => any;
  sheet: (html: string, back?: any, lg?: boolean) => void;
  esc: (s: any) => string;
  norm: (s: any) => string;
  photosOf: (x: any) => any[];
  tot: (x: any) => number;
  szT: (x: any) => string;
  cqGet: (x: any, c: string) => number;
  cpS: (x: any) => any;
  toast: (m: string, undo?: any) => void;
  ask: (msg: string, ok: string, fn: () => any) => void;
  /** the tools sheet, which is where this screen goes back to */
  toolsSheet: () => void;
}

export function createCountScreen(d: CountDeps) {
  let CNT: Record<string, number> = {};

function cntRows(){const r=[];d.items().forEach(it=>(it.sizes||[]).forEach((x,i)=>{const cs=x.cq&&x.cq.length?x.cq.map(e=>e.c):[''];cs.forEach(c=>r.push({it,i,c,k:it.id+'|'+i+'|'+c,rec:c?d.cqGet(x,c):(+x.q||0)}))}));return r}

function countSheet(){
  CNT={};
  d.sheet(`<div class="nm" style="font-size:18px">جرد المخزون</div><input id="cq" placeholder="ابحث بالاسم أو الكود أو اللون…" style="margin-top:8px"><div id="cl"></div>
  <div id="cs" class="sub" style="margin-top:12px;font-weight:700"></div><button class="btn" id="cap" style="margin-top:10px;width:100%;padding:14px;font-size:16px">تطبيق الفروق</button>`,()=>d.toolsSheet(),1);
  const sum=()=>{const R=cntRows().filter(r=>CNT[r.k]!=null),dif=R.filter(r=>CNT[r.k]!==r.rec),neg=dif.reduce((a,r)=>a+Math.min(0,CNT[r.k]-r.rec),0),pos=dif.reduce((a,r)=>a+Math.max(0,CNT[r.k]-r.rec),0);
    d.$('#cs').textContent=R.length?'اتعدّ '+R.length+' خانة • فيها فروق '+dif.length+(dif.length?' • نقص '+(-neg)+' • زيادة '+pos:''):'';return dif};
  const rowOf=k=>[...document.querySelectorAll('#cl .cr')].find(e=>e.dataset.k===k);
  const diffOf=k=>{const row=rowOf(k);if(!row)return;const el=row.querySelector('.cd'),rec=+row.dataset.r;
    if(CNT[k]==null){el.textContent='';el.style.color='';return}
    const d=CNT[k]-rec;
    el.textContent=d===0?'مطابق':(d>0?'زيادة ':'نقص ')+Math.abs(d);
    el.style.color=d===0?'var(--mut)':d>0?'var(--amb)':'var(--red)'};
  const valHTML=k=>CNT[k]==null?'<span class="mut">—</span>':'<b style="color:var(--ac)">'+CNT[k]+'</b>';
  const rowsOf=id=>cntRows().filter(r=>r.it.id===id);
  const card=it=>{
    const ph=d.photosOf(it)[0],sub=[it.code?'كود '+it.code:'',it.loc?'قسم '+it.loc:''].filter(Boolean).join(' • ');
    return `<div class="ccard" data-it="${it.id}">
      <div class="chd">${ph?`<img class="cth" src="${d.esc(ph)}" alt="" loading="lazy" decoding="async">`:`<div class="cth cthp">${d.tot(it)}</div>`}
        <div class="grow" style="min-width:0"><div class="nm" style="font-size:14px">${d.esc(it.name)}</div>
        <div class="sub" style="font-size:12px">${d.esc(sub)}</div></div></div>
      <div class="crows">${rowsOf(it.id).map(r=>`<div class="cr" data-k="${d.esc(r.k)}" data-r="${r.rec}">
        <span class="grow" style="min-width:0">${d.esc(r.c?d.szT(r.it.sizes[r.i])+' • '+r.c:d.szT(r.it.sizes[r.i]))}</span>
        <span class="crec">مسجل ${r.rec}</span><span class="cval">${valHTML(r.k)}</span><span class="cd" data-k="${d.esc(r.k)}"></span></div>`).join('')||'<div class="sub" style="margin-top:6px">مفيش مقاسات مسجلة</div>'}</div></div>`};
  const openEd=row=>{
    const k=row.dataset.k,r=+row.dataset.r,h=row.querySelector('.cval');if(!h)return;
    const cur=h.querySelector('input');if(cur){cur.focus();try{cur.select()}catch(e){}return}
    h.innerHTML=`<input class="cin" data-k="${d.esc(k)}" data-r="${r}" type="number" inputmode="numeric" min="0" enterkeyhint="done" value="${CNT[k]==null?'':CNT[k]}">`;
    const inp=h.querySelector('input');
    const commit=()=>{if(inp.value==='')delete CNT[k];else CNT[k]=Math.max(0,Math.floor(+inp.value)||0);diffOf(k);sum()};
    inp.oninput=commit;
    inp.onblur=()=>{commit();setTimeout(()=>{if(!h.isConnected)return;h.innerHTML=valHTML(k);diffOf(k)},0)};
    inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();inp.blur()}};
    setTimeout(()=>{try{inp.focus();inp.select()}catch(e){}},30)};
  const fill=()=>{const t=d.norm(d.$('#cq').value),l=d.items().filter(i=>!t||d.norm([i.name,i.color,i.code,i.cat].join(' ')).includes(t));
    d.$('#cl').innerHTML=l.map(card).join('')||'<div class="empty">مفيش نتائج</div>';
    document.querySelectorAll('#cl .cr').forEach(row=>{row.onclick=()=>openEd(row)});
    document.querySelectorAll('#cl .cd').forEach(e=>{diffOf(e.dataset.k)})};
  d.$('#cq').oninput=fill;fill();sum();
  d.$('#cap').onclick=()=>{const dif=sum();if(!dif.length)return d.toast('مفيش فروق');
    d.ask('هتحدّث '+dif.length+' خانة فيها فروق في المخزون؟','أيوه، طبّق',async()=>{const by=new Map();dif.forEach(r=>{if(!by.has(r.it.id))by.set(r.it.id,{it:r.it,sz:r.it.sizes.map(cpS)});const x=by.get(r.it.id).sz[r.i],v=CNT[r.k];
        if(r.c){const e=(x.cq||[]).find(e=>e.c===r.c);if(e)e.q=v;x.q=x.cq.reduce((a,e)=>a+e.q,0)}else x.q=v});
      await Promise.all([...by.values()].map(o=>d.db().collection('d.items()').doc(o.it.id).update({sizes:o.sz})));d.toast('اتحدّث المخزون')})}}

  return { countSheet };
}
