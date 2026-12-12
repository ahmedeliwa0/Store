/* ---------- 1) تطبيع النص العربي: بحث ما بيفرقش بين أ/ا و ة/ه والأرقام العربي ---------- */

/* ---------- 2) CSV ---------- */
function downloadCSV(name,rows){
  const csv='\ufeff'+rows.map(r=>r.map(csvEsc).join(',')).join('\r\n');
  const b=new Blob([csv],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');
  a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),5000);toast('اتنزّل الملف: '+name)}

