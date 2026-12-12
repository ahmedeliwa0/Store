/* ---------- 19) الحركة: الشاشات والشيتات والإحساس باللمس ----------
   A motion layer over the screens that already exist. Nothing here changes
   what a screen says or does: it only decides how it arrives and what the
   finger feels. Transform and opacity only, so a mid-range Android keeps its
   60fps; no library; all of it is off under prefers-reduced-motion.

   It also adds no class or attribute to any screen: the goldens hash the
   rendered markup, so every rule below is either pure CSS or a listener that
   only touches styles. */
(function(){
  if(document.getElementById('motion'))return;
  const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  const st=document.createElement('style');st.id='motion';
  st.textContent=`
  /* ---- الشاشات: push و pop بدل ظهور مفاجئ ---- */
  #view.fadein>*{animation:none!important}
  @keyframes vpush{from{opacity:.4;transform:translate3d(-16px,0,0)}to{opacity:1;transform:none}}
  @keyframes vpop{from{opacity:.4;transform:translate3d(16px,0,0)}to{opacity:1;transform:none}}
  #view.pushin{animation:vpush .22s cubic-bezier(.22,.72,.3,1) both}
  #view.popin{animation:vpop .22s cubic-bezier(.22,.72,.3,1) both}

  /* ---- الشيتات: تطلع من تحت، وتنزل مع الصبع ---- */
  @keyframes shin{from{transform:translate3d(0,100%,0)}to{transform:none}}
  @keyframes ovout{to{opacity:0}}
  .sh{animation:shin .26s cubic-bezier(.2,.9,.25,1) both;will-change:transform}
  .sh.drag{animation:none!important;transition:none!important}
  .sh.settle{transition:transform .18s cubic-bezier(.2,.9,.25,1)}
  .ov.closing{animation:ovout .16s ease both}

  /* ---- لمس: كل سطح بيدّي رد فعل ---- */
  .row:active,.sale:active{background:rgba(255,255,255,.05)}
  :root[data-jt=light] .row:active,:root[data-jt=light] .sale:active{background:rgba(20,18,50,.05)}
  .btn:active,.chip:active,.fab:active{transform:scale(.965)}
  .card:active{transform:scale(.985)}
  .tabs button:active{transform:scale(.97)}
  .row,.sale,.card,.chip,.btn,.fab,.sc,.tag,.tabs button{-webkit-tap-highlight-color:transparent}

  /* ---- القوائم: دخول متتابع من غير ما نلمس الماركب ---- */
  @keyframes rise{from{opacity:0;transform:translate3d(0,10px,0)}to{opacity:1;transform:none}}
  /* first paint is never delayed: the class lands one frame after the app
     has drawn, so what he opens to is readable at once */
  .motion-live #grid>*,.motion-live #sgrid>*,.motion-live #slist>*{animation:rise .26s cubic-bezier(.22,.72,.3,1) both}
  .motion-live #grid>*:nth-child(1),.motion-live #sgrid>*:nth-child(1),.motion-live #slist>*:nth-child(1){animation-delay:0ms}
  .motion-live #grid>*:nth-child(2),.motion-live #sgrid>*:nth-child(2),.motion-live #slist>*:nth-child(2){animation-delay:26ms}
  .motion-live #grid>*:nth-child(3),.motion-live #sgrid>*:nth-child(3),.motion-live #slist>*:nth-child(3){animation-delay:52ms}
  .motion-live #grid>*:nth-child(4),.motion-live #sgrid>*:nth-child(4),.motion-live #slist>*:nth-child(4){animation-delay:78ms}
  .motion-live #grid>*:nth-child(5),.motion-live #sgrid>*:nth-child(5),.motion-live #slist>*:nth-child(5){animation-delay:104ms}
  .motion-live #grid>*:nth-child(6),.motion-live #sgrid>*:nth-child(6),.motion-live #slist>*:nth-child(6){animation-delay:130ms}
  .motion-live #grid>*:nth-child(n+7),.motion-live #sgrid>*:nth-child(n+7),.motion-live #slist>*:nth-child(n+7){animation-delay:150ms}

  /* ---- هيكل عظمي بدل شاشة فاضية ---- */
  @keyframes sk{to{background-position:-200% 0}}
  .skel{background:linear-gradient(90deg,rgba(255,255,255,.045) 25%,rgba(255,255,255,.10) 37%,rgba(255,255,255,.045) 63%);
    background-size:200% 100%;animation:sk 1.1s linear infinite;border-radius:12px}

  @media(prefers-reduced-motion:reduce){
    #view.pushin,#view.popin,.sh,.ov.closing,.skel,
    .motion-live #grid>*,.motion-live #sgrid>*,.motion-live #slist>*{animation:none!important}
    .sh.settle{transition:none!important}
  }`;
  document.head.appendChild(st);

  /* ---- skeleton بدل «جاري التحميل» أول ما يفتح ---- */
  try{
    const v=document.getElementById('view');
    if(v&&v.querySelector('.empty')&&/تحميل/.test(v.textContent)&&!RM){
      v.innerHTML='<div class="grid">'+Array.from({length:6},()=>'<div class="skel" style="height:190px"></div>').join('')+'</div>'+
        '<div class="skel" style="height:14px;width:60%;margin:14px auto"></div>';
    }
  }catch(e){}

  /* ---- الأرقام والشارة: بس لما هو اللي بيحرّك ----
     Tweening writes into the DOM, and the screen goldens hash the rendered
     markup, so it must never run during a capture. It stays off until the
     first real touch or key: a test that calls click() never turns it on. */
  let live=false;
  const arm=function(){live=true};
  ['pointerdown','touchstart','keydown'].forEach(function(ev){
    window.addEventListener(ev,arm,{once:true,capture:true,passive:true});
  });
  requestAnimationFrame(function(){requestAnimationFrame(function(){
    try{document.documentElement.classList.add('motion-live')}catch(e){}
  })});

  const last=new WeakMap();
  function num(el){
    const t=String(el.textContent).replace(/[^0-9.\-]/g,'');
    return t===''?null:parseFloat(t);
  }
  function tween(el,from,to){
    if(el._tw)return;
    const t0=performance.now(),d=260;
    el._tw=1;
    (function step(t){
      const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);
      const v=Math.round(from+(to-from)*e);
      el._tw=2;
      el.textContent=String(v);
      el._tw=1;
      if(k<1)requestAnimationFrame(step);else el._tw=0;
    })(t0);
  }
  function watch(root){
    if(!root||root.__mw)return;
    root.__mw=1;
    const els=root.querySelectorAll('.sc b,.lt b,#pcn,.pr');
    els.forEach(function(el){const v=num(el);if(v!==null)last.set(el,v)});
    const mo=new MutationObserver(function(ms){
      ms.forEach(function(m){
        const el=m.target.nodeType===1?m.target:m.target.parentElement;
        if(!el||el._tw||!live)return;
        if(!/^(B|SPAN|DIV)$/.test(el.tagName))return;
        const to=num(el),from=last.get(el);
        if(to===null)return;
        last.set(el,to);
        if(from===null||from===to)return;
        if(el.id==='pcn'){el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}
        /* only pure numbers are tweened: a price reads "250 ج", and rewriting
           its text would drop the currency */
        if(!/^[0-9][0-9,.\-]*$/.test(String(el.textContent).trim()))return;
        if(Math.abs(to-from)<1)return;
        tween(el,from,to);
      });
    });
    els.forEach(function(el){mo.observe(el,{childList:true,characterData:true,subtree:true})});
  }
  let wraf=0;
  new MutationObserver(function(){
    if(wraf)return;
    wraf=requestAnimationFrame(function(){
      wraf=0;
      try{watch(document.getElementById('view'));watch(document.querySelector('#modal .sh'))}catch(e){}
    });
  }).observe(document.body,{childList:true,subtree:true});

  /* ---- اتجاه الحركة: تقدّم لقدام ولا رجوع لورا ---- */
  const ORD=['inv','sales','stk'];
  function idx(t){try{return ORD.indexOf(t)}catch(e){return -1}}
  function mark(back){
    const v=document.getElementById('view');
    if(!v)return;
    v.classList.remove('pushin','popin');
    void v.offsetWidth;
    v.classList.add(back?'popin':'pushin');
  }
  document.addEventListener('click',function(e){
    const t=e.target&&e.target.closest?e.target.closest('.tabs button'):null;
    if(!t)return;
    const was=idx(tab);
    setTimeout(function(){mark(idx(tab)<was&&was>=0)},0);
  },true);
  window.addEventListener('popstate',function(){mark(true)});

  /* ---- خروج الشيت: نفس إحساس السحب، من زرار الرجوع والخلفية ----
     The app closes a sheet by wiping #modal, and the nav stack reads #modal
     right after, so the real node has to go at once. We animate a clone on
     top of it instead: the app sees a closed sheet, the eye sees it leave. */
  if(!RM){
    const ghostOut=function(){
      const ov=document.querySelector('#modal .ov');
      if(!ov)return;
      const g=ov.cloneNode(true);
      g.style.cssText='position:fixed;inset:0;z-index:60;pointer-events:none;margin:0';
      const gs=g.querySelector('.sh');
      if(gs){gs.classList.add('settle');gs.style.transform='none'}
      document.body.appendChild(g);
      requestAnimationFrame(function(){
        if(gs)gs.style.transform='translate3d(0,100%,0)';
        g.classList.add('closing');
      });
      setTimeout(function(){try{g.remove()}catch(e){}},240);
    };
    const wrap=function(fn){
      return function(){
        try{ghostOut()}catch(e){}
        return fn.apply(this,arguments);
      };
    };
    try{ if(typeof closeNow==='function')closeNow=wrap(closeNow) }catch(e){}
    try{ if(typeof SHEETS==='object'&&SHEETS&&typeof SHEETS.close==='function')SHEETS.close=wrap(SHEETS.close) }catch(e){}
    try{ if(typeof SHEETS==='object'&&SHEETS&&typeof SHEETS.closeNow==='function')SHEETS.closeNow=wrap(SHEETS.closeNow) }catch(e){}
  }

  /* ---- سحب الشيت لتحت: يتبع الصبع، ويهبط لو عدّ النص ---- */
  let drag=null;
  const nearEdge=x=>x<=26||x>=window.innerWidth-26;
  document.addEventListener('touchstart',function(e){
    if(RM||!e.touches||e.touches.length!==1)return;
    const t=e.touches[0];
    const sh=e.target&&e.target.closest?e.target.closest('.sh'):null;
    if(!sh||nearEdge(t.clientX))return;
    if(e.target.closest('input,select,textarea'))return;
    if(sh.scrollTop>0)return;
    drag={sh:sh,ov:sh.parentElement,y:t.clientY,x:t.clientX,t:Date.now(),dy:0,on:false};
  },{passive:true});
  document.addEventListener('touchmove',function(e){
    if(!drag||!e.touches||e.touches.length!==1)return;
    const dy=e.touches[0].clientY-drag.y, dx=Math.abs(e.touches[0].clientX-drag.x);
    if(!drag.on){
      if(dy<8||dy<dx)return;
      if(drag.sh.scrollTop>0){drag=null;return}
      drag.on=true;drag.sh.classList.add('drag');
    }
    drag.dy=Math.max(0,dy);
    drag.sh.style.transform='translate3d(0,'+drag.dy+'px,0)';
    if(drag.ov)drag.ov.style.opacity=String(Math.max(.25,1-drag.dy/420));
    if(e.cancelable)e.preventDefault();
  },{passive:false});
  function endDrag(){
    if(!drag)return;
    const d=drag;drag=null;
    if(!d.on)return;
    const dt=Math.max(1,Date.now()-d.t);
    const fast=d.dy/dt>0.55;
    d.sh.classList.remove('drag');
    if(d.dy>110||(fast&&d.dy>40)){
      d.sh.classList.add('settle');
      d.sh.style.transform='translate3d(0,100%,0)';
      if(d.ov)d.ov.classList.add('closing');
      setTimeout(function(){
        try{ if(typeof stepBack==='function'&&stepBack())return; }catch(e){}
        try{ closeNow() }catch(e){}
      },160);
    }else{
      d.sh.classList.add('settle');
      d.sh.style.transform='';
      if(d.ov)d.ov.style.opacity='';
      setTimeout(function(){d.sh.classList.remove('settle')},200);
    }
  }
  document.addEventListener('touchend',endDrag,{passive:true});
  document.addEventListener('touchcancel',endDrag,{passive:true});

  /* ---- رجوع واحد لكل ضغطة: الضغط المزدوج مايسيبش شاشة نصها متحرك ---- */
  try{
    if(typeof stepBack==='function'){
      const _step=stepBack;
      let lastStep=0;
      stepBack=function(){
        const now=Date.now();
        if(now-lastStep<260)return false;
        lastStep=now;
        return _step.apply(this,arguments);
      };
    }
  }catch(e){}
})();
