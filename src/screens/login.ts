/* Signing in: there is no confirmation screen and no account is picked for the
   user. When Firebase is there, the app opens with whatever account is signed
   in; the only exception is a session that comes back after the shop signed
   out, which is closed again instead of opening the app by itself.

   It reads nothing from the page, so it is a plain function the build calls.
   Behaviour is unchanged. */

export function startLoginWatch(): void {
  const g=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  const d=k=>{try{localStorage.removeItem(k)}catch(e){}};
  let started=false;
  function start(){
    if(started)return;
    if(!window.firebase||!firebase.auth)return;
    started=true;
    let auth;try{auth=firebase.auth()}catch(e){started=false;return}
    auth.onAuthStateChanged(u=>{
      if(!u){d('jard-out');return}
      /* لو كان سجّل خروج والجلسة رجعت لوحدها، نقفلها بدل ما التطبيق يفتح لوحده.
         أي حالة تانية: بندخل على طول بالحساب اللي موجود، من غير أي شاشة في النص. */
      if(g('jard-out')==='1'){
        const go=()=>{d('jard-out');try{location.replace(location.pathname+location.search)}catch(e){location.reload()}};
        try{auth.signOut().then(go).catch(go)}catch(e){go()}
      }
    });
  }
  const iv=setInterval(()=>{try{start()}catch(e){}if(started)clearInterval(iv)},300);
  setTimeout(()=>clearInterval(iv),30000);
}
