/* ---------- محرك الإيماءات: بديل Ionic ----------
   Ionic كان مستخدم في حاجتين بس: سحب الشيت لتحت والسحب من حرف الشاشة للرجوع.
   ده نفس العقد اللي كانوا بيستخدموه (canStart/onMove/onEnd مع startX/deltaX)،
   مكتوب على pointer events عشان يشتغل في المتصفح وفي الـ APK، ومن غير أي
   مكتبة. مفيش فيه أي حركة: هو بس بيقرا الصباع، والحركة بتفضل في الـ CSS. */
function miniGesture(o:any){
  let st:any=null;
  /* lock() معناها: التطبيق قرر إن السحبة دي بتاعته، فوقّف المتصفح عنها
     (سحب الرجوع من الحرف، والبوانينج) من غير ما نوقف السكرول العادي. */
  function touchBlock(e:any){ if(st&&st.lock&&e.cancelable)e.preventDefault() }

  function down(e:any){
    if(st)return;
    if(e.button!=null&&e.button!==0)return;
    if(!e.isPrimary)return;
    const probe:any={event:e,startX:e.clientX,startY:e.clientY,deltaX:0,deltaY:0};
    if(o.canStart&&!o.canStart(probe))return;
    st={id:e.pointerId,x0:e.clientX,y0:e.clientY,moved:false,lock:false};
    window.addEventListener('pointermove',move,{passive:true});
    window.addEventListener('pointerup',up,true);
    window.addEventListener('pointercancel',cancel,true);
    window.addEventListener('touchmove',touchBlock,{passive:false});
  }
  function move(e:any){
    if(!st||e.pointerId!==st.id)return;
    const dx=e.clientX-st.x0, dy=e.clientY-st.y0;
    if(!st.moved){
      if(Math.hypot(dx,dy)<(o.threshold||8))return;
      st.moved=true;
    }
    const v:any={event:e,startX:st.x0,startY:st.y0,deltaX:dx,deltaY:dy,currentX:e.clientX,currentY:e.clientY,
      lock(){ if(st)st.lock=true }};
    if(o.onMove)o.onMove(v);
  }
  function done(e:any,fire:boolean){
    if(!st)return;
    const s=st; st=null;
    window.removeEventListener('pointermove',move);
    window.removeEventListener('pointerup',up,true);
    window.removeEventListener('pointercancel',cancel,true);
    window.removeEventListener('touchmove',touchBlock,{passive:false} as any);
    const v:any={event:e,startX:s.x0,startY:s.y0,
      deltaX:(e&&e.clientX!=null)?e.clientX-s.x0:0,
      deltaY:(e&&e.clientY!=null)?e.clientY-s.y0:0,
      lock(){}};
    if(fire&&o.onEnd)o.onEnd(v);
  }
  function up(e:any){ if(!st||e.pointerId!==st.id)return; done(e,true) }
  function cancel(e:any){ if(!st||e.pointerId!==st.id)return; done(e,true) }

  o.el.addEventListener('pointerdown',down,{passive:true});
  return {
    enable(){ return this },
    destroy(){ o.el.removeEventListener('pointerdown',down); return this },
  };
}
