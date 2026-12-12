/* The toast at the bottom of the page, with its undo button, and the delete
   that offers one. The element, the vibration and the store come from the page. */

export interface ToastDeps {
  $: (sel: string) => any;
  hap: (pattern: any) => void;
  ROLE: () => string;
  db: () => any;
  items: () => any[];
  stk: () => any[];
  expenses: () => any[];
}

export function createToast(pg: ToastDeps) {
  const $ = pg.$;
function toast(m,undo){const t=pg.$('#toast');t.textContent=m;t.classList.remove('in');void t.offsetWidth;t.style.display='flex';t.classList.add('in');pg.hap(undo?[14,40,14]:12);
  if(undo){const b=document.createElement('button');b.textContent='تراجع';b.className='tund';
    b.onclick=async()=>{b.disabled=true;clearTimeout(toast.h);try{await undo();t.textContent='اتراجع عن الحذف';pg.hap(18)}catch(e){t.textContent='التراجع فشل'}toast.h=setTimeout(()=>t.style.display='none',1800)};t.appendChild(b)}
  clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',undo?2500:2600)}
async function delDoc(c,id){if(pg.ROLE()==='staff'&&(c==='items'||c==='expenses'||c==='stock'))return toast('مش مسموح للموظف');const arr={items:pg.items(),stock:pg.stk(),expenses:pg.expenses()}[c],o=arr.find(x=>x.id===id);if(!o)return;const {id:_,...data}=o;
  await pg.db().collection(c).doc(id).delete();toast('اتحذفت',()=>pg.db().collection(c).doc(id).set(data))}
  return { toast, delDoc };
}
