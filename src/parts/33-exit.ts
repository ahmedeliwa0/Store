/* ---------- 20) السحب من الحرف: خطوة لورا على كل شاشة، وفي الآخر خروج ----------
   The gesture has to do exactly what the hardware back does, on every screen.
   When the stack has nothing left to pop we are at the root, and leaving is
   deliberate: one swipe asks straight away, a swipe while the question is up
   leaves, and two fast swipes leave without asking. */
(function(){
  if(document.getElementById('exitflow'))return;
  const st=document.createElement('style');st.id='exitflow';
  st.textContent=`
  /* الإعدادات شاشة فوق التابات، مش تاب: بتغطي الشاشة كلها.
     وسمها بالشيت الوحيد اللي فيه زرار الخروج (#tlo)، من غير ما نلمس الماركب */
  .sh:has(#tlo){height:100%!important;max-height:100%!important;border-radius:0!important;
    padding-top:calc(16px + env(safe-area-inset-top,0px))!important}
  /* والتابات اللي وراها مابيتحركش فيها حاجة وهي مفتوحة */
  :root.sheet-open .tabs .pill,:root.sheet-open .tabs button{transition:none!important}
  #toast{text-align:center;line-height:1.5}`;
  document.head.appendChild(st);

  /* ---- وسم الشيتات: الإعدادات كاملة، وأي شيت مفتوح بيفرّز التابات ---- */
  function markSheets(){
    const m=document.getElementById('modal');
    const sh=m&&m.querySelector('.sh');
    /* على <html> بس — ماركب الشاشات نفسه مايتلمسش، هاش الشاشات بيعتمد عليه */
    document.documentElement.classList.toggle('sheet-open',!!sh);
    /* اتقفلت بأي طريقة (لا، زرار الرجوع، الخلفية) → مفيش تأكيد شغال */
    if(!sh)dlgOpen=false;
  }
  try{
    new MutationObserver(markSheets).observe(document.getElementById('modal')||document.body,{childList:true,subtree:true});
    markSheets();
  }catch(e){}

  /* ---- محاولة خروج صادقة: مابنقلبش الصفحة على حاجة تانية ---- */
  function tryExit(){
    let closed=false;
    try{window.close();closed=document.hidden}catch(e){}
    setTimeout(function(){
      if(document.hidden||closed)return;
      try{toast('المتصفح مش بيقفل التطبيق لوحده — اقفله من زرار الهوم')}catch(e){}
    },420);
  }

  /* ---- شاشة التأكيد بنفس ستايل الشيتات ---- */
  let dlgOpen=false;
  /* إغلاق السؤال. close بتاعة الشيتات بقت جوّه الموديول بتاعها، والاسم اللي
     فاضل في الصفحة هو window.close بتاعة المتصفح — وهي مش بتقفل شيت، وجوّه
     التطبيق بتقفل الـ APK كله. فبنقفل الشيت بنفس الخطوات: المحتوى، والسكات،
     ومستوى التاريخ بتاعه. */
  function closeDlg(){
    dlgOpen=false;
    try{closeNow()}catch(e){}
    try{if(typeof navDrop==='function')navDrop()}catch(e){}
    try{if(typeof consumeGuard==='function')consumeGuard()}catch(e){}
  }
  function exitDialog(){
    dlgOpen=true;
    sheet(`<div class="nm" style="font-size:18px">هل تريد الخروج حقًا؟</div>
    <div class="sub" style="margin-top:6px">هتقفل التطبيق. البيانات محفوظة على الجهاز.</div>
    <div style="display:flex;gap:8px;margin-top:16px">
      <button class="btn grow" id="exy" style="padding:14px;font-size:15px">نعم</button>
      <button class="btn g grow" id="exn" style="padding:14px;font-size:15px">لا</button>
    </div>`,closeDlg);
    const y=document.getElementById('exy'),n=document.getElementById('exn');
    if(y)y.onclick=function(){closeDlg();tryExit()};
    if(n)n.onclick=function(){closeDlg()};
  }

  /* سحبة والتأكيد ظاهر = خروج على طول، من غير ما يدوس حاجة */
  window.exitSwipe=function(){
    if(!dlgOpen)return false;
    closeDlg();
    tryExit();
    return true;
  };

  /* ---- الترتيب: السؤال بيستنى 300ms، وسحبة تانية جواه = خروج من غير كلام ----
     Showing the dialog on the first swipe would make the fast pair flash it for
     a few frames, which reads as a glitch. So the first swipe only arms a
     300ms timer: a second swipe inside it leaves at once and the dialog never
     appears, otherwise the question comes up. */
  let armed=0,pending=0;
  window.rootSwipe=function(){
    /* إحنا في أول شاشة بس لو مفيش شيت مفتوح — شيت مفتوح معناه لسه فيه خطوة */
    if(document.querySelector('#modal .ov'))return;
    if(pending){clearTimeout(pending);pending=0;armed=0;tryExit();return}
    if(armed&&Date.now()-armed<300){tryExit();return}
    armed=Date.now();
    pending=setTimeout(function(){pending=0;armed=0;exitDialog()},300);
  };
})();
