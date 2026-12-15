/* الإعدادات: صفحة كاملة، مش شيت.

   القايمة الرأسية: الحساب (وجواه النسخة الاحتياطية)، البيانات والتقارير،
   المظهر، إعدادات متقدمة، وتسجيل خروج آخر صف. كل صف بيفتح صفحة كاملة جوه نفس
   الصفحة، والرجوع بيرجع خطوة واحدة: من الصفحة الفرعية للقايمة، ومن القايمة
   للتاب اللي إحنا فيه.

   المنطق كله بتاع غيره: النسخة الاحتياطية من backup.ts، والتقارير وCSV
   والملصقات والجرد من شاشاتها، والمستخدمين من users.ts. الملف ده عرض بس. */

export interface SettingsDeps {
  ROLE: () => string;
  APP_VER: () => string;
  EMAIL: () => string;
  THM: () => string;
  setTheme: (t: string) => void;
  days: () => any[];
  ic: (n: string) => string;
  esc: (s: any) => string;
  toast: (m: string) => void;
  doBackup: () => any;
  doRestore: (f: any) => any;
  openReports: () => void;
  openReorder: () => void;
  openCsv: () => void;
  openLabels: () => void;
  countSheet: () => void;
  daysSheet: () => void;
  openUsers: () => void;
  logout: () => void;
  navPush: (up: any) => void;
}

