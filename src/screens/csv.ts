/* CSV export: the pieces, the sales, the expenses and the shortages, as a file
   the shop opens in Excel or Google Sheets.

   The chosen period belongs to this screen and lives here. The rows come from
   the page's data through the surface below, and the date helpers come from the
   text module. Behaviour is unchanged. */

import { csvDate, csvDay } from '../data/text';

export interface CsvDeps {
  $: (sel: string) => any;
  items: () => any[];
  sales: () => any[];
  expenses: () => any[];
  /** the order numbers built by the sales screen */
  NUMS: () => Map<string, number>;
  okey: (s: any) => string;
  grpName: (k: string) => string;
  colorsOf: (it: any) => string[];
  szT: (x: any) => string;
  costOf: (s: any) => any;
  lowRows: () => any[];
  downloadCSV: (name: string, rows: any[]) => void;
  sheet: (html: string, back?: any, lg?: boolean) => void;
  toolsSheet: () => void;
}

export function createCsv(pg: CsvDeps) {
  const $ = pg.$;
  const sheet = pg.sheet;
  const toolsSheet = pg.toolsSheet;

/* ---------- 9) تصدير CSV ---------- */
let csvR='all';
function csvRange(){
  const now=new Date(),d0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  if(csvR==='today')return{from:d0.getTime(),to:Infinity};
  if(csvR==='week'){const a=new Date(d0);a.setDate(a.getDate()-6);return{from:a.getTime(),to:Infinity}}
  if(csvR==='month')return{from:new Date(now.getFullYear(),now.getMonth(),1).getTime(),to:Infinity};
  return{from:0,to:Infinity}}
function csvItems(){
  const rows=[['الاسم','الكود','النوع','القسم','التبويب','الألوان','سعر البيع','سعر الشراء','المقاس','نوع المقاس','العدد','لكل لون']];
  pg.items().forEach(it=>(it.sizes||[]).forEach(x=>rows.push([it.name,it.code||'',it.cat||'',it.loc||'',it.grp?pg.grpName(it.grp):'',pg.colorsOf(it).join(' / '),
    +it.price||0,it.cost==null?'':it.cost,pg.szT(x),x.t==='age'?'عمر':x.t==='both'?'مقاس وعمر':'مقاس',+x.q||0,
    (x.cq||[]).map(e=>e.c+':'+e.q).join(' | ')])));
  pg.downloadCSV('jard-items-'+csvDay(Date.now())+'.csv',rows)}
function csvSales(){
  const {from,to}=csvRange(),inR=t=>t>=from&&t<to;
  const rows=[['رقم الأوردر','التاريخ','القطعة','الكود','المقاس','اللون','السعر الأصلي','سعر البيع','سعر الشراء','طريقة الدفع','العميل','الهاتف','مرتجع','المبلغ المرتجع','استبدال']];
  pg.sales().filter(s=>inR(s.ts)).sort((a,b)=>a.ts-b.ts).forEach(s=>rows.push([(pg.NUMS().get(pg.okey(s))||''),csvDate(s.ts),s.name||'',s.code||'',s.size||'',s.color||'',
    s.list||0,s.price||0,pg.costOf(s)==null?'':pg.costOf(s),s.pay==='wallet'?'محفظة':s.pay==='split'?'مقسّم':'كاش',s.cname||'',s.cphone||'',s.ret?'نعم':'',s.ret?(s.refund||0):'',s.exch?'نعم':'']));
  pg.downloadCSV('jard-sales-'+csvDay(Date.now())+'.csv',rows)}
function csvExpenses(){
  const {from,to}=csvRange(),inR=t=>t>=from&&t<to;
  const rows=[['التاريخ','النوع','البيان','ملاحظات','المبلغ']];
  pg.expenses().filter(e=>inR(e.ts)).sort((a,b)=>a.ts-b.ts).forEach(e=>rows.push([csvDate(e.ts),e.cat||'',e.title||'',e.note||'',+e.amount||0]));
  pg.downloadCSV('jard-expenses-'+csvDay(Date.now())+'.csv',rows)}
function openCsv(){
  pg.sheet(`<div class="nm" style="font-size:18px">تصدير CSV</div><div class="sub">الملف بينزل على الجهاز ويفتح في Excel أو Google Sheets بالعربي</div>
  <label>الفترة (للمبيعات والمصاريف)</label>
  <div class="chips" style="flex-wrap:wrap;overflow:visible;padding:0">${[['today','النهارده'],['week','آخر 7 أيام'],['month','الشهر ده'],['all','الكل']].map(([k,l])=>`<button class="chip ${csvR===k?'on':''}" data-cr="${k}">${l}</button>`).join('')}</div>
  <button class="btn g" id="cvi" style="width:100%;margin-top:12px;padding:16px;font-size:16px">القطع والمقاسات (${pg.items().length})</button>
  <button class="btn g" id="cvs" style="width:100%;margin-top:10px;padding:16px;font-size:16px">المبيعات (${pg.sales().length} قطعة)</button>
  <button class="btn g" id="cvx" style="width:100%;margin-top:10px;padding:16px;font-size:16px">المصاريف (${pg.expenses().length})</button>
  <button class="btn g" id="cvl" style="width:100%;margin-top:10px;padding:16px;font-size:16px">النواقص (${pg.lowRows().length} مقاس)</button>`,pg.toolsSheet);
  document.querySelectorAll('[data-cr]').forEach(b=>b.onclick=()=>{csvR=b.dataset.cr;openCsv()});
  pg.$('#cvi').onclick=csvItems;pg.$('#cvs').onclick=csvSales;pg.$('#cvx').onclick=csvExpenses;
  pg.$('#cvl').onclick=()=>pg.downloadCSV('jard-low-stock-'+csvDay(Date.now())+'.csv',
    [['القطعة','الكود','القسم','المقاس','اللون','المتاح']].concat(pg.lowRows().map(r=>[r.it.name,r.it.code||'',r.it.loc||'',pg.szT(r.x),r.c||'',r.q])));
}


  return { csvItems, csvSales, csvExpenses, openCsv };
}
