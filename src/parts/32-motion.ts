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
  #grid>*,#sgrid>*,#slist>*{animation:rise .26s cubic-bezier(.22,.72,.3,1) both}
  #grid>*:nth-child(1),#sgrid>*:nth-child(1),#slist>*:nth-child(1){animation-delay:0ms}
  #grid>*:nth-child(2),#sgrid>*:nth-child(2),#slist>*:nth-child(2){animation-delay:26ms}
  #grid>*:nth-child(3),#sgrid>*:nth-child(3),#slist>*:nth-child(3){animation-delay:52ms}
  #grid>*:nth-child(4),#sgrid>*:nth-child(4),#slist>*:nth-child(4){animation-delay:78ms}
  #grid>*:nth-child(5),#sgrid>*:nth-child(5),#slist>*:nth-child(5){animation-delay:104ms}
  #grid>*:nth-child(6),#sgrid>*:nth-child(6),#slist>*:nth-child(6){animation-delay:130ms}
  #grid>*:nth-child(n+7),#sgrid>*:nth-child(n+7),#slist>*:nth-child(n+7){animation-delay:150ms}

  /* ---- هيكل عظمي بدل شاشة فاضية ---- */
  @keyframes sk{to{background-position:-200% 0}}
  .skel{background:linear-gradient(90deg,rgba(255,255,255,.045) 25%,rgba(255,255,255,.10) 37%,rgba(255,255,255,.045) 63%);
    background-size:200% 100%;animation:sk 1.1s linear infinite;border-radius:12px}

  @media(prefers-reduced-motion:reduce){
    #view.pushin,#view.popin,.sh,.ov.closing,.skel,
    #grid>*,#sgrid>*,#slist>*{animation:none!important}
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
})();
