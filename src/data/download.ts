/* Saving a CSV to the device: the file the shop opens in Excel or Google
   Sheets. One function, no page state — the toast it shows on the way out is
   handed in. Behaviour is unchanged. */

import { csvEsc } from './text';

export function downloadCSV(name: string, rows: any[], toast: (m: string, undo?: any) => void): void {
  const csv='\ufeff'+rows.map(r=>r.map(csvEsc).join(',')).join('\r\n');
  const b=new Blob([csv],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');
  a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),5000);toast('اتنزّل الملف: '+name)}
