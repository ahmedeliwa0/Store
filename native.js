/* شل الأندرويد — الكود ده بيشتغل جوه الـ APK بس (ملف الويب على جيت هاب بيدج مش بيحمّله).
   وظيفته: يوصّل حاجات الويب فيو مش موجودة في المتصفح:
   1) زرار الرجوع في الموبايل (والسحب من حرف الشاشة) يرجع خطوة واحدة.
   2) الطباعة (ملصقات الباركود) — window.print مش شغالة لوحدها جوه الويب فيو.
   3) تنزيل الملفات (النسخة الاحتياطية و CSV) — لينك blob مش بينزّل لوحده. */
(function () {
  var Cap = window.Capacitor;
  var shell = (Cap && Cap.Plugins && Cap.Plugins.StoreShell) || null;

  /* 1) الرجوع: خطوة واحدة لورا، بنفس اللي بيعمله زرار «رجوع» جوه الشاشة.
     stepBack هو اللي بيقفل الشيت المفتوح أو بيرجع للتاب اللي قبله، وبيقول false
     لما نكون في أول شاشة — ساعتها التطبيق بيسيب الرجوع للخروج اللي له ترتيبه.
     (navBack القديم بيتشال من app.js لما البناء بيشيل الكود اللي محدش بينادي عليه،
     فبنعتمد على stepBack وبنحتفظ بالتاني كاحتياطي لو النسخة القديمة لسه موجودة.) */
  window.__storeBack = function () {
    try {
      if (typeof window.stepBack === 'function') return !!window.stepBack();
      if (window.NAVSTK && window.NAVSTK.length && typeof window.navBack === 'function') {
        window.navBack();
        return true;
      }
    } catch (e) {}
    return false;
  };

  if (!shell) return;

  /* 2) الطباعة */
  var webPrint = window.print;
  window.print = function () {
    try { shell.print(); }
    catch (e) { try { webPrint.call(window); } catch (_) {} }
  };

  /* 3) التنزيل: بنقرا الـ blob ونبعته للشل يكتبه في مجلد التنزيلات */
  function save(blob, name) {
    var fr = new FileReader();
    fr.onload = function () {
      var s = String(fr.result || '');
      var i = s.indexOf(',');
      shell.saveFile({
        filename: name || 'file',
        mime: (blob && blob.type) || 'application/octet-stream',
        base64: i >= 0 ? s.slice(i + 1) : s
      }).catch(function () {});
    };
    fr.readAsDataURL(blob);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target;
    while (a && a.tagName !== 'A') a = a.parentNode;
    if (!a || !a.download || !a.href) return;
    if (String(a.href).indexOf('blob:') !== 0) return;
    var href = a.href, name = a.download;
    ev.preventDefault();
    ev.stopPropagation();
    fetch(href).then(function (r) { return r.blob(); })
      .then(function (b) { save(b, name); })
      .catch(function () {});
  }, true);

  /* 4) الخروج: جوه الـ APK التطبيق يقفل نفسه بجد.
     الويب لما يتأكد إن المستخدم عايز يخرج بينادي window.close()، والمتصفح بيرفض
     يقفل صفحة هو اللي فاتحها لوحده — فالنداء ده هنا بيقفل الـ Activity نفسها
     (finishAndRemoveTask) بدل ما نقول له اقفل التطبيق من زرار الهوم. */
  window.__storeExitApp = function () {
    try { shell.exit(); return true; }
    catch (e) { return false; }
  };
  var webClose = window.close;
  window.close = function () {
    if (window.__storeExitApp()) return;
    try { webClose.call(window); } catch (e) {}
  };

  /* 5) إطار الشاشة: من أندرويد 15 (والتطبيق بيتبني على targetSdk 36) النظام بيمدّد
     الصفحة تحت شريط الحالة. الصفحة كانت بتاخد المسافة دي مرتين: مرة padding على
     html ومرة top على الهيدر، وبينهم بيفضل شريط بيمشي فيه المحتوى فوق التابات —
     وده اللي بيبان في الـ APK بس، لأن المتصفح مالوش شريط حالة جوه الصفحة.
     دلوقتي الهيدر نفسه بيقعد في أول الفريم وبياخد المسافة جواه، فمفيش حاجة بتتحرك
     فوقه، والتاب بار بيفضل تحت شريط الحالة زي أي تطبيق. */
  (function frame() {
    var st = document.createElement('style');
    st.id = 'shell-frame';
    st.textContent = ':root{padding-top:0!important}'
      + 'header{top:0!important;padding-top:calc(10px + env(safe-area-inset-top,0px))!important}';
    document.body.appendChild(st);
  })();

  /* 6) التنقل بين التابات بالسحب: سحبة أفقية على المحتوى تجيب التاب اللي جنبه.
     الترتيب في RTL من اليمين للشمال، فسحب الشاشة لليمين بيرجّع للتاب اللي على
     اليمين، وسحبها للشمال بيقدّم للتاب اللي على الشمال. السحبة بتقرر بس، والحركة
     اللي بتتشاف هي حركة التابات نفسها (٣٢). حرف الشاشة سايب لسحبة الرجوع. */
  (function tabSwipe() {
    var ORD = ['inv', 'sales', 'stk'];
    var EDGE = 70;      /* الحرف: ده مكان سحبة الرجوع */
    var MIN = 64;       /* أقل مسافة أفقية تتحسب سحبة */
    var d = null, swallow = 0;

    function blocked(el) {
      if (!el || !el.closest) return true;
      if (el.closest('input,select,textarea,.chips,.gal,.tabs,header')) return true;
      var m = document.getElementById('modal');
      if (m && m.firstChild) return true;          /* شيت مفتوح: مش وقته */
      if (document.getElementById('pie')) return true; /* منيو الدايرة مفتوح */
      return false;
    }

    document.addEventListener('pointerdown', function (e) {
      if (d) return;
      if (e.button != null && e.button !== 0) return;
      if (!e.isPrimary) return;
      if (blocked(e.target)) return;
      if (e.clientX <= EDGE || e.clientX >= window.innerWidth - EDGE) return;
      d = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false, dx: 0 };
    }, { passive: true, capture: true });

    window.addEventListener('pointermove', function (e) {
      if (!d || e.pointerId !== d.id) return;
      var dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.on) {
        if (Math.abs(dx) < 14) return;
        if (Math.abs(dx) <= Math.abs(dy) * 1.4) { d = null; return }   /* سحب رأسي: سكرول */
        d.on = true;
      }
      d.dx = dx;
    }, { passive: true, capture: true });

    function end(e) {
      if (!d) return;
      if (e && e.pointerId != null && e.pointerId !== d.id) return;
      var g = d; d = null;
      if (!g.on || Math.abs(g.dx) < MIN) return;
      var i = ORD.indexOf(window.tab);
      if (i < 0) return;
      var j = g.dx > 0 ? i - 1 : i + 1;
      if (j < 0 || j >= ORD.length) return;
      swallow = Date.now() + 500;
      if (typeof window.goTab === 'function') window.goTab(ORD[j]);
    }
    window.addEventListener('pointerup', end, true);
    window.addEventListener('pointercancel', end, true);

    /* السحبة اللي غيّرت التاب مش ضغطة: الضغطة اللي بعدها بتتشال، وإلا الكارت اللي
       تحت الصباع بيفتح شيت كمان. */
    document.addEventListener('click', function (e) {
      if (!swallow) return;
      if (Date.now() > swallow) { swallow = 0; return }
      swallow = 0;
      e.stopPropagation();
      e.preventDefault();
    }, true);
  })();

  window.__storeShell = true;
  // Printed to the WebView console so the CI smoke test can see that this file really ran
  // inside the APK (and not only in the browser, where it is not loaded at all).
  try {
    console.log('[store-shell] ready back=' + (typeof window.__storeBack) +
      ' print=' + (typeof shell.print) + ' save=' + (typeof shell.saveFile) +
      ' exit=' + (typeof window.__storeExitApp));
  } catch (e) {}
})();
