/* The shop's fixed lists: the locations and the groups a piece can sit in, the
   two rows the item editor adds one with, and the small price line a size shows
   when it costs something other than the piece's own price.

   The shop's own added lists come from the page's config. Behaviour is
   unchanged. */

import { N } from '../data/text';

export interface ListsDeps {
  cfg: () => any;
  getEd: () => any;
  esc: (s: any) => string;
  spOf: (it: any, x: any) => any;
}

export function createLists(pg: ListsDeps) {
const LOW=2;
const LOCS=['أ','ب','ت','ث','ج'],GRPS=[['kg','أطفال بناتي'],['kb','أطفال أولادي'],['ab','كبار أولادي'],['ag','كبار بناتي']];
const allLocs=()=>[...LOCS.filter(l=>!(pg.cfg().hl||[]).includes(l)),...(pg.cfg().locs||[])],allGrps=()=>[...GRPS.filter(g=>!(pg.cfg().hg||[]).includes(g[0])).map(g=>[g[0],(pg.cfg().gn||{})[g[0]]||g[1]]),...(pg.cfg().grps||[]).map(g=>[g.k,g.n])];
const grpName=k=>(allGrps().find(g=>g[0]===k)||['',''])[1];
const addRow=()=>`<div style="display:flex;gap:8px;margin:6px 0"><input id="eai" placeholder="${pg.getEd().addMode==='l'?'اسم المكان الجديد':'اسم القسم الجديد'}" style="flex:1 1 0;min-width:0"><button class="btn g" id="eaa">إضافة</button></div>`;
const renLRow=()=>`<div style="display:flex;gap:8px;margin:6px 0"><input id="elri" value="${pg.esc(pg.getEd().renL)}" style="flex:1 1 0;min-width:0"><button class="btn g" id="elrb">حفظ</button></div>`; const renRow=()=>`<div style="display:flex;gap:8px;margin:6px 0"><input id="eri" value="${pg.esc(grpName(pg.getEd().renK))}" style="flex:1 1 0;min-width:0"><button class="btn g" id="erb">حفظ</button></div>`; 
const szPr=(it,x)=>pg.spOf(it,x)!==+it.price?`<div class="sub" style="font-weight:600">${N(pg.spOf(it,x))} ج</div>`:'';
  return { LOW, LOCS, GRPS, allLocs, allGrps, grpName, addRow, renLRow, renRow, szPr };
}
