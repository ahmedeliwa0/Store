/* ---------- 38) سلايد التابات ----------
   المحتوى بيتبدّل بحركة أفقية واحدة: التاب القديم يخرج من ناحية، والجديد يدخل
   من الناحية التانية، والاتجاه على ترتيب التابات وفي اتجاه RTL.

   الحركة مش بتلمس الشاشة نفسها: الشاشة الحقيقية بتتقفل في مكانها (visibility
   بس، مفيش transform عليها) ونسختين فوقيها هما اللي بيتحركوا. عشان كده
   السكرول والـstate والـfixed (زرار الإضافة) والرجوع كلهم زي ما هم، وأول
   تحميل مفيهوش حركة لأنه مش ضغطة على تاب. */
(function(){
  if(document.getElementById('tabslide'))return;
  const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* ترتيب التابات زي ما هي على الشاشة في RTL: الأول على اليمين */
  const IDX={t1:0,t2:1,t3:2};
  const D=220,EASE='cubic-bezier(.22,1,.36,1)';

  const st=document.createElement('style');st.id='tabslide';
  st.textContent=`
  /* النسخة اللي بتتحرك: قد الشاشة، وبتمسك الـfixed اللي جواها في مكانه */
  .tsg{position:fixed;inset:0;z-index:4;overflow:hidden;pointer-events:none;
    background:var(--bg);will-change:transform;contain:paint}
  .tsg>main{position:relative;will-change:auto}
  @media(prefers-reduced-motion:reduce){.tsg{display:none}}`;
  document.head.appendChild(st);

  let layers=[],timer=0;

  function drop(){
    layers.forEach(function(w){try{w.remove()}catch(e){}});
    layers=[];
    const v=document.getElementById('view');
    if(v)v.style.visibility='';
    if(timer){clearTimeout(timer);timer=0}
  }

  /* نسخة من الشاشة القديمة أو الجديدة، متثبتة في نفس مكانها على الشاشة */
  function ghost(view,top){
    const w=document.createElement('div');
    w.className='tsg';
    const c=view.cloneNode(true);
    c.style.position='relative';
    c.style.top=top+'px';
    c.style.visibility='visible';
    w.appendChild(c);
    document.body.appendChild(w);
    layers.push(w);
    return w;
  }

  function slide(from,to){
    const v=document.getElementById('view');
    if(!v)return;
    const r=v.getBoundingClientRect();
    if(!r.width||!r.height)return;
    if(layers.length)drop();
    /* في RTL التاب اللي بعده على الشمال: القديم يخرج يمين والجديد يدخل من
       الشمال. رجوع لتاب قبل كده بالعكس. */
    const fwd=to>from;
    let old;
    try{
      old=ghost(v,r.top);
      v.style.visibility='hidden';
    }catch(e){drop();return}
    requestAnimationFrame(function(){
      try{
        const v2=document.getElementById('view');
        if(!v2){drop();return}
        const nw=ghost(v2,v2.getBoundingClientRect().top);
        nw.style.transform='translate3d('+(fwd?'-100%':'100%')+',0,0)';
        v2.style.visibility='';
        void nw.offsetWidth;
        old.style.transition='transform '+D+'ms '+EASE;
        nw.style.transition='transform '+D+'ms '+EASE;
        old.style.transform='translate3d('+(fwd?'100%':'-100%')+',0,0)';
        nw.style.transform='translate3d(0,0,0)';
        timer=setTimeout(drop,D+80);
      }catch(e){drop()}
    });
  }

  document.addEventListener('click',function(e){
    const t=e.target&&e.target.closest?e.target.closest('.tabs button'):null;
    if(!t||!(t.id in IDX))return;
    const cur=document.querySelector('.tabs button.on');
    const fi=cur?IDX[cur.id]:undefined,ti=IDX[t.id];
    if(fi===undefined||ti===undefined||fi===ti)return;
    if(RM)return;
    slide(fi,ti);
  },true);
})();