export function createSettings(pg: SettingsDeps) {
  let el: any = null;
  let page = '';

  const role = () => pg.ROLE();
  const admin = () => role() === 'admin';
  const roleLbl = () => role() === 'admin' ? 'مسؤول' : role() === 'staff' ? 'موظف'
    : role() === 'pending' ? 'موقوف' : role() === 'none' ? 'مش محددة' : '';

  const chev = () => `<span class="mut" style="display:flex;transform:scaleX(-1)">${pg.ic('arrow')}</span>`;

  /* a row of the list: a title, a line under it, and the arrow that says it
     opens a page */
  const row = (key: string, title: string, sub: string, danger = false) =>
    `<button class="btn g" data-setrow="${key}" style="width:100%;display:flex;align-items:center;gap:10px;margin-top:8px;padding:14px;text-align:start">
      <span style="flex:1 1 0;min-width:0">
        <span class="nm" style="font-size:15px;display:block;${danger ? 'color:var(--red)' : ''}">${title}</span>
        ${sub ? `<span class="sub" style="display:block;font-size:12px;margin-top:3px;font-weight:400">${sub}</span>` : ''}
      </span>${danger ? '' : chev()}
    </button>`;

  const head = (title: string, back: boolean) =>
    `<div style="display:flex;align-items:center;gap:10px;padding:6px 0 10px">
      ${back ? `<button class="btn g" id="setback" style="padding:8px 12px;transform:scaleX(-1)">${pg.ic('arrow')}</button>` : ''}
      <div class="nm" style="font-size:19px">${title}</div>
    </div>`;

  function listPage() {
    const n = pg.days().filter((d: any) => d.close).length;
    return head('الإعدادات', false)
      + row('account', 'الحساب', pg.EMAIL() ? pg.esc(pg.EMAIL()) + (roleLbl() ? ' • ' + roleLbl() : '') : 'النسخة الاحتياطية')
      + row('data', 'البيانات والتقارير', `التقارير والنواقص وCSV والجرد والملصقات وسجل الأيام (${n})`)
      + row('theme', 'المظهر', pg.THM() === 'dark' ? 'داكن' : pg.THM() === 'light' ? 'فاتح' : 'تلقائي')
      + (admin() ? row('adv', 'إعدادات متقدمة', 'المستخدمين والصلاحيات') : '')
      + row('out', 'تسجيل خروج', '', true);
  }

  function accountPage() {
    return head('الحساب', true)
      + `<div class="sub" style="margin-top:6px;font-size:12px;text-align:center">${pg.EMAIL() ? pg.esc(pg.EMAIL()) : 'بدون إيميل'}${roleLbl() ? ' • ' + roleLbl() : ''}</div>`
      + `<div class="sub" style="margin-top:4px;font-size:11.5px;text-align:center;opacity:.65">الإصدار ${pg.esc(pg.APP_VER())}</div>`
      + `<button class="btn g" id="setbk" style="width:100%;margin-top:16px;padding:16px;font-size:16px">حفظ نسخة احتياطية</button>`
      + `<label class="btn g" id="setrl" style="display:block;position:relative;text-align:center;margin:10px 0 0;padding:16px;font-size:16px;color:var(--tx)">استرجاع من نسخة<input id="setrs" type="file" style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label>`;
  }

  function dataPage() {
    return head('البيانات والتقارير', true)
      + `<div class="sub" style="margin-top:4px;font-size:12px">كل حاجة بتطلع من هنا ملف أو شاشة</div>`
      + `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px">
          ${admin() ? `<button class="btn g" id="setrep" style="padding:14px;font-size:15px">📊 التقارير</button>` : ''}
          <button class="btn g" id="setlow" style="padding:14px;font-size:15px">⚠️ النواقص</button>
          <button class="btn g" id="setcsv" style="padding:14px;font-size:15px">📄 تصدير CSV</button>
          <button class="btn g" id="setcnt" style="padding:14px;font-size:15px">🧮 جرد المخزون</button>
          <button class="btn g" id="setlbl" style="padding:14px;font-size:15px">🏷️ ملصقات باركود</button>
        </div>`
      + `<button class="btn g" id="setdays" style="width:100%;margin-top:10px;padding:16px;font-size:16px">سجل الأيام (${pg.days().filter((d: any) => d.close).length})</button>`;
  }

  function themePage() {
    const t = pg.THM();
    const one = (k: string, i: string, lb: string) =>
      `<button class="chip ${t === k ? 'on' : ''}" data-setth="${k}" style="flex:1 1 0;justify-content:center;padding:14px 10px;font-size:16px">${pg.ic(i)}${lb}</button>`;
    return head('المظهر', true)
      + `<div class="sub" style="margin-top:4px;font-size:12px">الوضع اللي بيفتح بيه التطبيق</div>`
      + `<div class="chips" style="gap:8px;overflow:visible;flex-wrap:wrap;padding-top:12px">${one('dark', 'moon', 'داكن')}${one('light', 'sun', 'فاتح')}${one('auto', 'auto', 'تلقائي')}</div>`;
  }

  function advPage() {
    return head('إعدادات متقدمة', true)
      + `<div class="sub" style="margin-top:4px;font-size:12px">أدوات صاحب المحل. مش محتاجها في الشغل اليومي.</div>`
      + `<button class="btn g" id="setusr" style="width:100%;margin-top:14px;padding:15px;font-size:15px;text-align:start">👥 المستخدمين والصلاحيات<div class="sub" style="font-weight:400;font-size:12px;margin-top:3px">مين يقدر يفتح التطبيق، ودور كل واحد</div></button>`
      + `<div class="sub" style="margin-top:12px;font-size:12px">الصلاحية بتتقرأ من مستند users/{uid} في القاعدة.</div>`;
  }

  function body() {
    return page === 'account' ? accountPage()
      : page === 'data' ? dataPage()
      : page === 'theme' ? themePage()
      : page === 'adv' ? advPage()
      : listPage();
  }

  function paint() {
    if (!el) {
      el = document.createElement('div');
      el.id = 'setpg';
      el.dir = 'rtl';
      el.className = 'setpg';
      document.body.appendChild(el);
    }
    el.innerHTML = body();
    bind();
  }

  function bind() {
    const q = (s: string) => el.querySelector(s);
    const back = q('#setback');
    if (back) back.onclick = () => go('');
    el.querySelectorAll('[data-setrow]').forEach((b: any) => {
      b.onclick = () => {
        const k = b.dataset.setrow;
        if (k === 'out') { close(); pg.logout(); return }
        go(k);
      };
    });
    if (q('#setbk')) q('#setbk').onclick = () => pg.doBackup();
    if (q('#setrs')) q('#setrs').onchange = (e: any) => { const f = e.target.files[0]; if (f) pg.doRestore(f) };
    if (q('#setrep')) q('#setrep').onclick = () => { close(); pg.openReports() };
    if (q('#setlow')) q('#setlow').onclick = () => { close(); pg.openReorder() };
    if (q('#setcsv')) q('#setcsv').onclick = () => { close(); pg.openCsv() };
    if (q('#setcnt')) q('#setcnt').onclick = () => { close(); pg.countSheet() };
    if (q('#setlbl')) q('#setlbl').onclick = () => { close(); pg.openLabels() };
    if (q('#setdays')) q('#setdays').onclick = () => { close(); pg.daysSheet() };
    if (q('#setusr')) q('#setusr').onclick = () => { close(); pg.openUsers() };
    el.querySelectorAll('[data-setth]').forEach((b: any) => {
      b.onclick = () => { pg.setTheme(b.dataset.setth); paint() };
    });
  }

  /* كل خطوة بتسجّل مستوى رجوع، فالرجوع بيرجع صفحة صفحة */
  function go(p: string) {
    const from = page;
    page = p;
    paint();
    pg.navPush(() => { page = from; if (el) paint(); else close() });
  }

  function openSettings(p = '') {
    const wasOpen = !!el;
    page = p;
    paint();
    if (!wasOpen) pg.navPush(() => close());
  }

  function close() {
    if (!el) return;
    el.remove();
    el = null;
    page = '';
  }

  return { openSettings, closeSettings: close, current: () => page };
}
