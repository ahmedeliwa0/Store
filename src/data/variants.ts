/* The pure helpers a piece carries: its sizes, its colours, its photos, the
   availability of one size and colour, and how a sale line reads.

   Nothing here touches the page: every function is a function of the piece (or
   the line) it is handed, so it can be read and tested on its own. The pieces
   themselves and the store stay where they are; colSel and initGal, which do
   read the page, are not part of this file. Behaviour is unchanged. */

import { esc } from './text';

const payLbl=a=>{const p=a[0].pay;if(p==='wallet')return'محفظة إلكترونية';if(p==='split'){const w=a.reduce((t,x)=>t+(+x.wal||0),0),t=a.reduce((t,x)=>t+(+x.price||0),0);return'مقسّم: كاش '+N(t-w)+' + محفظة '+N(w)}return'كاش'};

const tlab=t=>t==='age'?'عمر':t==='both'?'مقاس وعمر':'مقاس';
const bothP=(a,b)=>[a&&'مقاس '+a,b&&'عمر '+b].filter(Boolean).join(' • ');
const szS=(t,s)=>{if(t!=='both')return tlab(t)+' '+s;s=String(s);const k=s.lastIndexOf(' / ');return k<0?'مقاس وعمر '+s:bothP(s.slice(0,k),s.slice(k+3))};
const hasAB=x=>x.t==='both'&&(x.a!=null||x.b!=null);
const szT=x=>hasAB(x)?bothP(x.a,x.b):szS(x.t,x.s);
const szH=x=>hasAB(x)?[x.a&&`<span class="mut">مقاس</span> <b>${esc(x.a)}</b>`,x.b&&`<span class="mut">عمر</span> <b>${esc(x.b)}</b>`].filter(Boolean).join(' <span class="mut">•</span> '):x.t==='both'?`<span class="mut">${esc(szS(x.t,x.s))}</span>`:`<span class="mut">${tlab(x.t)}</span> <b>${esc(x.s)}</b>`;
const cpS=x=>{const o={...x};if(x.cq)o.cq=x.cq.map(e=>({...e}));return o};
const cqGet=(x,c)=>{const e=(x.cq||[]).find(e=>e.c===c);return e?e.q:0};
const cqAdd=(x,c,d)=>{x.cq=x.cq||[];const e=x.cq.find(e=>e.c===c);if(e)e.q=Math.max(0,e.q+d);else x.cq.push({c,q:Math.max(0,d)})};
function avail(it,i,c){const x=it.sizes[i];if(!x)return 0;return x.cq&&x.cq.some(e=>e.c===c)?cqGet(x,c):x.q}
function rowData(r){const cq=[...r.querySelectorAll('.cqi')].map(i=>{const pv=r.querySelector('.cqp[data-c="'+i.dataset.c+'"]'),o={c:i.dataset.c,q:Math.max(0,+i.value||0)};if(pv&&pv.value!==''&&+pv.value>=0)o.pr=+pv.value;return o}),sq=r.querySelector('.sq');
  const t=r.querySelector('.st').value,ss=r.querySelector('.ss'),sa=r.querySelector('.sa'),sb=r.querySelector('.sb');
  const a=sa?sa.value:(ss?ss.value:''),b=sb?sb.value:'';
  const o={s:t==='both'?[a.trim(),b.trim()].filter(Boolean).join(' / '):(sa?(a||b):a),t,q:cq.length?cq.reduce((x,e)=>x+e.q,0):(+(sq&&sq.value)||0)};
  if(t==='both'){o.a=a;o.b=b}if(cq.length)o.cq=cq;const sp=r.querySelector('.spr');if(sp&&sp.value!==''&&+sp.value>=0)o.pr=+sp.value;return o}
function saveSz(x,SC){const o={s:x.s.trim(),t:x.t||'size'};if(x.t==='both'){o.a=(x.a||'').trim();o.b=(x.b||'').trim()}
  if(SC.length){o.cq=SC.map((c,i)=>{const cur=x.cq?x.cq.find(e=>e.c===c):null,e2={c,q:Math.max(0,cur?cur.q:(i?0:+x.q||0))};if(cur&&cur.pr!=null&&cur.pr!=='')e2.pr=+cur.pr;return e2});o.q=o.cq.reduce((a,e)=>a+e.q,0)}else o.q=Math.max(0,+x.q||0);if(x.pr!=null&&x.pr!==''&&!isNaN(+x.pr)&&+x.pr>=0)o.pr=+x.pr;return o}

function coverH(l){if(!l.length)return '<div class="ph">بدون صورة</div>';if(l.length===1)return `<img class="ph" src="${esc(l[0])}" alt="">`;
  const sh=l.slice(0,4),c=sh.length===2?2:2,more=l.length-4;
  return `<div class="ph" style="position:relative;display:grid;grid-template-columns:repeat(${c},minmax(0,1fr));grid-auto-rows:1fr;gap:2px;overflow:hidden;background:var(--bd)">${sh.map((u,i)=>`<img src="${esc(u)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;min-height:0;${sh.length===3&&i===0?'grid-row:span 2;':''}">`).join('')}${more>0?`<span style="position:absolute;bottom:4px;inset-inline-start:4px;background:rgba(0,0,0,.65);color:#fff;border-radius:9px;padding:1px 7px;font-size:12px;font-weight:700">+${more}</span>`:''}</div>`}
/* the piece's photos: the array is the one place they live now, and `photo`
   is the single field a document saved before the change still carries, so
   an old piece keeps its picture until its next save moves it into the array */
function photosOf(it){return it.photos&&it.photos.length?it.photos:(it.photo?[it.photo]:[])}
function gal(it){const p=photosOf(it);if(!p.length)return '';
  if(p.length===1)return `<img class="ph" style="border-radius:12px;max-height:300px" src="${esc(p[0])}" alt="">`;
  return `<div style="position:relative"><div class="gal" id="gal">${p.map(u=>`<img src="${esc(u)}" alt="">`).join('')}</div><div id="gcn" style="direction:ltr;unicode-bidi:isolate;position:absolute;bottom:8px;left:8px;background:#000a;color:#fff;border-radius:10px;padding:2px 10px;font-size:13px">1 / ${p.length}</div><button class="btn g" id="gnx" style="position:absolute;top:45%;left:6px;padding:6px 14px;opacity:.85">‹</button><button class="btn g" id="gpv" style="position:absolute;top:45%;right:6px;padding:6px 14px;opacity:.85">›</button></div>`}

function colorsOf(it){return ((it&&it.color)||'').split(/[,،\/]|\sو\s/).map(x=>x.trim()).filter(Boolean)}

function lineGroups(units){const L=new Map();units.forEach(x=>{const k=[x.itemId,x.color,x.size].join('|');if(!L.has(k))L.set(k,{units:[]});L.get(k).units.push(x)});return[...L.values()]}
function lineLabel(x){return esc(szS(x.st,x.size)+(x.color?' • '+x.color:''))}

export {
  payLbl,
  tlab, bothP, szS, hasAB, szT, szH,
  cpS, cqGet, cqAdd, avail, rowData, saveSz,
  coverH, photosOf, gal, colorsOf,
  lineGroups, lineLabel,
};
