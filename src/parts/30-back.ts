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
/* السحب من الحرف بقى في 34-swipeback.ts: بيبدأ بعد مسافة النظام وبيحرّك
   الشاشة مع الصبع، وبيوصل لنفس stepBack ده — نفس اللي بيعمله زرار الرجوع. */

