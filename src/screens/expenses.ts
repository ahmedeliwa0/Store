/* The expenses: the list under the sales screen and the sheet that adds,
   edits and deletes one. The data, the money text and the modal come from the
   page. Behaviour is unchanged. */

import { N } from '../data/text';

export interface ExpensesDeps {
  $: (sel: string) => any;
  sheet: (html: string, back?: any, lg?: boolean) => void;
  toast: (m: string, undo?: any) => void;
  ask: (msg: string, ok: string, fn: () => any) => void;
  db: () => any;
  uid: (prefix: string) => string;
  delDoc: (coll: string, id: string) => any;
  esc: (s: any) => string;
  toLocal: (ts: number) => string;
  norm: (s: any) => string;
  dy: (ts: number) => string;
  rng: () => [number, number];
  sq2: () => string;
  expenses: () => any[];
  close: () => void;
}

export function createExpenses(pg: ExpensesDeps) {
  const $ = pg.$;
  const sheet = pg.sheet;

const ECATS=['مواصلات','نظافة','تغليف','أخرى'];
function expList(){
  const [from,to]=pg.rng(),inR=ts=>ts>=from&&ts<to,t=pg.norm(pg.sq2());
  const l=pg.expenses().filter(e=>inR(e.ts)&&(!t||pg.norm([e.title,e.cat,e.note,e.amount].join(' ')).includes(t)));
  pg.$('#slist').innerHTML='<div style="display:flex;justify-content:flex-end;margin:0 0 10px"><button class="btn" id="ae" style="font-size:13px;padding:7px 14px">+ إضافة مصروف</button></div>'+(l.length?l.map(e=>`<div class="sale" data-ex="${pg.esc(e.id)}" style="cursor:pointer"><div class="grow"><div class="nm">${pg.esc(e.title||e.cat||'مصروف')}${e.cat&&e.title?` <span class="mut" style="font-weight:400;font-size:12px">• ${pg.esc(e.cat)}</span>`:''}</div><div class="sub">${pg.dy(e.ts)}${e.note?' • '+pg.esc(e.note):''}</div></div><b class="xp">−${N(e.amount)} ج</b></div>`).join(''):`<div class="empty">${t?'مفيش نتائج':'مفيش مصاريف في الفترة دي'}</div>`);
  pg.$('#ae').onclick=()=>expSheet();
  document.querySelectorAll('[data-ex]').forEach(r=>r.onclick=()=>expSheet(pg.expenses().find(e=>e.id===r.dataset.ex)));
}
function expSheet(e){
  const isE=!!e;let cat=isE?(e.cat||''):'';
  pg.sheet(`<div class="nm" style="font-size:17px">${isE?'تعديل مصروف':'مصروف جديد'}</div>
  <label>المبلغ (ج)</label><input id="xa" type="number" inputmode="decimal" placeholder="0" value="${isE?pg.esc(e.amount):''}">
  <label>النوع</label><div class="chips" style="flex-wrap:wrap;padding-top:0">${ECATS.map(c=>`<button type="button" class="chip xc ${c===cat?'on':''}" data-c="${pg.esc(c)}">${pg.esc(c)}</button>`).join('')}</div>
  <label>بيان</label><input id="xt" value="${isE?pg.esc(e.title||''):''}">
  <label>التاريخ والوقت</label><input id="xd" type="datetime-local" value="${pg.toLocal(isE?e.ts:Date.now())}">
  <button class="btn" id="xs" style="margin-top:14px;width:100%">${isE?'حفظ التعديل':'حفظ المصروف'}</button>
  ${isE?'<button class="btn r" id="xdl" style="margin-top:8px;width:100%">حذف المصروف</button>':''}`);
  document.querySelectorAll('.xc').forEach(b=>b.onclick=()=>{cat=cat===b.dataset.c?'':b.dataset.c;document.querySelectorAll('.xc').forEach(x=>x.classList.toggle('on',x.dataset.c===cat))});
  pg.$('#xs').onclick=async()=>{
    const a=+pg.$('#xa').value;if(!(a>0))return pg.toast('اكتب المبلغ');
    const tv=pg.$('#xd').value?new Date(pg.$('#xd').value).getTime():NaN,ts=isFinite(tv)?tv:Date.now();
    pg.$('#xs').disabled=true;
    try{await pg.db().collection('expenses').doc(isE?e.id:pg.uid('x')).set({amount:a,cat,title:pg.$('#xt').value.trim(),note:isE?(e.note||''):'',ts});pg.toast(isE?'اتعدل المصروف':'اتسجل المصروف');pg.close()}
    catch(x){pg.toast('فشل، جرب تاني');pg.$('#xs').disabled=false}
  };
  if(isE)pg.$('#xdl').onclick=()=>pg.ask('تحذف المصروف ده؟','أيوه، احذف',()=>pg.delDoc('expenses',e.id));
  if(!isE)pg.$('#xa').focus();
}

  return { expList, expSheet, ECATS };
}
