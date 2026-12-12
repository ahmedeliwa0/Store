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

  window.__storeShell = true;
  // Printed to the WebView console so the CI smoke test can see that this file really ran
  // inside the APK (and not only in the browser, where it is not loaded at all).
  try {
    console.log('[store-shell] ready back=' + (typeof window.__storeBack) +
      ' print=' + (typeof shell.print) + ' save=' + (typeof shell.saveFile) +
      ' exit=' + (typeof window.__storeExitApp));
  } catch (e) {}
})();
