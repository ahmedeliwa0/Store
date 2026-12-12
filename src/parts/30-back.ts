/* ---------- 18) الرجوع خطوة واحدة: زرار «رجوع» والسحب من الحرف بنفس العملية ---------- */
function stepBack(){
  /* التطبيق بيتقفل/رايح للخلفية: ممنوع نرسم أي شيت */
  if(document.hidden||(window.__leaving&&Date.now()-window.__leaving<800))return false;
  const m=document.getElementById('modal');
  const open=!!(m&&m.firstChild);
  let acted=false;
  if(!open){
    /* مستويات شيتات قديمة من غير شيت ظاهر: تتشال بالسكات من غير ما نعيد رسمها */
    while(NAVSTK.length&&NAVSTK[NAVSTK.length-1].kind==='ov')NAVSTK.pop();
  }
  if(open){
    const top=NAVSTK.length?NAVSTK[NAVSTK.length-1]:null;
    if(top&&top.kind==='ov')NAVSTK.pop();
    NAVPOP=true;
    try{ if(top&&top.up)top.up(); else closeNow(); }catch(e){ try{closeNow()}catch(_){} }
    NAVPOP=false;
    acted=true;
  }else if(NAVSTK.length){
    navPopNow();acted=true;
  }
  if(!acted)return false;
  navResync();
  /* نستهلك مستوى التاريخ بتاعنا بإيدينا، من غير ما نستنى popstate */
  consumeGuard();
  return true;
}
(function(){
  const EDGE=26,MIN=70;
  let sx=0,sy=0,st=0;
  const edge=x=>x<=EDGE||x>=window.innerWidth-EDGE;
  document.addEventListener('touchstart',e=>{
    sx=0;
    if(!e.touches||e.touches.length!==1)return;
    const t=e.touches[0];
    if(!edge(t.clientX))return;
    sx=t.clientX;sy=t.clientY;st=Date.now();
  },{passive:true});
  document.addEventListener('touchend',e=>{
    if(!sx)return;
    if(document.hidden||(window.__leaving&&Date.now()-window.__leaving<800)){sx=0;return}
    const t=(e.changedTouches&&e.changedTouches[0])||null;
    const x0=sx,y0=sy,t0=st;sx=0;
    if(!t)return;
    const dx=t.clientX-x0,dy=Math.abs(t.clientY-y0),dt=Date.now()-t0;
    if(Math.abs(dx)<MIN||Math.abs(dx)<=dy*1.4||dt>900)return;
    SWIPEBACK=Date.now();
    stepBack();
  },{passive:true});
})();

