/* ===== Local-first layer: كل كتابة بتتحفظ فوراً على الجهاز وتتبعت للسيرفر في الخلفية ===== */
const LF=(()=>{
  const COLS=['items','sales','stock','days','expenses','cfg'];
  const mir={},loaded={},subs=[],dirty=new Set();
  COLS.forEach(c=>mir[c]=new Map());
  let real=null,idb=null,q=[],recent=[],seq=0,cache=false,netOk=true,fl=false,fails=0,ft=null,mt=null,wasOff=false,hadPend=false,bar=null;
  const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
  const sleepErr=ms=>new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),ms));
  /* IndexedDB بسيط */
  /* لو IndexedDB اتعلق لأي سبب، منستناش التطبيق كله عليه: بنكمل من غير كاش */
  const idbOpen=()=>Promise.race([new Promise(r=>{try{const o=indexedDB.open('jard-lf',1);o.onupgradeneeded=()=>o.result.createObjectStore('kv');o.onsuccess=()=>r(o.result);o.onerror=()=>r(null);o.onblocked=()=>r(null)}catch(e){r(null)}}),new Promise(r=>setTimeout(()=>r(null),2500))]);
  const kvGet=k=>new Promise(r=>{if(!idb)return r(null);try{const t=idb.transaction('kv').objectStore('kv').get(k);t.onsuccess=()=>r(t.result===undefined?null:t.result);t.onerror=()=>r(null)}catch(e){r(null)}});
  const kvSet=(k,v)=>new Promise(r=>{if(!idb)return r();try{const t=idb.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>r();t.onerror=()=>r();t.onabort=()=>r()}catch(e){r()}});
  const persistQ=()=>kvSet('q',q);
  const saveMir=()=>{clearTimeout(mt);mt=null;const cols={};COLS.forEach(c=>{if(loaded[c])cols[c]=[...mir[c]]});return kvSet('mir',{cols})};
  const saveMirSoon=()=>{if(!mt)mt=setTimeout(saveMir,500)};
  /* تطبيق عملية على نسخة */
  function apply(m,o){
    if(o.op==='delete')m.delete(o.id);
    else if(o.op==='set')m.set(o.id,clone(o.data));
    else{const cur=m.get(o.id);if(cur)m.set(o.id,{...cur,...clone(o.data)})}
  }
  /* النسخة اللي بتظهر في الشاشة = اللي جه من السيرفر + العمليات المنتظرة */
  function view(c){
    const m=new Map(mir[c]),now=Date.now();
    recent=recent.filter(x=>x.t>now-6000);
    for(const o of recent)if(o.c===c)apply(m,o);
    for(const o of q)if(o.c===c)apply(m,o);
    return m;
  }
  let es=false;
  function emit(c){if(c)dirty.add(c);if(es)return;es=true;queueMicrotask(()=>{es=false;const cs=[...dirty];dirty.clear();cs.forEach(push)})}
  function push(c){
    const l=subs.filter(s=>s.c===c);if(!l.length||!loaded[c])return;
    const v=view(c);let sig=null;try{sig=JSON.stringify([...v].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0))}catch(e){}
    const snap={docs:[...v].map(([id,d])=>({id,data:()=>d}))};
    l.forEach(s=>{if(sig!==null&&s.sig===sig)return;s.sig=sig;try{s.cb(snap)}catch(e){console.error(e)}});
  }
  /* كتابة محلية فورية */
  function write(c,id,op,data){
    q.push({n:++seq,c,id,op,data:clone(data),t:Date.now(),tries:0});
    emit(c);setTimeout(flush,0);
    return persistQ();
  }
  /* إرسال للسيرفر */
  const send=o=>{const d=real.collection(o.c).doc(o.id);return o.op==='delete'?d.delete():d[o.op](clone(o.data))};
  async function flush(){
    if(fl||!real||!q.length)return;fl=true;let bad=false;
    try{
      const g=new Map();q.slice().forEach(o=>{const k=o.c+'/'+o.id;if(!g.has(k))g.set(k,[]);g.get(k).push(o)});
      await Promise.all([...g.values()].map(async arr=>{
        for(const o of arr){
          try{
            await Promise.race([send(o),sleepErr(10000)]);
            q=q.filter(x=>x!==o);recent.push({...o,t:Date.now()});
            if(loaded[o.c])apply(mir[o.c],o);
          }catch(e){
            bad=true;o.tries=(o.tries||0)+1;
            if(navigator.onLine&&e&&e.message!=='timeout'&&o.tries>=6){q=q.filter(x=>x!==o);try{toast('عملية واحدة ماتزامنتش')}catch(_){}}
            break;
          }
        }
      }));
      await persistQ();saveMirSoon();
    }finally{fl=false}
    if(bad){fails++;netOk=false;clearTimeout(ft);ft=setTimeout(flush,Math.min(3000*fails,20000))}
    else{fails=0;netOk=true;if(q.length)setTimeout(flush,0)}
    paintBar();
  }
  /* اشتراك السيرفر */
  function listen(c){
    let un=null,t=null;
    const go=()=>{
      try{un&&un()}catch(e){}
      try{
        un=real.collection(c).onSnapshot(s=>{
          const m=new Map();s.docs.forEach(d=>m.set(d.id,d.data()));
          mir[c]=m;loaded[c]=true;netOk=true;saveMirSoon();emit(c);
          try{const E=window.__cerr=window.__cerr||{};delete E[c];if(!Object.keys(E).length)window.__diagOk()}catch(_){}
        },err=>{netOk=false;paintBar();try{const cd=String((err&&(err.code||err.message))||'?').replace('firestore/','');(window.__cerr=window.__cerr||{})[c]=cd;window.__diag(cd)}catch(_){}clearTimeout(t);t=setTimeout(go,8000)});
      }catch(e){netOk=false;clearTimeout(t);t=setTimeout(go,8000)}
    };
    go();
    window.addEventListener('online',()=>{clearTimeout(t);go()});
  }
  function attach(r){if(real||!r)return;real=r;COLS.forEach(listen);flush()}
  /* شريط الحالة */
  function paintBar(){
    if(!bar)return;
    const off=!navigator.onLine||!netOk,n=q.length;
    let txt='',bg='';
    if(off){wasOff=true;if(n)hadPend=true;
      txt='النت قاطع — كمّل شغل عادي، كله بيتحفظ على الجهاز'+(n?' ('+n+' في الانتظار)':'');bg='#ff6b7d'}
    else if(n&&Date.now()-q[0].t>3000){txt='جاري مزامنة '+n+' عملية…';bg='#f4b740'}
    else if(wasOff&&!n){wasOff=false;try{toast(hadPend?'اتزامن كل الشغل ✓':'النت رجع ✓')}catch(e){}hadPend=false}
    bar.style.display='none';
  }
  async function init(){
    idb=await idbOpen();
    const m=await kvGet('mir');
    if(m&&m.cols)COLS.forEach(c=>{if(m.cols[c]){mir[c]=new Map(m.cols[c]);loaded[c]=true;cache=true}});
    const sq=await kvGet('q');
    if(Array.isArray(sq)&&sq.length){q=sq;seq=Math.max(...q.map(o=>o.n||0));cache=true}
    const h=document.querySelector('header');
    bar=document.createElement('div');bar.id='netbar';
    bar.style.cssText='display:none;text-align:center;font-size:13px;font-weight:700;color:#07070c;padding:5px 10px;margin:-10px -14px 8px';
    (h||document.body).prepend(bar);
    window.addEventListener('online',()=>{netOk=true;fails=0;clearTimeout(ft);flush();paintBar()});
    window.addEventListener('offline',()=>{netOk=false;paintBar()});
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveMir();else{flush();paintBar()}});
    setInterval(()=>{if(q.length)flush();paintBar()},3000);
    paintBar();
  }
  const db={collection:c=>({
    doc:id=>({set:d=>write(c,id,'set',d),update:d=>write(c,id,'update',d),delete:()=>write(c,id,'delete')}),
    onSnapshot:(cb)=>{const s={c,cb};subs.push(s);if(loaded[c])emit(c);return()=>{const i=subs.indexOf(s);if(i>=0)subs.splice(i,1)}}
  })};
  return {init,attach,db,hasCache:()=>cache,pending:()=>q.length,_flush:flush};
})();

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
