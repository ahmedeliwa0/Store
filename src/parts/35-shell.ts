/* ---------- 22) شلّ Ionic: خلف علم، ولا يلمس المسار الافتراضي ----------
   Opened with ?shell=ionic, the settings group (settings -> tools -> advanced
   -> users -> rules) runs inside ion-nav instead of the app's own sheet stack.
   Without the flag nothing here runs: no download, no listener, no wrapper.

   The screens themselves do not change. sheet() still builds the same html;
   this only decides where that html is placed. */
(function(){
  if(location.search.indexOf('shell=ionic')<0)return;   /* المسار الافتراضي مايتلمسش */
  if(window.__ionicShellOn)return;
  window.__ionicShellOn=true;

  /* كل شاشات المجموعة، بعنوانها زي ما هو مكتوب في كل شاشة */
  const GROUP=['أدوات','إعدادات متقدمة','المستخدمين والصلاحيات','قواعد Firestore'];
  function titleOf(html){
    const m=/class="nm"[^>]*>([^<]+)</.exec(html);
    return m?m[1].trim():'';
  }

  let loading=null;
  function load(){
    if(window.__ionicReady)return Promise.resolve(true);
    if(loading)return loading;
    loading=new Promise(function(res){
      const s=document.createElement('script');
      s.src='ionic-shell.js';
      s.onload=function(){res(!!window.__ionicReady)};
      s.onerror=function(){res(false)};
      document.head.appendChild(s);
    });
    return loading;
  }

  /* ---- الشيت: شاشات المجموعة بتروح لـ ion-nav، وأي شيت تاني زي ما هو ---- */
  const sheet0=sheet;
  let routing=false;
  sheet=function(h,b,lg){
    if(!routing&&window.__ionicReady){
      const t=titleOf(String(h));
      if(GROUP.indexOf(t)>=0){
        routing=true;
        try{window.__ionicPush(String(h),t)}finally{routing=false}
        return;
      }
    }
    /* لسه الملف ماجاش (أول ثانية بعد الفتح)؟ الشيت العادي — بيفضل شغال */
    return sheet0.apply(this,arguments);
  };

  /* ---- الرجوع: خطوة جوه Ionic الأول، وبعدها مسار التطبيق زي ما هو ---- */
  const step0=stepBack;
  stepBack=function(){
    if(window.__ionicDepth&&window.__ionicDepth()){window.__ionicPop();return true}
    return step0.apply(this,arguments);
  };

  /* ---- رجوع النظام عند أول شاشة: لو Ionic مفتوح، بيقفل مستوى بدل السؤال ---- */
  const root0=window.rootSwipe;
  window.rootSwipe=function(){
    if(window.__ionicDepth&&window.__ionicDepth()){window.__ionicPop();return}
    if(root0)return root0.apply(this,arguments);
  };

  /* شاشة رفضت تفتح (مفيش اتصال بقاعدة البيانات مثلاً) كانت بتسيب الشل فاضي
     من غير أي كلام. بقى الشل بيقولها بصراحة بدل ما يبان مكسور. */
  document.addEventListener('click',function(e){
    const t=e.target as any;
    if(!t||!t.closest||!t.closest('#tadv,#advu,#advr'))return;
    const before=window.__ionicDepth?window.__ionicDepth():0;
    setTimeout(function(){
      const now=window.__ionicDepth?window.__ionicDepth():0;
      if(now>before)return;
      if(window.__ionicWarn)window.__ionicWarn('الشاشة دي مافتحتش. لو مفيش رسالة تحتها، يبقى فيها خطأ في الشاشة نفسها — مش في التنقل.');
    },700);
  },true);

  /* نجهّز الملف قبل ما يحتاجه، عشان أول ضغطة ماتستناش تحميل */
  setTimeout(load,300);
})();
