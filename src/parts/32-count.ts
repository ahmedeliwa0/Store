/* ---------- 21) جرد المخزون: كارت زي شاشة النواقص، والعدد بيتسجل بلمسة ---------- */
(function(){
  if(document.getElementById('jard-count'))return;
  const st=document.createElement('style');st.id='jard-count';
  st.textContent=[
    '#cl .ccard{border:1px solid var(--bd);border-radius:12px;padding:10px;margin-top:10px;background:var(--card)}',
    '#cl .chd{display:flex;gap:8px;align-items:center;min-width:0}',
    '#cl .cth{width:44px;height:44px;flex:0 0 44px;border-radius:8px;object-fit:cover;background:var(--bd);display:block}',
    '#cl .cthp{display:flex;align-items:center;justify-content:center;font-weight:800;color:var(--ac);font-size:16px}',
    '#cl .crows{margin-top:6px}',
    '#cl .cr{display:flex;gap:6px;align-items:center;padding:6px 0;border-top:1px solid var(--bd);font-size:13px;cursor:pointer}',
    '#cl .crec{color:var(--mut);font-size:12px;white-space:nowrap}',
    '#cl .cval{min-width:52px;text-align:center;font-weight:700}',
    '#cl .cd{min-width:52px;text-align:center;font-size:12px;font-weight:700}',
    '#cl .cin{width:62px;padding:4px 6px;font-size:15px;text-align:center;margin:0}'
  ].join('');
  document.head.appendChild(st)})();

function countSheet(){
  CNT={};
  sheet(`<div class="nm" style="font-size:18px">جرد المخزون</div><input id="cq" placeholder="ابحث بالاسم أو الكود أو اللون…" style="margin-top:8px"><div id="cl"></div>
  <div id="cs" class="sub" style="margin-top:12px;font-weight:700"></div><button class="btn" id="cap" style="margin-top:10px;width:100%;padding:14px;font-size:16px">تطبيق الفروق</button>`,()=>toolsSheet(),1);
  const sum=()=>{const R=cntRows().filter(r=>CNT[r.k]!=null),dif=R.filter(r=>CNT[r.k]!==r.rec),neg=dif.reduce((a,r)=>a+Math.min(0,CNT[r.k]-r.rec),0),pos=dif.reduce((a,r)=>a+Math.max(0,CNT[r.k]-r.rec),0);
    $('#cs').textContent=R.length?'اتعدّ '+R.length+' خانة • فيها فروق '+dif.length+(dif.length?' • نقص '+(-neg)+' • زيادة '+pos:''):'';return dif};
  const rowOf=k=>[...document.querySelectorAll('#cl .cr')].find(e=>e.dataset.k===k);
  const diffOf=k=>{const row=rowOf(k);if(!row)return;const el=row.querySelector('.cd'),rec=+row.dataset.r;
    if(CNT[k]==null){el.textContent='';el.style.color='';return}
    const d=CNT[k]-rec;
    el.textContent=d===0?'مطابق':(d>0?'زيادة ':'نقص ')+Math.abs(d);
    el.style.color=d===0?'var(--mut)':d>0?'var(--amb)':'var(--red)'};
  const valHTML=k=>CNT[k]==null?'<span class="mut">—</span>':'<b style="color:var(--ac)">'+CNT[k]+'</b>';
  const rowsOf=id=>cntRows().filter(r=>r.it.id===id);
  const card=it=>{
    const ph=photosOf(it)[0],sub=[it.code?'كود '+it.code:'',it.loc?'قسم '+it.loc:''].filter(Boolean).join(' • ');
    return `<div class="ccard" data-it="${it.id}">
      <div class="chd">${ph?`<img class="cth" src="${esc(ph)}" alt="" loading="lazy" decoding="async">`:`<div class="cth cthp">${tot(it)}</div>`}
        <div class="grow" style="min-width:0"><div class="nm" style="font-size:14px">${esc(it.name)}</div>
        <div class="sub" style="font-size:12px">${esc(sub)}</div></div></div>
      <div class="crows">${rowsOf(it.id).map(r=>`<div class="cr" data-k="${esc(r.k)}" data-r="${r.rec}">
        <span class="grow" style="min-width:0">${esc(r.c?szT(r.it.sizes[r.i])+' • '+r.c:szT(r.it.sizes[r.i]))}</span>
        <span class="crec">مسجل ${r.rec}</span><span class="cval">${valHTML(r.k)}</span><span class="cd" data-k="${esc(r.k)}"></span></div>`).join('')||'<div class="sub" style="margin-top:6px">مفيش مقاسات مسجلة</div>'}</div></div>`};
  const openEd=row=>{
    const k=row.dataset.k,r=+row.dataset.r,h=row.querySelector('.cval');if(!h)return;
    const cur=h.querySelector('input');if(cur){cur.focus();try{cur.select()}catch(e){}return}
    h.innerHTML=`<input class="cin" data-k="${esc(k)}" data-r="${r}" type="number" inputmode="numeric" min="0" enterkeyhint="done" value="${CNT[k]==null?'':CNT[k]}">`;
    const inp=h.querySelector('input');
    const commit=()=>{if(inp.value==='')delete CNT[k];else CNT[k]=Math.max(0,Math.floor(+inp.value)||0);diffOf(k);sum()};
    inp.oninput=commit;
    inp.onblur=()=>{commit();setTimeout(()=>{if(!h.isConnected)return;h.innerHTML=valHTML(k);diffOf(k)},0)};
    inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();inp.blur()}};
    setTimeout(()=>{try{inp.focus();inp.select()}catch(e){}},30)};
  const fill=()=>{const t=norm($('#cq').value),l=items.filter(i=>!t||norm([i.name,i.color,i.code,i.cat].join(' ')).includes(t));
    $('#cl').innerHTML=l.map(card).join('')||'<div class="empty">مفيش نتائج</div>';
    document.querySelectorAll('#cl .cr').forEach(row=>{row.onclick=()=>openEd(row)});
    document.querySelectorAll('#cl .cd').forEach(e=>{diffOf(e.dataset.k)})};
  $('#cq').oninput=fill;fill();sum();
  $('#cap').onclick=()=>{const dif=sum();if(!dif.length)return toast('مفيش فروق');
    ask('هتحدّث '+dif.length+' خانة فيها فروق في المخزون؟','أيوه، طبّق',async()=>{const by=new Map();dif.forEach(r=>{if(!by.has(r.it.id))by.set(r.it.id,{it:r.it,sz:r.it.sizes.map(cpS)});const x=by.get(r.it.id).sz[r.i],v=CNT[r.k];
        if(r.c){const e=(x.cq||[]).find(e=>e.c===r.c);if(e)e.q=v;x.q=x.cq.reduce((a,e)=>a+e.q,0)}else x.q=v});
      await Promise.all([...by.values()].map(o=>db.collection('items').doc(o.it.id).update({sizes:o.sz})));toast('اتحدّث المخزون')})}}

