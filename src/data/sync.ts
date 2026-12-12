/* The wiring at boot: start the local-first engine, wait for the sign-in, hand
   the engine to the server, then listen to every collection and put what comes
   back into the page's own variables.

   The engine itself is src/data/lf.ts. This file is only the order of those
   steps. Behaviour is unchanged: the part that calls start() still runs in the
   same place in the page, so the listeners start at the same moment. */

export interface SyncDeps {
  state: {
    db: any;
    items: any;
    sales: any;
    salesLoaded: any;
    stk: any;
    days: any;
    expenses: any;
    cfg: any;
    ready: any;
    thmMem: any;
    lastBk: any;
  };
  $: (sel: string) => any;
  LF: () => any;
  rnc: (coll: string) => void;
  autoClose: () => any;
  THM: () => any;
  applyTheme: () => void;
  bkBan: () => void;
}

export function createSync(pg: SyncDeps) {
  const st = pg.state;
  const $ = pg.$;
  const LF = pg.LF;

  function start() {
    (async () => {
    const sleep=ms=>new Promise(r=>setTimeout(r,ms));
    await Promise.race([pg.LF().init(),sleep(4000)]);
    const getReal=async()=>{try{return await window.__getFs()}catch(e){return null}};
    (async()=>{let r=null;while(!r){r=await getReal();if(!r)await sleep(8000)}
      const ok=await window.__roleGate();
      if(ok)pg.LF().attach(r)})();
    if(!pg.LF().hasCache())setTimeout(()=>{if(!st.ready&&!document.getElementById('diag'))pg.$('#view').innerHTML='<div class="empty">مش قادر أوصل لقاعدة البيانات. اتأكد من النت ومن قواعد Firestore.</div>'},12000);
    st.db=pg.LF().db;
    const er=()=>{};
    st.db.collection('items').onSnapshot(s=>{st.items=s.docs.map(d=>({id:d.id,...d.data()}));st.ready=true;pg.rnc('items')},er);
    st.db.collection('sales').onSnapshot(s=>{st.sales=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.ts-a.ts);st.salesLoaded=true;pg.rnc('sales');pg.autoClose()},er);
    st.db.collection('stock').onSnapshot(s=>{st.stk=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.ts-a.ts);pg.rnc('stock')},er);
    st.db.collection('days').onSnapshot(s=>{st.days=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.open-a.open);pg.rnc('days');pg.autoClose()},er);
    st.db.collection('expenses').onSnapshot(s=>{st.expenses=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.ts-a.ts);pg.rnc('expenses')},er);
    st.db.collection('cfg').onSnapshot(s=>{const d=s.docs.find(x=>x.id==='lists'),v=d?d.data():{};st.cfg={locs:v.locs||[],grps:v.grps||[],hg:v.hg||[],hl:v.hl||[],gn:v.gn||{},sz:v.sz||[]};{const th=s.docs.find(x=>x.id==='theme'),tm=th&&th.data().m;if(tm&&tm!==pg.THM()){st.thmMem=tm;try{localStorage.setItem('jard-theme',tm)}catch(e){}pg.applyTheme()}}{const bk=s.docs.find(x=>x.id==='backup');st.lastBk=bk?(+bk.data().ts||0):0}pg.bkBan();pg.rnc('cfg')},er);
    setInterval(pg.autoClose,30000);
    })();
  }

  return { start };
}
