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
  function exitDialog(){
    dlgOpen=true;
    sheet(`<div class="nm" style="font-size:18px">هل تريد الخروج حقًا؟</div>
    <div class="sub" style="margin-top:6px">هتقفل التطبيق. البيانات محفوظة على الجهاز.</div>
    <div style="display:flex;gap:8px;margin-top:16px">
      <button class="btn grow" id="exy" style="padding:14px;font-size:15px">نعم</button>
      <button class="btn g grow" id="exn" style="padding:14px;font-size:15px">لا</button>
    </div>`,close);
    const y=document.getElementById('exy'),n=document.getElementById('exn');
    if(y)y.onclick=function(){dlgOpen=false;close();tryExit()};
    if(n)n.onclick=function(){dlgOpen=false;close()};
  }

  /* سحبة والتأكيد ظاهر = خروج على طول، من غير ما يدوس حاجة */
  window.exitSwipe=function(){
    if(!dlgOpen)return false;
    dlgOpen=false;
    try{close()}catch(e){}
    tryExit();
    return true;
  };

  /* ---- الترتيب: سحبة واحدة = تأكيد على طول، سحبتين ورا بعض = خروج ---- */
  let lastSwipe=0;
  window.rootSwipe=function(){
    const now=Date.now(),dt=now-lastSwipe;
    lastSwipe=now;
    if(dt<700){tryExit();return}
    exitDialog();
  };
})();
