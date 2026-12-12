/* ---------- 15) عامل الخدمة: بيسجّل sw.js علشان المتصفح يعتبر الموقع تطبيق قابل للتثبيت ---------- */
(function(){
  try{
    if(!('serviceWorker' in navigator))return;
    if(location.protocol.indexOf('http')!==0)return;
    const reg=()=>{try{navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{})}catch(e){}};
    if(document.readyState==='complete')reg();else window.addEventListener('load',reg);
  }catch(e){}
})();
