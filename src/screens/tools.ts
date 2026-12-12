/* The tools sheet: one place for the day, the reports and files, the theme,
   the days log, the backup and the sign-out.

   It owns nothing; every action it offers is another screen's, so they all come
   in through the surface below. Behaviour is unchanged. */

export interface ToolsDeps {
  $: (sel: string) => any;
  ROLE: () => string;
  APP_VER: () => string;
  days: () => any[];
  sheet: (html: string, back?: any, lg?: boolean) => void;
  esc: (s: any) => string;
  ic: (n: string) => string;
  dayBar: () => string;
  THM: () => string;
  setTheme: (t: string) => void;
  dayEnd: () => void;
  dayStart: () => void;
  countSheet: () => void;
  daysSheet: () => void;
  openReorder: () => void;
  openCsv: () => void;
  openLabels: () => void;
  openReports: () => void;
  openAdvanced: () => void;
  doBackup: () => any;
  doRestore: (f: any) => any;
}

export function createTools(pg: ToolsDeps) {
  const $ = pg.$;
  const sheet = pg.sheet;

/* ---------- 6) أدوات: كل الأوامر الجديدة في مكان واحد ---------- */
function toolsSheet(){
  const admin=pg.ROLE()==='admin';
  pg.sheet(`<div class="nm" style="font-size:18px">أدوات</div>
  <label>اليوم</label>${pg.dayBar().replace('margin-bottom:10px','margin-bottom:0')}
  <label>التقارير والملفات</label>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
    ${admin?`<button class="btn g" id="trep" style="padding:14px;font-size:15px">📊 التقارير</button>`:''}
    <button class="btn g" id="tlow" style="padding:14px;font-size:15px">⚠️ النواقص</button>
    <button class="btn g" id="tcsv" style="padding:14px;font-size:15px">📄 تصدير CSV</button>
    <button class="btn g" id="tcnt" style="padding:14px;font-size:15px">🧮 جرد المخزون</button>
    <button class="btn g" id="tlbl" style="padding:14px;font-size:15px">🏷️ ملصقات باركود</button>
  </div>
  <label>المظهر</label><div class="chips" style="gap:8px;overflow:visible;flex-wrap:wrap">${[['dark','moon','داكن'],['light','sun','فاتح'],['auto','auto','تلقائي']].map(([k,i,t])=>`<button class="chip ${pg.THM()===k?'on':''}" data-th="${k}" style="padding:12px 18px;font-size:16px">${pg.ic(i)}${t}</button>`).join('')}</div>
  <button class="btn g" id="tdl" style="width:100%;margin-top:12px;padding:16px;font-size:16px">سجل الأيام (${pg.days().filter(d=>d.close).length})</button>
  ${admin?`<button class="btn g" id="tbk" style="width:100%;margin-top:10px;padding:16px;font-size:16px">حفظ نسخة احتياطية</button>
  <label class="btn g" id="trl" style="display:block;position:relative;text-align:center;margin:10px 0 0;padding:16px;font-size:16px;color:var(--tx)">استرجاع من نسخة<input id="trs" type="file" style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label>`:''}
  <button class="btn g" id="tlo" style="width:100%;margin-top:10px;padding:16px;font-size:16px">تسجيل خروج</button>
  <div id="drw" hidden></div>
  <div class="sub" style="margin-top:12px;text-align:center;font-size:12px">${pg.ROLE()==='none'?'<span style="opacity:.75">جاري التحقق من الصلاحية…</span>':(window.USEREMAIL?pg.esc(window.USEREMAIL):'<span style="opacity:.75">بدون إيميل</span>')+(pg.ROLE()==='admin'?' • مسؤول':pg.ROLE()==='staff'?' • موظف':pg.ROLE()==='pending'?' • موقوف':'')}</div>
  <div class="sub" style="margin-top:6px;text-align:center;font-size:11.5px;opacity:.65">الإصدار ${pg.esc(pg.APP_VER())}</div>
  ${admin?`<div style="margin-top:14px;padding-top:10px;border-top:1px solid var(--bd);text-align:center"><button id="tadv" style="background:none;border:0;color:var(--mut);font:inherit;font-size:12px;padding:8px 6px;text-decoration:underline;text-underline-offset:3px">إعدادات متقدمة</button></div>`:''}
  `);
  document.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{pg.setTheme(b.dataset.th);toolsSheet()});
  if(pg.$('#de'))pg.$('#de').onclick=pg.dayEnd;if(pg.$('#ds'))pg.$('#ds').onclick=pg.dayStart;
  if(pg.$('#tlo'))pg.$('#tlo').onclick=()=>window.__logout&&window.__logout();
  if(pg.$('#tcnt'))pg.$('#tcnt').onclick=pg.countSheet;pg.$('#tdl').onclick=pg.daysSheet;
  if(pg.$('#tlow'))pg.$('#tlow').onclick=pg.openReorder;
  if(pg.$('#tcsv'))pg.$('#tcsv').onclick=pg.openCsv;
  if(pg.$('#tlbl'))pg.$('#tlbl').onclick=pg.openLabels;
  if(pg.$('#trep'))pg.$('#trep').onclick=pg.openReports;
  if(pg.$('#tadv'))pg.$('#tadv').onclick=pg.openAdvanced;
  if(pg.$('#tbk'))pg.$('#tbk').onclick=pg.doBackup;
  if(pg.$('#trs'))pg.$('#trs').onchange=e=>{const f=e.target.files[0];if(f)pg.doRestore(f)}}


  return { toolsSheet };
}
