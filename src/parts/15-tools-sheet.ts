/* ---------- 6) أدوات: كل الأوامر الجديدة في مكان واحد ---------- */
function toolsSheet(){
  const admin=ROLE==='admin';
  sheet(`<div class="nm" style="font-size:18px">أدوات</div>
  <label>اليوم</label>${dayBar().replace('margin-bottom:10px','margin-bottom:0')}
  <label>التقارير والملفات</label>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
    ${admin?`<button class="btn g" id="trep" style="padding:14px;font-size:15px">📊 التقارير</button>`:''}
    <button class="btn g" id="tlow" style="padding:14px;font-size:15px">⚠️ النواقص</button>
    <button class="btn g" id="tcsv" style="padding:14px;font-size:15px">📄 تصدير CSV</button>
    <button class="btn g" id="tcnt" style="padding:14px;font-size:15px">🧮 جرد المخزون</button>
    <button class="btn g" id="tlbl" style="padding:14px;font-size:15px">🏷️ ملصقات باركود</button>
  </div>
  <label>المظهر</label><div class="chips" style="gap:8px;overflow:visible;flex-wrap:wrap">${[['dark','moon','داكن'],['light','sun','فاتح'],['auto','auto','تلقائي']].map(([k,i,t])=>`<button class="chip ${THM()===k?'on':''}" data-th="${k}" style="padding:12px 18px;font-size:16px">${ic(i)}${t}</button>`).join('')}</div>
  <button class="btn g" id="tdl" style="width:100%;margin-top:12px;padding:16px;font-size:16px">سجل الأيام (${days.filter(d=>d.close).length})</button>
  ${admin?`<button class="btn g" id="tbk" style="width:100%;margin-top:10px;padding:16px;font-size:16px">حفظ نسخة احتياطية</button>
  <label class="btn g" id="trl" style="display:block;position:relative;text-align:center;margin:10px 0 0;padding:16px;font-size:16px;color:var(--tx)">استرجاع من نسخة<input id="trs" type="file" style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label>`:''}
  <button class="btn g" id="tlo" style="width:100%;margin-top:10px;padding:16px;font-size:16px">تسجيل خروج</button>
  <div id="drw" hidden></div>
  <div class="sub" style="margin-top:12px;text-align:center;font-size:12px">${ROLE==='none'?'<span style="opacity:.75">جاري التحقق من الصلاحية…</span>':(window.USEREMAIL?esc(window.USEREMAIL):'<span style="opacity:.75">بدون إيميل</span>')+(ROLE==='admin'?' • مسؤول':ROLE==='staff'?' • موظف':ROLE==='pending'?' • موقوف':'')}</div>
  <div class="sub" style="margin-top:6px;text-align:center;font-size:11.5px;opacity:.65">الإصدار ${esc(APP_VER)}</div>
  ${admin?`<div style="margin-top:14px;padding-top:10px;border-top:1px solid var(--bd);text-align:center"><button id="tadv" style="background:none;border:0;color:var(--mut);font:inherit;font-size:12px;padding:8px 6px;text-decoration:underline;text-underline-offset:3px">إعدادات متقدمة</button></div>`:''}
  `);
  document.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{setTheme(b.dataset.th);toolsSheet()});
  if($('#de'))$('#de').onclick=dayEnd;if($('#ds'))$('#ds').onclick=dayStart;
  if($('#tlo'))$('#tlo').onclick=()=>window.__logout&&window.__logout();
  if($('#tcnt'))$('#tcnt').onclick=countSheet;$('#tdl').onclick=daysSheet;
  if($('#tlow'))$('#tlow').onclick=openReorder;
  if($('#tcsv'))$('#tcsv').onclick=openCsv;
  if($('#tlbl'))$('#tlbl').onclick=openLabels;
  if($('#trep'))$('#trep').onclick=openReports;
  if($('#tadv'))$('#tadv').onclick=openAdvanced;
  if($('#tbk'))$('#tbk').onclick=doBackup;
  if($('#trs'))$('#trs').onchange=e=>{const f=e.target.files[0];if(f)doRestore(f)}}

