/* ---------- 15) تنظيف عامل الخدمة القديم: التطبيق ملف واحد ومش محتاج sw ---------- */
(function(){
  try{
    if(!('serviceWorker' in navigator))return;
    const clean=()=>{
      navigator.serviceWorker.getRegistrations().then(rs=>{
        if(!rs||!rs.length)return;
        Promise.all(rs.map(r=>{try{return r.unregister()}catch(e){return null}}))
          .then(()=>{try{if(window.caches&&caches.keys)return caches.keys().then(ks=>Promise.all(ks.map(k=>caches.delete(k))))}catch(e){}})
          .then(()=>{
            try{
              if(navigator.serviceWorker.controller&&!sessionStorage.getItem('sw-clean')){
                sessionStorage.setItem('sw-clean','1');location.reload();
              }
            }catch(e){}
          }).catch(()=>{});
      }).catch(()=>{});
    };
    if(document.readyState==='complete')clean();else window.addEventListener('load',clean);
  }catch(e){}
})();

