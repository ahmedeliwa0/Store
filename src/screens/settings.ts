/* الإعدادات: صفحة كاملة، مش شيت.

   قايمة صفوف نص بسيطة على خلفية الصفحة — من غير كروت ولا حدود ولا أسهم — زي
   دراور يومي: الصفوف متباعدة بالتساوي، النص على اليمين، الترس جنب العنوان،
   والإصدار آخر حاجة تحت. الصفوف الخمسة: الحساب، البيانات والتقارير، المظهر،
   إعدادات متقدمة، وتسجيل خروج بالأحمر.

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

  /* صف نص، زي دراور يومي: مفيش كارت ولا إطار ولا سهم */
  const row = (key: string, title: string, danger = false, id = '', gear = false) =>
    `<button class="setrow${danger ? ' danger' : ''}" ${key ? `data-setrow="${key}"` : ''}${id ? ` id="${id}"` : ''}>${gear ? `<span class="setgear">${pg.ic('gear')}</span>` : ''}<span>${title}</span></button>`;

  /* عنوان الصفحات الفرعية بس — القايمة نفسها من غير عنوان، زي اللوح المرجعي */
  const head = (title: string, back: boolean) =>
    back ? `<div class="sethead"><button class="setback" id="setback">${pg.ic('arrow')}</button><div class="setttl">${title}</div></div>` : '';

  function listPage() {
    const n = pg.days().filter((d: any) => d.close).length;
    return head('الإعدادات', false)
      + `<div class="setlist">
        ${row('account', 'الحساب')}
        ${row('data', 'البيانات والتقارير')}
        ${row('theme', 'المظهر')}
        ${admin() ? row('adv', 'إعدادات متقدمة', false, '', true) : ''}
        ${row('out', 'تسجيل خروج', true)}
      </div>
      <div class="setver">الإصدار ${pg.esc(pg.APP_VER())}</div>`;
  }

  function accountPage() {
    return head('الحساب', true)
      + `<div class="setwho">${pg.EMAIL() ? pg.esc(pg.EMAIL()) : 'بدون إيميل'}${roleLbl() ? ' • ' + roleLbl() : ''}</div>`
      + `<div class="setlist">
        ${row('', 'حفظ نسخة احتياطية', false, 'setbk')}
        <label class="setrow" id="setrl" style="position:relative;display:block">استرجاع من نسخة<input id="setrs" type="file" style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label>
      </div>`;
  }

  function dataPage() {
    const n = pg.days().filter((d: any) => d.close).length;
    return head('البيانات والتقارير', true)
      + `<div class="setlist">
        ${admin() ? row('', 'التقارير', false, 'setrep') : ''}
        ${row('', 'النواقص', false, 'setlow')}
        ${row('', 'تصدير CSV', false, 'setcsv')}
        ${row('', 'جرد المخزون', false, 'setcnt')}
        ${row('', 'ملصقات باركود', false, 'setlbl')}
        ${row('', `سجل الأيام (${n})`, false, 'setdays')}
      </div>`;
  }

  function themePage() {
    const t = pg.THM();
    const one = (k: string, lb: string) =>
      `<button class="setrow${t === k ? ' on' : ''}" data-setth="${k}">${lb}${t === k ? '<span class="setdot">✓</span>' : ''}</button>`;
    return head('المظهر', true)
      + `<div class="setlist">${one('dark', 'داكن')}${one('light', 'فاتح')}${one('auto', 'تلقائي')}</div>`;
  }

  function advPage() {
    return head('إعدادات متقدمة', true)
      + `<div class="setlist">${row('', 'المستخدمين والصلاحيات', false, 'setusr')}</div>`;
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
      /* الضغط برّه اللوح بيقفله، والسحب لليمين كمان */
      el.addEventListener('click', (e: any) => { if (e.target === el) close() });
      let sx = 0, sy = 0, drag = false;
      el.addEventListener('touchstart', (e: any) => {
        const p = el.querySelector('.setpanel');
        if (!p || !p.contains(e.target) || e.touches.length !== 1) return;
        sx = e.touches[0].clientX; sy = e.touches[0].clientY; drag = true;
      }, { passive: true });
      el.addEventListener('touchmove', (e: any) => {
        if (!drag || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - sx, dy = Math.abs(e.touches[0].clientY - sy);
        const p = el.querySelector('.setpanel');
        if (!p) return;
        if (dx > 8 && dx > dy) { p.style.transition = 'none'; p.style.transform = 'translateX(' + Math.min(dx, p.offsetWidth) + 'px)' }
      }, { passive: true });
      el.addEventListener('touchend', (e: any) => {
        if (!drag) return;
        drag = false;
        const p = el.querySelector('.setpanel');
        if (!p) return;
        const dx = (e.changedTouches[0].clientX - sx);
        p.style.transition = '';
        p.style.transform = '';
        if (dx > 70) close();
      }, { passive: true });
    }
    el.innerHTML = `<div class="setpanel">${body()}</div>`;
    bind();
    requestAnimationFrame(() => { if (el) el.classList.add('in') });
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
    const node = el;
    el = null;
    page = '';
    node.classList.remove('in');
    setTimeout(() => node.remove(), 220);
    el = null;
    page = '';
  }

  return { openSettings, closeSettings: close, current: () => page };
}
