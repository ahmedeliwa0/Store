/* ---------- 24) التنقل بين التابات: المحتوى بيعبر بدل ما يستبدل ----------
   A tab switch used to slide the new content in from the side, which reads as
   one screen replacing another. Now the screen that is leaving fades out over
   the one arriving, so the eye reads a change of content in the same place.

   The leaving screen is a clone: the app renders the new content at once, so
   the old nodes are gone before anything could animate them. The clone carries
   no ids, so nothing in the app can find it by mistake. */
(function(){
  if(document.getElementById('tabcross'))return;
  const st=document.createElement('style');st.id='tabcross';
  st.textContent=`#tabcross{position:fixed;z-index:6;pointer-events:none;overflow:hidden;
    background:var(--bg,#07070c);will-change:opacity}
  #view.xfade{animation:none!important}
  /* المؤشر كان بيوصل بعد المحتوى بـ150ms، فيبقى التاب بار والشاشة مختلفين
     للحظة. بقى بيمشي أسرع شوية وبيوصل مع الشاشة الجديدة. */
  .tabs .pill{transition:left .17s cubic-bezier(.2,.85,.3,1),width .17s cubic-bezier(.2,.85,.3,1)!important}`;
  document.head.appendChild(st);

  const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(RM)return;

  let ghost=null;

  function snapshot(){
    const stale=document.getElementById('tabcross');   /* لو واحدة اتأخرت، تتشال */
    if(stale&&stale.id==='tabcross'&&stale.parentNode)stale.remove();
    const v=document.getElementById('view');
    if(!v)return;
    const r=v.getBoundingClientRect();
    if(!r.width||!r.height)return;
    const c=v.cloneNode(true);
    /* المعرّفات بتتشال: النسخة ديكور بس، ومحدش لازم يلاقيها بالـ id */
    c.querySelectorAll('[id]').forEach(function(n){n.removeAttribute('id')});
    c.removeAttribute('id');
    const g=document.createElement('div');
    g.id='tabcross';
    g.setAttribute('aria-hidden','true');
    g.style.left=r.left+'px';g.style.top=r.top+'px';
    g.style.width=r.width+'px';g.style.height=r.height+'px';
    g.appendChild(c);
    document.body.appendChild(g);
    ghost=g;
  }

  /* الشاشتين مش بيتلاقوا: القديمة بتختفي بسرعة (110ms)، والجديدة بتبدأ
     بعدها بـ 70ms. تلاشي متزامن لشاشتين مليانتين نص بيقرأ كخربطة. */
  function cross(){
    const v=document.getElementById('view');
    if(v){
      v.classList.remove('pushin','popin');
      v.classList.add('xfade');
      try{
        v.animate([{opacity:0,offset:0},{opacity:0,offset:.28},{opacity:1,offset:1}],
          {duration:270,easing:'cubic-bezier(.2,.7,.3,1)'});
      }catch(e){}
      setTimeout(function(){v.classList.remove('xfade')},320);
    }
    if(!ghost)return;
    const g=ghost;ghost=null;
    const kill=function(){if(g.parentNode)g.remove()};
    try{
      const a=g.animate([{opacity:1},{opacity:0}],{duration:110,easing:'cubic-bezier(.4,0,1,.6)'});
      a.onfinish=kill;
    }catch(e){kill()}
    setTimeout(kill,260);
  }

  document.addEventListener('click',function(e){
    const t=e.target&&e.target.closest?e.target.closest('.tabs button'):null;
    if(!t)return;
    snapshot();
    /* المؤشر بيمشي من أول الضغطة، مش بعد ما الشاشة تترسم: كان بيبدأ متأخر
       بـ60ms فيوصل بعد المحتوى، والتاب بار والشاشة يبقوا مختلفين للحظة */
    const pill=document.getElementById('pill');
    if(pill&&t.offsetWidth){
      pill.style.left=t.offsetLeft+'px';
      pill.style.width=t.offsetWidth+'px';
    }
    /* 32-motion بتحط حركة السلايد في setTimeout(0)؛ إحنا بعدها فورًا بنحوّلها لتلاشي */
    setTimeout(cross,0);
  },true);
})();
