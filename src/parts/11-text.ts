/* ---------- 1) تطبيع النص العربي: بحث ما بيفرقش بين أ/ا و ة/ه والأرقام العربي ---------- */
function norm(s){return String(s==null?'':s).toLowerCase()
  .replace(/[\u064B-\u0652\u0670\u0640\u200f\u200e]/g,'')
  .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ة/g,'ه')
  .replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))
  .replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
  .replace(/\s+/g,' ').trim()}

/* ---------- 2) CSV ---------- */
const csvEsc=v=>{const s=String(v==null?'':v);return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
function downloadCSV(name,rows){
  const csv='\ufeff'+rows.map(r=>r.map(csvEsc).join(',')).join('\r\n');
  const b=new Blob([csv],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');
  a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),5000);toast('اتنزّل الملف: '+name)}
const csvDate=ts=>{const d=new Date(ts),p=n=>String(n).padStart(2,'0');
  return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())};
const csvDay=ts=>{const d=new Date(ts),p=n=>String(n).padStart(2,'0');
  return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};

