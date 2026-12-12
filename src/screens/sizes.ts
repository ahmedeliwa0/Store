/* The size list: the ready-made size buttons the piece form offers, and the
 screen that edits them. The list lives in the config document, so this file
 reads and replaces it through the page, and the sheet frame comes in from the
 sheets module. Behaviour is unchanged. */

export interface SizesDeps {
$: (sel: string) => any;
esc: (s: any) => string;
norm: (s: any) => string;
toast: (m: string, undo?: any) => void;
db: () => any;
cfg: () => any;
setCfg: (v: any) => void;
sheet: (html: string, back?: any, lg?: boolean) => void;
close: () => void;
}

export function createSizesSheet(d: SizesDeps) {
const $ = d.$;
const esc = d.esc;
const norm = d.norm;
const toast = d.toast;
const sheet = d.sheet;
const close = d.close;
const CFG = { get v(): any { return d.cfg(); }, set v(x: any) { d.setCfg(x); } };

/* ---------- 10) قائمة المقاسات: مجموعة قابلة للضبط ---------- */
const SZ_PRESETS=[['مقاسات ملابس',['S','M','L','XL','XXL','3XL']],['أرقام',['38','40','42','44','46','48']],['أطفال',['2-3 سنين','4-5 سنين','6-7 سنين','8-9 سنين','10-11 سنين','12-13 سنة']],['أحذية',['38','39','40','41','42','43','44','45']]];
const szList=()=>(CFG.v.sz&&CFG.v.sz.length?CFG.v.sz:['S','M','L','XL','XXL']);
async function saveSzList(list){
  CFG.v={...CFG.v,sz:list};
  try{await d.db().collection('cfg').doc('lists').set({locs:CFG.v.locs||[],grps:CFG.v.grps||[],hg:CFG.v.hg||[],hl:CFG.v.hl||[],gn:CFG.v.gn||{},sz:list})}catch(e){toast('فشل حفظ المقاسات، جرب تاني')}}
function openSizes(back){
  const L=szList();
  sheet(`<div class="nm" style="font-size:17px">قائمة المقاسات</div><div class="sub">دي المقاسات اللي بتظهر كأزرار جاهزة وقت إضافة قطعة</div>
  <div class="chips" style="flex-wrap:wrap;overflow:visible;padding:10px 0">${L.map((s,i)=>`<span class="chip on">${esc(s)} <b data-szd="${i}" style="padding:0 4px">×</b></span>`).join('')||'<span class="sub">فاضية</span>'}</div>
  <div style="display:flex;gap:8px"><input id="szi" placeholder="مقاس جديد" style="flex:1 1 0;min-width:0"><button class="btn g" id="sza" style="white-space:nowrap">+ ضيف</button></div>
  <label>قوالب جاهزة</label><div class="chips" style="flex-wrap:wrap;overflow:visible;padding:0">${SZ_PRESETS.map((p,i)=>`<button class="chip" data-szp="${i}">${p[0]}</button>`).join('')}</div>
  <button class="btn" id="szok" style="width:100%;margin-top:14px;padding:14px">حفظ</button>`,()=>back?back():close());
  const save=async l=>{await saveSzList(l);openSizes(back)};
  document.querySelectorAll('[data-szd]').forEach(b=>b.onclick=()=>{const l=szList().slice();l.splice(+b.dataset.szd,1);save(l)});
  document.querySelectorAll('[data-szp]').forEach(b=>b.onclick=()=>save(SZ_PRESETS[+b.dataset.szp][1].slice()));
  $('#sza').onclick=()=>{const v=$('#szi').value.trim();if(!v)return;const l=szList().slice();if(l.some(x=>norm(x)===norm(v)))return toast('المقاس موجود');l.push(v);save(l)};
  $('#szi').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#sza').click()}};
  $('#szok').onclick=()=>{close();if(back)back()};
}


return { szList, saveSzList, openSizes };
}
