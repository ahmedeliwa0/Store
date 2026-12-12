/* ===== Wiring: بدء التشغيل، وربط الشاشة بالمجموعات =====
   المحرك نفسه بقى موديول في src/data/lf.ts. اللي هنا هو الترتيب: نشغّل المحرك،
   نستنى الصلاحية، نوصّله بالسيرفر، وبعدها نسمع كل مجموعة ونحطها في متغيّرات
   الصفحة اللي الشاشات بتقرا منها. */
(async()=>{
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  await Promise.race([LF.init(),sleep(4000)]);
  const getReal=async()=>{try{return await window.__getFs()}catch(e){return null}};
  (async()=>{let r=null;while(!r){r=await getReal();if(!r)await sleep(8000)}
    const ok=await window.__roleGate();
    if(ok)LF.attach(r)})();
  if(!LF.hasCache())setTimeout(()=>{if(!ready&&!document.getElementById('diag'))$('#view').innerHTML='<div class="empty">مش قادر أوصل لقاعدة البيانات. اتأكد من النت ومن قواعد Firestore.</div>'},12000);
  db=LF.db;
  const er=()=>{};
  db.collection('items').onSnapshot(s=>{items=s.docs.map(d=>({id:d.id,...d.data()}));ready=true;rnc('items')},er);
  db.collection('sales').onSnapshot(s=>{sales=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.ts-a.ts);salesLoaded=true;rnc('sales');autoClose()},er);
  db.collection('stock').onSnapshot(s=>{stk=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.ts-a.ts);rnc('stock')},er);
  db.collection('days').onSnapshot(s=>{days=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.open-a.open);rnc('days');autoClose()},er);
  db.collection('expenses').onSnapshot(s=>{expenses=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.ts-a.ts);rnc('expenses')},er);
  db.collection('cfg').onSnapshot(s=>{const d=s.docs.find(x=>x.id==='lists'),v=d?d.data():{};cfg={locs:v.locs||[],grps:v.grps||[],hg:v.hg||[],hl:v.hl||[],gn:v.gn||{},sz:v.sz||[]};{const th=s.docs.find(x=>x.id==='theme'),tm=th&&th.data().m;if(tm&&tm!==THM()){thmMem=tm;try{localStorage.setItem('jard-theme',tm)}catch(e){}applyTheme()}}{const bk=s.docs.find(x=>x.id==='backup');lastBk=bk?(+bk.data().ts||0):0}bkBan();rnc('cfg')},er);
  setInterval(autoClose,30000);
})();

const RELV={inv:['items','cfg'],stk:['stock'],sales:['sales','days','expenses']};
