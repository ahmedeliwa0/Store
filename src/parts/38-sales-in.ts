/* ---------- 25) دخول المبيعات: الشاشة وأرقامها بيوصلوا مع بعض ----------
   The count-up is right when a figure changes under him: a sale lands, the
   range changes, the total climbs from where it was. It was wrong on the way
   in, because the tab painted with 0 in every box and the real numbers
   arrived 650ms later, so the screen arrived empty and then filled itself.

   Now the first paint of the tab keeps its figures. The count-up still runs
   for it, so the next change starts from the right number, but its frames are
   cancelled and the final text is put straight back. Every later update counts
   up exactly as before, from the previous figure. */
(function(){
  if(window.__salesIn)return;
  window.__salesIn=1;

  let skip=0;
  const real=animAll;
  animAll=function(){
    if(skip<=0)return real.apply(this,arguments);
    skip--;
    const els=[...document.querySelectorAll('.sum b[id^=v]')];
    const finals=els.map(function(e){return e.textContent});
    const r=real.apply(this,arguments);
    els.forEach(function(e,i){
      try{cancelAnimationFrame(e._r)}catch(x){}
      e.textContent=finals[i];
    });
    return r;
  };

  /* أول فتح للتاب بس: أي تغيير بعد كده بيفضل بيعدّ */
  document.addEventListener('click',function(e){
    const t=e.target&&e.target.closest?e.target.closest('.tabs button'):null;
    if(!t)return;
    if(t.textContent.indexOf('المعاملات')<0)return;
    if(tab==='sales')return;
    skip=1;
  },true);
})();
