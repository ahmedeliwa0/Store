/* The users screen (admin only): who is in the database, their role, and the
   buttons that change it. The database handle and the signed-in uid are the
   ones 01-firebase puts on window; the sheet helpers come in below. Behaviour
   is unchanged. */

export interface UsersDeps {
  $: (sel: string) => any;
  toast: (m: string, undo?: any) => void;
  esc: (s: any) => string;
  copyTxt: (t: string) => void;
  sheet: (html: string, back?: any, lg?: boolean) => void;
  openAdvanced: () => void;
}

export function createUsers(pg: UsersDeps) {
  const $ = pg.$;
  const sheet = pg.sheet;

/* ---------- 12) المستخدمين والصلاحيات (للمسؤول بس) ---------- */
const ROLELBL=r=>r==='admin'?'مسؤول':r==='staff'?'موظف':r==='pending'?'بانتظار التفعيل':'بدون صلاحية';
function openUsers(){
  const fs=window.__rawFs&&window.__rawFs();
  if(!fs)return pg.toast('مفيش اتصال بقاعدة البيانات');
  pg.sheet(`<div class="nm" style="font-size:18px">المستخدمين والصلاحيات</div>
  <div class="sub">الصلاحية بتتقرأ من مستند users/{uid} في القاعدة، مش من الجهاز</div>
  <div class="sub" style="margin-top:8px;padding:9px;border:1px solid var(--bd);border-radius:10px;background:var(--card);line-height:1.9">عشان تضيف موظف: خليه يسجّل دخول بحسابه مرة واحدة من شاشة الدخول، وبعدها اسمه يظهر هنا «بانتظار التفعيل» — اضغط «موظف» وهو يشتغل على طول. مفيش حاجة تتعمل من الكونسول.</div>
  <div style="display:flex;gap:8px;align-items:center;margin-top:10px;padding:10px;border:1px solid var(--bd);border-radius:12px;background:var(--card)">
    <div class="grow" style="min-width:0"><div class="sub" style="font-size:12px">معرّفك (uid)</div>
    <div style="direction:ltr;text-align:start;unicode-bidi:isolate;font-size:12px;font-weight:700;word-break:break-all">${pg.esc(window.__myUid||'')}</div></div>
    <button class="btn g" id="ucopy" style="padding:8px 12px;font-size:13px;white-space:nowrap">نسخ</button></div>
  <div id="ul"><div class="empty">جاري التحميل…</div></div>
  <button class="btn g" id="uref" style="width:100%;margin-top:14px;padding:12px">تحديث</button>`,pg.openAdvanced,1);
  pg.$('#ucopy').onclick=()=>pg.copyTxt(window.__myUid||'');
  const load=()=>{
    pg.$('#ul').innerHTML='<div class="empty">جاري التحميل…</div>';
    fs.collection('users').get().then(s=>{
      const rk=r=>r==='pending'?0:r==='admin'?1:2;
      const list=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>rk(a.role)-rk(b.role));
      if(!list.length){pg.$('#ul').innerHTML='<div class="empty">مفيش مستخدمين</div>';return}
      pg.$('#ul').innerHTML=list.map(u=>{
        const me=u.id===window.__myUid;
        const mail=me?(window.USEREMAIL||u.email||''):(u.email||'');
        const bt=(r,l,cls)=>`<button class="chip ${u.role===r?'on':''}" data-ur="${pg.esc(u.id)}|${r}" ${me?'disabled style="opacity:.4"':''}>${l}</button>`;
        return `<div style="border:1px solid var(--bd);border-radius:12px;padding:10px;margin-top:10px;background:var(--card)">
          <div class="nm" style="font-size:14px">${pg.esc(mail||'بدون إيميل')}${me?' <span class="mut" style="font-size:12px">(أنت)</span>':''}</div>
          <div class="sub" style="direction:ltr;text-align:start;unicode-bidi:isolate;font-size:11px;word-break:break-all">${pg.esc(u.id)}</div>
          <div class="sub" style="margin-top:2px;font-weight:700">${ROLELBL(u.role)}</div>
          <div class="chips" style="flex-wrap:wrap;overflow:visible;padding:6px 0 0">${u.role==='pending'?bt('staff','فعّله موظف'):bt('staff','موظف')}${bt('admin','مسؤول')}${bt('pending','إيقاف')}</div></div>`}).join('');
      document.querySelectorAll('[data-ur]').forEach(b=>b.onclick=async()=>{
        const [uid,r]=b.dataset.ur.split('|');
        if(uid===window.__myUid)return pg.toast('مش تقدر تغيّر صلاحيتك بنفسك');
        b.disabled=true;
        try{await fs.collection('users').doc(uid).update({role:r});pg.toast('اتغيّرت لـ '+ROLELBL(r));load()}
        catch(e){pg.toast('فشل: '+((e&&e.code)||''));b.disabled=false}});
    }).catch(e=>{
      const c=String((e&&e.code)||'').replace('firestore/','');
      pg.$('#ul').innerHTML='<div class="empty">'+(c==='permission-denied'?'القواعد رافضة القراءة. انشر قواعد Firestore الأول.':'مش قادر أقرأ المستخدمين ('+pg.esc(c)+')')+'</div>'});
  };
  pg.$('#uref').onclick=load;load();
}


  return { openUsers, ROLELBL };
}
