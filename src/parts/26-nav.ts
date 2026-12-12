/* ---------- 14) سجل التنقل: السحب/الرجوع بيرجع خطوة في الشيتات وفي الصفحات ---------- */
var NAVSTK=[],NAVSKIP=0,NAVPOP=false,SWIPEBACK=0;
function navGuard(){try{if(!(history.state&&history.state.jardOv))history.pushState({jardOv:1},'')}catch(e){}}
function navPush(b,kind){
  if(NAVPOP)return;
  const up=(typeof b==='function')?b:null;
  const k=kind||'ov';
  const top=NAVSTK.length?NAVSTK[NAVSTK.length-1]:null;
  /* نفس الشيت بيتعاد رسمه (تغيير ثيم مثلاً) — نستبدل مكانه مش نضيف مستوى */
  if(k==='ov'&&NAVSTK.length&&top&&top.kind==='ov'&&!top.up&&!up){NAVSTK[NAVSTK.length-1]={kind:'ov',up:null};return}
  NAVSTK.push({kind:k,up});
  navGuard();
}
function navBack(){
  if(!NAVSTK.length){try{history.back()}catch(e){}return}
  if(history.state&&history.state.jardOv){try{history.back();return}catch(e){}}
  navPopNow();
}
function navPopNow(){
  if(!NAVSTK.length)return;
  const lv=NAVSTK.pop();
  NAVPOP=true;
  try{ lv&&lv.up?lv.up():closeNow() }catch(e){ try{closeNow()}catch(_){} }
  NAVPOP=false;
}
function navSync(){
  const m=document.getElementById('modal');
  if(m&&m.firstChild)return;
  while(NAVSTK.length&&NAVSTK[NAVSTK.length-1].kind==='ov')NAVSTK.pop();
}
/* استهلاك مستوى التاريخ بتاعنا مرة واحدة بس، بإيدينا */
function consumeGuard(){
  if(history.state&&history.state.jardOv){NAVSKIP++;try{history.back()}catch(e){NAVSKIP--}}
}
function navDrop(){navSync()}
/* مطابقة المكدس للواقع: بعد أي إغلاق مباشر (زرار رجوع جوه الشيت) — من غير انتظار popstate */
function navResync(){
  const m=document.getElementById('modal');
  const open=!!(m&&m.firstChild);
  if(open){
    if(!NAVSTK.length||NAVSTK[NAVSTK.length-1].kind!=='ov')navPush(null,'ov');
    return;
  }
  while(NAVSTK.length&&NAVSTK[NAVSTK.length-1].kind==='ov')NAVSTK.pop();
}
/* مستويات الصفحات (التبويبات) */
function viewState(){return {tab:tab,stab:stab,sview:sview}}
function applyView(v){
  if(!v)return;
  if(v.tab===tab&&v.stab===stab&&v.sview===sview)return;
  NAVPOP=true;
  try{tab=v.tab;stab=v.stab;sview=v.sview;editSales=false;render()}catch(e){}
  NAVPOP=false;
}
function viewPush(prev){
  /* الاستدعاء بيتحرس قبلها إن الصفحة اتغيرت فعلاً */
  if(!prev)return;
  navPush(function(){applyView(prev)},'view');
}
window.addEventListener('popstate',function(){
  if(NAVSKIP>0){NAVSKIP--;return}
  /* صدى سحبنا إحنا: المتصفح كمان عمل رجوع لنفس الحركة — ممنوع مستوى تاني */
  if(SWIPEBACK&&Date.now()-SWIPEBACK<900){SWIPEBACK=0;navGuard();return}
  if(!NAVSTK.length){
    /* رجوع النظام عند أول شاشة: التطبيق هو اللي بيقرر الخروج، مش المتصفح.
       بنرجّع الحارس مكانه علشان الصفحة ماتتسيبش، وبنسأل قبل الخروج */
    navGuard();
    if(typeof rootSwipe==='function')rootSwipe();
    return;
  }
  navPopNow();
  navSync();
  if(NAVSTK.length)navGuard();      /* لسه فيه مستوى تحته — نسلّح الرجوع تاني */
});

