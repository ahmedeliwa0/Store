/* ---------- 23) البطاقة بتفتح: القطعة بتكبر من مكانها في الشبكة ----------
   Opening a piece used to make the sheet rise from the bottom, so the thing he
   tapped and the thing that appeared were unrelated. Now the sheet starts as
   the card he touched and grows into place: the card is measured on the way in,
   and the sheet is animated from that rectangle to its own.

   It only changes where the sheet starts, not what it is: same sheet, same
   markup, same handlers. Any sheet opened from somewhere else still rises. */
(function(){
  if(document.getElementById('expand'))return;
  const st=document.createElement('style');st.id='expand';
  /* الشيت بيفتح بحركة "من تحت"؛ هنا بنلغيها عشان الحركة تبدأ من البطاقة */
  st.textContent=`#modal .sh.xp{animation:none!important}
  @media(prefers-reduced-motion:reduce){#modal .sh.xp{animation:none!important}}`;
  document.head.appendChild(st);

  const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  let from=null;

  /* بنقيس البطاقة قبل ما التطبيق يفتح الشيت (capture: قبل أي handler) */
  document.addEventListener('click',function(e){
    if(RM)return;
    const t=e.target as any;
    const card=t&&t.closest?t.closest('#view [data-id]'):null;
    if(!card)return;
    const r=card.getBoundingClientRect();
    if(!r.width||!r.height)return;
    from={x:r.left,y:r.top,w:r.width,h:r.height};
  },true);

  function grow(){
    const f=from;
    const sh=document.querySelector('#modal .sh') as any;
    if(!f||!sh)return;
    const r=sh.getBoundingClientRect();
    if(!r.width||!r.height)return;   /* لسه من غير مقاس: بنستنى الفريم اللي بعده */
    from=null;
    sh.classList.add('xp');
    /* مقياس واحد للناحيتين: الصورة جوه الشيت ماتتمطشش، والشيت بيطلع من
       ركن البطاقة اللي فوق يمين (RTL) وبيوصل لمكانه بالحجم الطبيعي */
    const s=Math.max(.12,f.w/r.width);
    const dx=(f.x+f.w)-(r.left+r.width), dy=f.y-r.top;
    const radius=getComputedStyle(sh).borderRadius;
    const oldOrigin=sh.style.transformOrigin;
    sh.style.transformOrigin='top right';
    try{
      const a=sh.animate([
        {transform:'translate3d('+dx+'px,'+dy+'px,0) scale('+s+')',borderRadius:'14px'},
        {transform:'translate3d(0,0,0) scale(1)',borderRadius:radius}
      ],{duration:300,easing:'cubic-bezier(.2,.9,.25,1)',fill:'both'});
      const done=()=>{sh.style.transformOrigin=oldOrigin};
      a.onfinish=done;setTimeout(done,420);
    }catch(e){sh.style.transformOrigin=oldOrigin}
    const ov=document.querySelector('#modal .ov');
    if(ov&&ov.animate){try{ov.animate([{opacity:0},{opacity:1}],{duration:220,easing:'linear'})}catch(e){}}
  }

  /* الشيت بيتحط في #modal في نفس الضغطة؛ بنستنى فريم واحد لحد ما يبقى عنده مقاس */
  const mo=new MutationObserver(function(){
    if(!from)return;
    requestAnimationFrame(function(){requestAnimationFrame(grow)});
  });
  try{mo.observe(document.getElementById('modal')||document.body,{childList:true})}catch(e){}
})();
