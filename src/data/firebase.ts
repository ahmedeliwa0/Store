/* Firebase: the error bar, the Arabic diagnosis, the sign-in screen, the role
   gate, and the store handle the rest of the page talks to.

   The page tells it whether the shop is ready yet, so a diagnosis does not paint
   over a screen that has already loaded. Behaviour is unchanged: the part that
   calls start() still runs in the same place in the page. */

export interface FirebaseDeps {
  ready: () => boolean;
}

export function createFirebase(pg: FirebaseDeps) {
  function start() {

/* ===== ربط Firebase ===== */
(function(){
  /* لو حصل خطأ في الصفحة بيظهر شريط أحمر بدل ما الشاشة تفضل فاضية */
  const show=m=>{try{let e=document.getElementById('errbar');if(!e){e=document.createElement('div');e.id='errbar';
    e.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:999;background:#ff6b7d;color:#07070c;font:13px/1.4 system-ui;padding:8px 12px;direction:rtl;text-align:center';
    e.onclick=()=>e.remove();document.body.appendChild(e)}e.textContent='خطأ: '+m+' (دوس هنا للإخفاء)'}catch(_){}};
  /* تشخيص بالعربي: بيقول المشكلة في الشبكة/الاستضافة ولا في القاعدة */
  const NF=['🔴 مشكلة في القاعدة','قاعدة Firestore مش متعملة. افتح Firebase ← Build ← Firestore Database ← Create database.'];
  const M={
    'sdk':['🔴 مشكلة في الشبكة أو الاستضافة','الصفحة فتحت (يعني الاستضافة شغالة) لكن مش قادر أحمّل Firebase. النت ضعيف أو Firebase محجوب على الشبكة دي — جرّب شبكة تانية.'],
    'permission-denied':['🔴 مشكلة في القاعدة (Firestore Rules)','القواعد رافضة. اتأكد إن القواعد منشورة في Firebase ← Firestore Database ← Rules، وإنك سجلت دخول بكلمة السر.'],
    'not-found':NF,'failed-precondition':NF,
    'unavailable':['🟠 مش قادر أوصل لسيرفر Firebase','النت ضعيف أو Firebase محجوب على الشبكة دي. هحاول تاني لوحدي.'],
    'unauthenticated':['🔴 مشكلة في إعدادات Firebase','الـ apiKey أو إعدادات firebaseConfig غلط.'],
    'resource-exhausted':['🟠 حد Firebase المجاني خلص','الحصة اليومية خلصت وهترجع بكرة.']
  };
  let cur=null;
  window.__diag=code=>{try{
    cur=code;const m=M[code]||['🔴 مشكلة غير معروفة','الكود: '+code];
    let e=document.getElementById('diag');
    if(!e){e=document.createElement('div');e.id='diag';
      e.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:998;color:#07070c;font:13px/1.5 system-ui;padding:10px 12px;border-radius:12px;direction:rtl;text-align:right;box-shadow:0 4px 20px #0008';
      document.body.appendChild(e)}
    e.style.background=m[0].indexOf('🟠')===0?'#f4b740':'#ff6b7d';
    e.innerHTML='<b></b><div></div>';e.firstChild.textContent=m[0];e.lastChild.textContent=m[1];
    let rd=false;try{rd=pg.ready()}catch(_){}
    if(!rd){const v=document.getElementById('view');if(v){v.innerHTML='<div class="empty"></div>';v.firstChild.textContent=m[0]+' — '+m[1]}}
  }catch(_){}};
  window.__diagOk=code=>{try{if(code&&cur!==code)return;cur=null;const e=document.getElementById('diag');if(e)e.remove()}catch(_){}};
  window.addEventListener('error',ev=>show(ev.message||'غير معروف'));
  window.addEventListener('unhandledrejection',ev=>show((ev.reason&&(ev.reason.message||ev.reason.code))||'غير معروف'));
})();
const firebaseConfig = {
  apiKey: "AIzaSyC6NThOIKYL_xUFI27Wxc108BMVXDvcDyA",
  authDomain: "store-8d97b.firebaseapp.com",
  projectId: "store-8d97b",
  storageBucket: "store-8d97b.firebasestorage.app",
  messagingSenderId: "371984829100",
  appId: "1:371984829100:web:caef6a4afc615cff0cad09"
};
/* لو عايز البيانات تتحفظ في مجموعات باسم تاني (مثلاً jard_items) اكتب بادئة هنا، سيبها فاضية للأسماء العادية */
const COLLECTION_PREFIX = "";
const FB_URLS=["https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js","https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore-compat.js","https://www.gstatic.com/firebasejs/10.12.5/firebase-auth-compat.js"];
/* الدور بييجي من مستند users/{uid} في Firestore — مفيش إيميل ثابت في الكود ومفيش دور محفوظ على الجهاز */
window.ROLE='none';window.UID='';window.__myUid='';window.USEREMAIL='';
(function(){
  const st=document.createElement('style');
  st.textContent='body.staff #tbk,body.staff #trl,body.staff #tdl,body.staff #dl,body.staff #dl2,body.staff #sd,body.staff #m2,body.staff #m3,body.staff #sdelsel,body.staff #clrs,body.staff #clrd,body.staff #xdl,body.staff #tusr,body.staff #trule,body.staff #trep{display:none!important}';
  document.head.appendChild(st);
})();
window.setRole=r=>{
  window.ROLE=(r==='admin'?'admin':r==='staff'?'staff':r==='pending'?'pending':'none');
  document.body.classList.toggle('staff',ROLE!=='admin');
  try{if(typeof render==='function')render()}catch(e){}
  /* لو الدرج مفتوح وقت ما الصلاحية اتحددت، نعيد رسمه فوراً بدل ما يفضل شكله قديم */
  try{if(document.getElementById('drw')&&typeof toolsSheet==='function')toolsSheet()}catch(e){}
};
(function(){
  const loadScript=u=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=u;e.async=true;e.onload=ok;e.onerror=()=>no(new Error('load'));document.head.appendChild(e)});
  let tryP=null,sdkP=null;
  /* Firebase بيتحمّل في الخلفية، فالتطبيق بيفتح فوراً حتى لو النت بطيء */
  const loadSdk=()=>{
    if(!sdkP)sdkP=Promise.race([(async()=>{
      if(!window.firebase)await loadScript(FB_URLS[0]);
      if(!firebase.firestore)await loadScript(FB_URLS[1]);
      if(!firebase.auth)await loadScript(FB_URLS[2]);
      if(!firebase.apps.length)firebase.initializeApp(firebaseConfig);
      return true})(),new Promise(r=>setTimeout(()=>r(null),15000))]).catch(e=>{console.error('Firebase load failed',e);return null}).then(r=>{if(!r){sdkP=null;window.__diag('sdk')}else window.__diagOk('sdk');return r});
    return sdkP};
  const AMSG={
    'auth/wrong-password':'كلمة السر غلط',
    'auth/invalid-credential':'كلمة السر غلط (أو الحساب مش متعمل في Firebase ← Authentication)',
    'auth/invalid-login-credentials':'كلمة السر غلط (أو الحساب مش متعمل في Firebase ← Authentication)',
    'auth/user-not-found':'الحساب مش متعمل. ضيفه في Firebase ← Authentication ← Users',
    'auth/operation-not-allowed':'تسجيل الدخول بالإيميل مش مفعّل. فعّله في Firebase ← Authentication ← Sign-in method',
    'auth/too-many-requests':'محاولات كتير. استنى شوية وجرّب تاني',
    'auth/network-request-failed':'مفيش اتصال بالنت',
    'auth/invalid-api-key':'إعدادات Firebase غلط (apiKey)'};
  /* شاشة كلمة السر: بتظهر لو الجهاز مش مسجّل دخول، وبعد أول دخول الجهاز بيفتكر */
  const signIn=async()=>{
    const auth=firebase.auth();
    try{await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL)}catch(e){}
    const u=await new Promise(res=>{const un=auth.onAuthStateChanged(x=>{un();res(x)})});
    if(u){window.UID=u.uid;window.__myUid=u.uid;window.USEREMAIL=u.email||'';return}
    await new Promise(done=>{
      const ov=document.createElement('div');ov.id='lock';
      ov.style.cssText='position:fixed;inset:0;z-index:1000;background:#07070c;color:#efeef8;display:flex;align-items:center;justify-content:center;padding:24px;direction:rtl;font-family:inherit';
      const f=document.createElement('form');
      f.autocomplete='off';
      f.style.cssText='width:100%;max-width:340px;display:flex;flex-direction:column;gap:14px;text-align:center';
      const t1=document.createElement('div');t1.style.cssText='font-size:26px;font-weight:800';t1.textContent='إدارة المتجر';
      const t2=document.createElement('div');t2.style.cssText='color:#8f8ea8;font-size:13px;line-height:1.6';t2.textContent='سجّل دخول بحسابك. الصلاحية (مسؤول / موظف) بتتحدد من قاعدة البيانات.';
      const em=document.createElement('input');em.type='email';em.id='lkem';em.autocomplete='off';em.name='jard-u';em.placeholder='الإيميل';em.value='';
      em.style.cssText='font-size:16px;padding:14px;border-radius:14px;border:1px solid #252437;background:#12121c;color:#efeef8;text-align:center;outline:none;direction:ltr';
      const pw=document.createElement('input');pw.type='password';pw.id='lkpw';pw.autocomplete='new-password';pw.name='jard-p';pw.placeholder='كلمة السر';pw.value='';
      pw.style.cssText='font-size:18px;padding:14px;border-radius:14px;border:1px solid #252437;background:#12121c;color:#efeef8;text-align:center;outline:none';
      const bt=document.createElement('button');bt.type='submit';bt.id='lkbt';bt.textContent='دخول';
      bt.style.cssText='font-size:17px;font-weight:700;padding:14px;border-radius:14px;border:0;background:#6c63ff;color:#fff';
      const ms=document.createElement('div');ms.id='lkms';ms.style.cssText='min-height:20px;color:#ff6b7d;font-size:14px';
      f.appendChild(t1);f.appendChild(t2);f.appendChild(em);f.appendChild(pw);f.appendChild(bt);f.appendChild(ms);
      ov.appendChild(f);document.body.appendChild(ov);
      /* الشاشة بتفتح فاضية كل مرة: مفيش إيميل محفوظ ومفيش كلمة سر متعبّية من المتصفح */
      try{em.value='';pw.value=''}catch(_){}
      setTimeout(()=>{try{em.focus()}catch(_){}},50);
      setTimeout(()=>{try{em.value='';pw.value=''}catch(_){}},250);
      f.onsubmit=async ev=>{ev.preventDefault();
        const mail=em.value.trim();
        if(!mail){ms.textContent='اكتب الإيميل';return}
        if(!pw.value){ms.textContent='اكتب كلمة السر';return}
        bt.disabled=true;bt.textContent='...';ms.textContent='';
        try{const r=await auth.signInWithEmailAndPassword(mail,pw.value);
          window.UID=(r&&r.user&&r.user.uid)||'';window.__myUid=window.UID;window.USEREMAIL=(r&&r.user&&r.user.email)||mail;
          ov.remove();done()}
        catch(e){ms.textContent=AMSG[e&&e.code]||('خطأ: '+((e&&(e.code||e.message))||'؟'));bt.disabled=false;bt.textContent='دخول';pw.select()}}
    })};

  window.__logout=()=>{
  try{localStorage.removeItem('jard_role');localStorage.removeItem('jard-email')}catch(e){}
  /* علامة إنه سجّل خروج: لو الجلسة رجعت لوحدها بعد كده، البوت بيمسحها بدل ما يفتح بحساب تاني */
  try{localStorage.setItem('jard-out','1')}catch(e){}
  const go=()=>{try{location.replace(location.pathname+location.search)}catch(e){location.reload()}};
  try{firebase.auth().signOut().then(()=>{try{localStorage.removeItem('jard-out')}catch(e){}go()}).catch(go)}catch(e){go()}
};
  /* بوابة الصلاحية: الدور من users/{uid} — أول مسؤول بيتعمل من الكونسول بالـ uid */
  /* حساب صاحب المحل الوحيد اللي بيظهر له زرار التفعيل. أي حساب تاني بيتسجل pending وبس. */
  const OWNER_UID='6yqtWHAjZkP7pppc0bhflEpB4Tz1';
  window.__roleGate=async()=>{
    let fs;try{fs=firebase.firestore()}catch(e){return false}
    const u=firebase.auth().currentUser;
    if(!u)return false;
    window.__myUid=u.uid;window.UID=u.uid;window.USEREMAIL=u.email||'';
    const isOwner=u.uid===OWNER_UID;
    let role='',missing=false;
    try{
      const snap=await fs.collection('users').doc(u.uid).get();
      if(snap&&snap.exists){const d=snap.data()||{};role=String(d.role||'')}
      else missing=true;
    }catch(e){role=''}
    if(role==='admin'||role==='staff'){setRole(role);return true}
    /* مفيش مستند: بنسجّل الحساب بدور pending — ده الوحيد اللي القواعد المنشورة بتسمح بيه.
       كده صاحب المحل بيشوف الموظف في شاشة المستخدمين ويفعّله، والموظف نفسه مش قادر يرفع صلاحيته. */
    if(missing){
      try{
        await fs.collection('users').doc(u.uid).set({role:'pending',email:(u.email||''),ts:Date.now()});
        missing=false;role='pending';
      }catch(e){}
    }
    setRole(role||'none');showGate(role,missing,isOwner);return false;
  };
  function showGate(role,missing,isOwner){
    const RL=r=>r==='admin'?'مسؤول':r==='staff'?'موظف':r==='pending'?'بانتظار التفعيل':'مش محددة';
    try{const o=document.getElementById('gate');if(o)o.remove()}catch(e){}
    const ov=document.createElement('div');ov.id='gate';
    ov.style.cssText='position:fixed;inset:0;z-index:1001;background:#07070c;color:#efeef8;display:flex;align-items:flex-start;justify-content:center;padding:24px 18px;direction:rtl;font-family:inherit;overflow:auto';
    const wrap=document.createElement('div');wrap.style.cssText='width:100%;max-width:360px;display:flex;flex-direction:column;gap:12px;text-align:center';
    const h=document.createElement('div');h.style.cssText='font-size:21px;font-weight:800';h.textContent='الصلاحية لسه مش متفعّلة';
    const p=document.createElement('div');p.style.cssText='color:#8f8ea8;font-size:13px;line-height:1.8';
    p.textContent=isOwner
      ?(missing
        ?'دخلت بحساب صاحب المحل ('+(window.USEREMAIL||'')+') — لسه مفيش مستند صلاحية للحساب ده في القاعدة.'
        :'دخلت بحساب صاحب المحل ('+(window.USEREMAIL||'')+') — الصلاحية المتسجلة '+RL(role)+'.')
      :(missing
        ?'دخلت بحساب '+(window.USEREMAIL||'')+' — اتسجل حسابك، بس لسه محتاج تفعيل من صاحب المحل.'
        :'دخلت بحساب '+(window.USEREMAIL||'')+' — الحساب ده متسجل بصلاحية '+RL(role)+'، والتفعيل بيتم من صاحب المحل من شاشة المستخدمين والصلاحيات.');
    const box=document.createElement('div');box.style.cssText='background:#12121c;border:1px solid #252437;border-radius:12px;padding:10px;text-align:start';
    const lb=document.createElement('div');lb.style.cssText='color:#8f8ea8;font-size:12px';lb.textContent='معرّفك (uid)';
    const id=document.createElement('div');id.style.cssText='direction:ltr;text-align:left;unicode-bidi:isolate;font-size:12px;font-weight:700;word-break:break-all;margin-top:4px';id.textContent=window.__myUid||'';
    const cp=document.createElement('button');cp.textContent='نسخ المعرّف';cp.style.cssText='margin-top:8px;width:100%;border:1px solid #252437;background:#1b1840;color:#b7aeff;border-radius:9px;padding:9px;font:inherit;font-weight:700';
    cp.onclick=()=>{try{navigator.clipboard.writeText(window.__myUid||'');cp.textContent='اتنسخ ✓'}catch(e){}};
    box.appendChild(lb);box.appendChild(id);box.appendChild(cp);
    const steps=document.createElement('div');steps.style.cssText='color:#8f8ea8;font-size:12.5px;line-height:1.9;text-align:start;background:#12121c;border:1px solid #252437;border-radius:12px;padding:10px';
    steps.textContent='١) افتح Firebase ← Firestore Database ← Data ٢) مجموعة users ← Add document ٣) حط الـ uid فوق في خانة Document ID ٤) ضيف حقل role وقيمته admin ٥) ارجع هنا واضغط تحقق. وبعد كده انشر قواعد Firestore من جوه التطبيق (أدوات ← قواعد Firestore).';
    const bt=document.createElement('button');bt.textContent='تحقق تاني';bt.style.cssText='border:0;background:#6c63ff;color:#fff;border-radius:12px;padding:14px;font:inherit;font-weight:700;font-size:16px';
    bt.onclick=async()=>{bt.disabled=true;bt.textContent='…';const ok=await window.__roleGate();if(ok)location.reload();else{bt.disabled=false;bt.textContent='لسه مش متفعّلة — جرب تاني'}};
    const lo=document.createElement('button');lo.textContent='تسجيل خروج';lo.style.cssText='border:1px solid #252437;background:none;color:#8f8ea8;border-radius:12px;padding:12px;font:inherit';
    lo.onclick=()=>window.__logout&&window.__logout();
    wrap.appendChild(h);wrap.appendChild(p);
    if(isOwner){
      const bs=document.createElement('button');
      bs.textContent='أنا المسؤول — فعّل حسابي';
      bs.style.cssText='border:0;background:#6c63ff;color:#fff;border-radius:12px;padding:15px;font:inherit;font-weight:800;font-size:16px';
      const note=document.createElement('div');
      note.style.cssText='color:#cbb46a;font-size:12px;line-height:1.8;background:#1a1710;border:1px solid #3a3218;border-radius:10px;padding:9px;text-align:start';
      note.textContent='الزرار ده لصاحب المحل بس. القواعد المنشورة بتسمح للتطبيق يسجّل مستند بدور pending، مش يرفع الدور لـ admin من المتصفح.';
      const err=document.createElement('div');err.style.cssText='color:#ff9d9d;font-size:12px;line-height:1.7';
      bs.onclick=async()=>{
        bs.disabled=true;const t0=bs.textContent;bs.textContent='بيتفعّل…';err.textContent='';
        const fsx=firebase.firestore();
        try{
          await fsx.collection('users').doc(window.__myUid).set({role:'admin',email:(window.USEREMAIL||''),ts:Date.now()});
          bs.textContent='اتفعّل ✓';location.reload();return;
        }catch(e1){
          try{
            await fsx.collection('users').doc(window.__myUid).set({role:'pending',email:(window.USEREMAIL||''),ts:Date.now()});
            err.textContent='اتسجل حسابك بدور pending. القواعد المنشورة مش بتسمح للتطبيق يخليك مسؤول لوحده — غيّر role لـ admin مرة واحدة من الكونسول بالخطوات اللي تحت، وبعدها مش هتحتاجها تاني.';
          }catch(e2){
            err.textContent='مقدرتش أسجّل الحساب ('+((e2&&(e2.code||e2.message))||'مرفوض')+'). اتأكد من الاتصال، أو استخدم الـ uid والخطوات اللي تحت.';
          }
          bs.disabled=false;bs.textContent=t0;
        }
      };
      wrap.appendChild(bs);wrap.appendChild(note);wrap.appendChild(err);
    }else{
      const n2=document.createElement('div');
      n2.style.cssText='color:#cbb46a;font-size:12.5px;line-height:1.9;background:#1a1710;border:1px solid #3a3218;border-radius:10px;padding:10px;text-align:start';
      n2.textContent='مفيش زرار تفعيل هنا عن قصد: حساب الموظف بيتفعّل من حساب صاحب المحل، من شاشة المستخدمين والصلاحيات. لو انت صاحب المحل، اعمل تسجيل خروج وادخل بحسابك.';
      wrap.appendChild(n2);
    }
    if(isOwner){wrap.appendChild(box);wrap.appendChild(steps)}
    wrap.appendChild(bt);wrap.appendChild(lo);
    ov.appendChild(wrap);document.body.appendChild(ov);
  }
  window.__getFs=()=>{
    if(window.__fs)return Promise.resolve(window.__fs);
    if(!tryP)tryP=(async()=>{
      if(!await loadSdk()){tryP=null;return null}
      await signIn();
      const fs=firebase.firestore();
      try{fs.settings({ignoreUndefinedProperties:true,experimentalAutoDetectLongPolling:true})}catch(e){}
      window.__rawFs=()=>fs;
      window.__fs={collection:c=>fs.collection(COLLECTION_PREFIX+c)};
      return window.__fs})().catch(e=>{console.error(e);tryP=null;return null});
    return tryP};
  /* بدائل لمميزات كانت بتيجي من منصة النشر القديمة: الصور بتتخزن جوه البيانات، والنسخة الاحتياطية بتنزل كملف */
  window.claude={use:async n=>n==='downloads'?{save:async({filename,data})=>{
    const b=new Blob([data],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');
    a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}}:null};
})();

  }

  return { start };
}
