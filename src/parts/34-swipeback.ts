/* ---------- 21) السحب للرجوع: الشاشة بتمشي مع الصبع ----------
   On Android the system's own back gesture claims the first ~20-30px of each
   edge, so a listener that needs a touchstart inside that strip never fires:
   the OS takes the touch and the page never sees it. That is why the gesture
   felt dead. So this gesture starts in the band *past* the OS inset (28px in
   from either edge) and drags the whole screen with the finger, the way a
   native app does, then either completes the step back or settles home.

   The OS edge gesture still works: it comes in as history back, which the nav
   stack already handles in 26-nav.ts. Two ways in, one behaviour. */
(function(){
  if(document.getElementById('swipeback'))return;
  const st=document.createElement('style');st.id='swipeback';
  st.textContent=`
  #swscrim{position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:15}
  body.swiping{will-change:transform}
  body.swiping,body.swiping *{transition:none!important}
  body.settle{transition:transform .19s cubic-bezier(.22,.72,.3,1)}
  @media(prefers-reduced-motion:reduce){body.settle{transition:none!important}}`;
  document.head.appendChild(st);

  const IN=28;        /* مسافة النظام اللي بياخدها على الحرف */
  const BAND=150;     /* عرض شريط السحب من كل ناحية */
  const START=14;     /* أقل حركة أفقية نعتبرها سحب */
  let t=null;

  function scrim(){
    let s=document.getElementById('swscrim');
    if(!s){s=document.createElement('div');s.id='swscrim';document.body.appendChild(s)}
    return s;
  }
  function reset(anim){
    const b=document.body,s=scrim();
    b.classList.remove('swiping');
    if(anim){b.classList.add('settle');setTimeout(function(){b.classList.remove('settle')},210)}
    b.style.transform='';
    s.style.opacity='0';
  }
  function side(x){
    if(x>=IN&&x<=IN+BAND)return 'left';
    if(x<=window.innerWidth-IN&&x>=window.innerWidth-IN-BAND)return 'right';
    return null;
  }

  document.addEventListener('touchstart',function(e){
    if(!e.touches||e.touches.length!==1)return;
    const p=e.touches[0];
    const sd=side(p.clientX);
    if(!sd)return;
    if(e.target.closest&&e.target.closest('input,select,textarea,.chips,.gal'))return;
    /* شيت مفتوح: الشاشة مش بتتسحب، بس السحبة لسه ليها معنى —
       لو سؤال الخروج ظاهر بتخرج، ولو شيت عادي بتتقفل */
    const sheetOpen=!!document.getElementById('modal').firstChild;
    t={x:p.clientX,y:p.clientY,sd:sd,dx:0,on:false,sheet:sheetOpen};
  },{passive:true});

  document.addEventListener('touchmove',function(e){
    if(!t||!e.touches||e.touches.length!==1)return;
    const p=e.touches[0];
    const dx=p.clientX-t.x, dy=Math.abs(p.clientY-t.y);
    if(t.sheet){                       /* مفيش سحب للشاشة والشيت مفتوح */
      if(Math.abs(dx)>=START&&Math.abs(dx)>dy)t.on=true;
      return;
    }
    if(!t.on){
      /* منيو الدايرة مفتوح: الصباع بيسحب على زرار، مش بيسحب الشاشة */
      if(document.getElementById('pie')){t=null;return}
      if(Math.abs(dx)<START)return;
      if(Math.abs(dx)<=dy)return;
      /* لازم السحب يكون لجوه، في اتجاه الرجوع */
      if(t.sd==='left'&&dx<0)return;
      if(t.sd==='right'&&dx>0)return;
      t.on=true;
      document.body.classList.add('swiping');
    }
    t.dx=Math.max(0,Math.min(window.innerWidth,Math.abs(dx)));
    const dir=t.sd==='left'?1:-1;
    document.body.style.transform='translate3d('+(t.dx*dir)+'px,0,0)';
    scrim().style.opacity=String(Math.min(.45,t.dx/window.innerWidth*.6));
    if(e.cancelable)e.preventDefault();
  },{passive:false});

  function end(e){
    if(!t)return;
    const d=t;t=null;
    if(d.sheet){
      if(!d.on)return;
      /* سحبة وسؤال الخروج ظاهر = خروج من غير ما يدوس، وإلا الشيت بيتقفل */
      if(typeof exitSwipe==='function'&&exitSwipe())return;
      SWIPEBACK=Date.now();
      if(typeof stepBack==='function')stepBack();
      return;
    }
    if(!d.on){reset(false);return}
    const W=window.innerWidth;
    /* المسافة هي الحكم: مسافة واحدة يعرفها الصبع، والسرعة بتتقاس غلط */
    if(d.dx>W*0.33){
      const dir=d.sd==='left'?1:-1;
      document.body.classList.add('settle');
      document.body.style.transform='translate3d('+(dir*W)+'px,0,0)';
      setTimeout(function(){
        /* الشاشة برّه، والتبديل بيحصل وهي مخفية */
        document.body.style.transform='';
        document.body.classList.remove('settle','swiping');
        scrim().style.opacity='0';
        SWIPEBACK=Date.now();
        if(typeof stepBack==='function'&&stepBack())return;
        if(typeof rootSwipe==='function')rootSwipe();
      },190);
    }else{
      reset(true);
    }
  }
  document.addEventListener('touchend',end,{passive:true});
  document.addEventListener('touchcancel',function(){if(t){t=null;reset(true)}},{passive:true});
})();
