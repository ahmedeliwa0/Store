/* شل الأندرويد — الكود ده بيشتغل جوه الـ APK بس (ملف الويب على جيت هاب بيدج مش بيحمّله).
   وظيفته: يوصّل حاجات الويب فيو مش موجودة في المتصفح:
   1) زرار الرجوع في الموبايل (والسحب من حرف الشاشة) يرجع خطوة واحدة.
   2) الطباعة (ملصقات الباركود) — window.print مش شغالة لوحدها جوه الويب فيو.
   3) تنزيل الملفات (النسخة الاحتياطية و CSV) — لينك blob مش بينزّل لوحده. */
(function () {
  var Cap = window.Capacitor;
  var shell = (Cap && Cap.Plugins && Cap.Plugins.StoreShell) || null;

  /* 1) الرجوع: نفس منطق الموقع (NAVSTK / navBack) لكن من غير ما يقفل التطبيق
        لو لسه فيه حاجة مفتوحة. لو مفيش حاجة، بنقول للأندرويد يقفل. */
  window.__storeBack = function () {
    try {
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

  window.__storeShell = true;
  // Printed to the WebView console so the CI smoke test can see that this file really ran
  // inside the APK (and not only in the browser, where it is not loaded at all).
  try {
    console.log('[store-shell] ready back=' + (typeof window.__storeBack) +
      ' print=' + (typeof shell.print) + ' save=' + (typeof shell.saveFile));
  } catch (e) {}
})();
