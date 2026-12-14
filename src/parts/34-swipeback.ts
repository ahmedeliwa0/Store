/* ---------- 21) السحب للرجوع: الشاشة بتمشي مع الصبع ----------
   On Android the system's own back gesture claims the first ~20-30px of each
   edge, so a listener that needs a touchstart inside that strip never fires:
   the OS takes the touch and the page never sees it. That is why the gesture
   felt dead. So this gesture starts in the band *past* the OS inset (28px in
   from either edge) and drags the whole screen with the finger, the way a
   native app does, then either completes the step back or settles home.

   The gesture itself is our own miniGesture (٣١) over pointer events, not a
   library: it owns the move/end lifecycle and it does not swallow scrolling.
   It owns no markup, which is why it can go into this app without touching a
   single screen.

   The OS edge gesture still works: it comes in as history back, which the nav
   stack already handles in 26-nav.ts. Two ways in, one behaviour. */
(function(){
  if(document.getElementById('swipeback'))return;
  const st=document.createElement('style');st.id='swipeback';
  st.textContent=`
  #swscrim{position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:15}
  body.swiping{will-change:transform}
  body.swiping,body.swiping *{transition:none!important}
  body.settle{transition:transform .24s cubic-bezier(.22,1,.36,1)}
  @media(prefers-reduced-motion:reduce){body.settle{transition:none!important}}`;
  document.head.appendChild(st);

  const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  const IN=28;        /* مسافة النظام اللي بياخدها على الحرف */
  const START=14;     /* أقل حركة أفقية نعتبرها سحب */

  /* جوه الـ APK الشاشة بتبقى الفريم كله (بما فيه شريط الحالة)، فالسحبة بتتظبط
     على حرف الشاشة نفسه زي أي تطبيق: شريط ضيق على الحرف، ومش بتبدأ من الشريط
     اللي فوق أو تحت الفريم. الويب سايب زي ما هو (شريط واسع زي الأول). */
  const CAP=(window as any).Capacitor;
  const APK=!!(CAP&&typeof CAP.isNativePlatform==='function'&&CAP.isNativePlatform());
  const BAND=APK?34:150;   /* عرض شريط السحب من كل ناحية */
  let ins={top:0,bottom:0};
  function readInsets(){
    try{
      const d=document.createElement('div');
      d.style.cssText='position:fixed;left:0;top:0;width:0;height:0;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)';
      document.body.appendChild(d);
      const cs=getComputedStyle(d);
      ins={top:parseFloat(cs.paddingTop)||0,bottom:parseFloat(cs.paddingBottom)||0};
      d.remove();
    }catch(e){ins={top:0,bottom:0}}
  }
  /* نقطة البداية لازم تكون جوه الفريم اللي بيتشاف، مش في شريط الحالة اللي فوقه.
     المسافة بتتقري مع كل سحبة: الشاشة بتتغير (دوران، شريط حالة بيظهر ويختفي). */
  function inFrame(y:number){
    if(!APK)return true;
    readInsets();
    return y>=ins.top&&y<=window.innerHeight-ins.bottom;
  }
  let t=null;

  function scrim(){
    let s=document.getElementById('swscrim');
    if(!s){s=document.createElement('div');s.id='swscrim';document.body.appendChild(s)}
    return s;
  }
  function reset(anim){
    const b=document.body,s=scrim();
    b.classList.remove('swiping');
    if(anim){b.classList.add('settle');setTimeout(function(){b.classList.remove('settle')},260)}
    b.style.transform='';
    s.style.opacity='0';
  }
  function side(x){
    if(x>=IN&&x<=IN+BAND)return 'left';
    if(x<=window.innerWidth-IN&&x>=window.innerWidth-IN-BAND)return 'right';
    return null;
  }

  function finish(){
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
    if(!d.on)return;
    /* مفيش سحب للشاشة كلها: السحبة بس بتقرر «رجوع»، والشاشة اللي بنوصلها بتدخل
       بنفس حركة التابات (٣٢). ده اللي بيشيل الهزة والتحريك المزدوج. */
    if(d.dx>window.innerWidth*0.22){
      SWIPEBACK=Date.now();
      if(typeof stepBack==='function'&&stepBack())return;
      if(typeof rootSwipe==='function')rootSwipe();
    }
  }

  miniGesture({
    el:document.body,
    gestureName:'swipeback',
    threshold:10,
    passive:true,
    canStart:function(ev){
      if(RM)return false;
      if(!inFrame(ev.startY))return false;
      const sd=side(ev.startX);
      if(!sd)return false;
      const target=ev.event&&ev.event.target;
      if(target&&target.closest&&target.closest('input,select,textarea,.chips,.gal'))return false;
      t={sd:sd,dx:0,on:false,sheet:!!document.getElementById('modal').firstChild};
      return true;
    },
    onMove:function(ev){
      if(!t)return;
      const dx=ev.deltaX, dy=Math.abs(ev.deltaY);
      if(!t.on){
        /* منيو الدايرة مفتوح: الصباع بيسحب على زرار، مش بيسحب الشاشة */
        if(document.getElementById('pie')){t=null;return}
        if(Math.abs(dx)<START||Math.abs(dx)<=dy)return;
        if(t.sd==='left'&&dx<0)return;
        if(t.sd==='right'&&dx>0)return;
        t.on=true;
        if(ev.lock)ev.lock();          /* السحبة بقت بتاعتنا: المتصفح يبعد */
        if(t.sheet)return;            /* مفيش سحب للشاشة والشيت مفتوح */
      }
      if(t.sheet)return;
      t.dx=Math.max(0,Math.min(window.innerWidth,Math.abs(dx)));
    },
    onEnd:finish
  });
})();
