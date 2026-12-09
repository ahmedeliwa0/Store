/* قراءة الباركود — ملف مستقل عن باقي التطبيق.
   الهدف: المسح يشتغل في كل مكان، جوه الـ APK كمان. BarcodeDetector موجود في كروم،
   ومش مضمون جوه الويب فيو، فبنستخدمه لو موجود (أسرع)، وإلا ZXing المجمّع مع التطبيق
   (zxing.min.js جنبه) اللي بيشتغل أوفلاين من غير أي إنترنت.

   window.StoreScan = {
     decodeFile(file) -> Promise<string|null>   // صورة من المعرض أو الكاميرا
     startVideo(video, onCode) -> {stop()}      // كاميرا مباشرة
     stop()                                     // يقفل أي مسح شغال
   } */
(function () {
  'use strict';
  var ZX_URL = 'zxing.min.js';
  var zxPromise = null;
  var running = null;

  function loadZX() {
    if (zxPromise) return zxPromise;
    zxPromise = new Promise(function (resolve, reject) {
      if (window.ZXing) { resolve(window.ZXing); return; }
      var s = document.createElement('script');
      s.src = ZX_URL;
      s.async = true;
      s.onload = function () {
        if (window.ZXing) resolve(window.ZXing); else reject(new Error('ZXing missing'));
      };
      s.onerror = function () { reject(new Error('ZXing failed to load')); };
      document.head.appendChild(s);
    });
    return zxPromise;
  }

  function makeReader(ZX) {
    var hints = new Map();
    hints.set(ZX.DecodeHintType.POSSIBLE_FORMATS, [
      ZX.BarcodeFormat.EAN_13, ZX.BarcodeFormat.EAN_8, ZX.BarcodeFormat.UPC_A,
      ZX.BarcodeFormat.UPC_E, ZX.BarcodeFormat.CODE_128, ZX.BarcodeFormat.CODE_39,
      ZX.BarcodeFormat.CODE_93, ZX.BarcodeFormat.ITF, ZX.BarcodeFormat.CODABAR,
      ZX.BarcodeFormat.QR_CODE
    ]);
    hints.set(ZX.DecodeHintType.TRY_HARDER, true);
    var reader = new ZX.MultiFormatReader();
    reader.setHints(hints);
    return reader;
  }

  /* كانفس فيه صورة الباركود → النص، أو null لو مفيش باركود واضح */
  function decodeCanvas(ZX, reader, canvas) {
    var source = new ZX.HTMLCanvasElementLuminanceSource(canvas);
    var bitmap = new ZX.BinaryBitmap(new ZX.HybridBinarizer(source));
    var result = reader.decode(bitmap);
    return result && result.getText ? result.getText() : null;
  }

  function drawImageToCanvas(img) {
    var max = 1400;
    var k = Math.min(1, max / Math.max(img.width || 1, img.height || 1));
    var cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round((img.width || 1) * k));
    cv.height = Math.max(1, Math.round((img.height || 1) * k));
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.drawImage(img, 0, 0, cv.width, cv.height);
    return cv;
  }

  /* صورة (ملف من المعرض) → كود الباركود اللي فيها */
  function decodeFile(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      var cleanup = function () { try { URL.revokeObjectURL(url); } catch (e) {} };
      img.onload = function () {
        var canvas;
        try { canvas = drawImageToCanvas(img); }
        catch (e) { cleanup(); reject(e); return; }
        loadZX().then(function (ZX) {
          var text = null;
          try { text = decodeCanvas(ZX, makeReader(ZX), canvas); } catch (e) { text = null; }
          cleanup();
          resolve(text);
        }, function (err) { cleanup(); reject(err); });
      };
      img.onerror = function () { cleanup(); reject(new Error('image could not be read')); };
      img.src = url;
    });
  }

  /* كاميرا مباشرة: BarcodeDetector لو موجود، وإلا ZXing على فريمات الفيديو */
  function startVideo(video, onCode) {
    stop();
    var stopped = false;
    var raf = 0;
    var state = { stop: function () { stopped = true; if (raf) { try { cancelAnimationFrame(raf); } catch (e) {} raf = 0; } } };
    running = state;

    var canvas = document.createElement('canvas');
    var ctx = canvas.getContext('2d', { willReadFrequently: true });
    var reader = null, zx = null, detector = null, detectErrors = 0;
    var busy = false, last = 0;

    if ('BarcodeDetector' in window) {
      try {
        detector = new window.BarcodeDetector({
          formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'code_93', 'itf', 'codabar', 'qr_code']
        });
      } catch (e) { detector = null; }
    }

    function finish(text) {
      if (stopped || !text) return;
      state.stop();
      try { onCode(String(text)); } catch (e) {}
    }

    function frame(ts) {
      if (stopped) return;
      raf = requestAnimationFrame(frame);
      if (busy || ts - last < 130) return;
      if (!video.videoWidth || !video.videoHeight) return;
      last = ts;
      busy = true;
      var k = Math.min(1, 720 / video.videoWidth);
      canvas.width = Math.max(1, Math.round(video.videoWidth * k));
      canvas.height = Math.max(1, Math.round(video.videoHeight * k));
      try { ctx.drawImage(video, 0, 0, canvas.width, canvas.height); }
      catch (e) { busy = false; return; }

      if (detector) {
        detector.detect(canvas).then(function (found) {
          busy = false;
          detectErrors = 0;
          if (found && found.length && found[0].rawValue) finish(found[0].rawValue);
        }, function () {
          busy = false;
          /* المتصفح عنده BarcodeDetector بس بيرفض يقرا: نرجع لـ ZXing */
          if (++detectErrors > 12) detector = null;
        });
        return;
      }

      if (!reader) {
        loadZX().then(function (ZX) {
          zx = ZX; reader = makeReader(ZX); busy = false;
        }, function () { busy = false; });
        return;
      }
      var text = null;
      try { text = decodeCanvas(zx, reader, canvas); } catch (e) { text = null; }
      busy = false;
      if (text) finish(text);
    }

    raf = requestAnimationFrame(frame);
    return state;
  }

  function stop() {
    if (running) { try { running.stop(); } catch (e) {} }
    running = null;
  }

  window.StoreScan = {
    decodeFile: decodeFile,
    startVideo: startVideo,
    stop: stop,
    /* هل ZXing جاهز؟ (بتحمّل الملف مرة واحدة بس) */
    ready: function () {
      return loadZX().then(function () { return true; }, function () { return false; });
    }
  };
})();
