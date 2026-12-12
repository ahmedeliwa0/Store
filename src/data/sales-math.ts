/* The sales maths and formatting: what a piece cost, what a sale earned, the
   day a sale belongs to, and how a line and a date read.

   The pieces, the expenses and the days come from the page; everything else is
   a function of its arguments. The screens stay in the sales part for now.
   Behaviour is unchanged. */

import { szS } from '../data/variants';

export interface SalesMathDeps {
  items: () => any[];
  expenses: () => any[];
  days: () => any[];
}

export function createSalesMath(pg: SalesMathDeps) {
const costOf=s=>{if(s.cost!=null&&s.cost!==''&&!isNaN(+s.cost))return +s.cost;const it=pg.items().find(x=>x.id===s.itemId);return it&&it.cost!=null&&it.cost!==''&&!isNaN(+it.cost)?+it.cost:null};
function profitOf(S){let p=0,b=0,m=0;S.forEach(s=>{const c=costOf(s);if(c==null){if(!s.ret)m++;return}if(s.ret){p+=s.price-(+s.refund||0)}else{p+=s.price-c;b+=s.price}});return{p,b,m}}
const exSum=f=>pg.expenses().filter(e=>f(e.ts)).reduce((a,e)=>a+(+e.amount||0),0);
const toLocal=ts=>{const d=new Date(ts);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)};
function monthWeeks(y0,m0){const n=new Date(),y=y0??n.getFullYear(),m=m0??n.getMonth(),ld=new Date(y,m+1,0).getDate(),st=[1];for(let d=8;d<=ld;d+=7)st.push(d);const k=st.length;return st.slice(0,k).map((a,i)=>[a,i<k-1?st[i+1]-1:ld])}
const eod=ts=>{const e=new Date(ts);e.setHours(23,59,59,999);return e.getTime()};
function dayKey(ts){const d=pg.days().find(x=>ts>=x.open&&(!x.close||ts<=x.close));if(d)return d.id;const e=new Date(ts);e.setHours(0,0,0,0);return e.getTime()}
const fd=ts=>{const x=new Date(ts);return x.getDate()+'/'+(x.getMonth()+1)+'/'+x.getFullYear()};
function szRows(t,sz){if(t!=='both')return[[t==='age'?'العمر':'المقاس',sz]];const q=String(sz),k=q.lastIndexOf(' / ');return k<0?[['المقاس والعمر',q]]:[['المقاس',q.slice(0,k)],['العمر',q.slice(k+3)]]}
function lineSum(u){const m=new Map(),names=new Set(u.map(x=>x.name));u.forEach(x=>{const k=[x.name,x.st,x.size,x.color].join('|'),o=m.get(k);if(o)o.n++;else m.set(k,{x,n:1})});
  const a=[...m.values()].map(o=>`${names.size>1?o.x.name+' ':''}${szS(o.x.st,o.x.size)}${o.x.color?' '+o.x.color:''}${o.n>1?' ('+o.n+' قطع)':''}`);return a.length>4?a.slice(0,4).join(' • ')+' …':a.join(' • ')}

  return {
    costOf, profitOf, exSum, toLocal, monthWeeks, eod, dayKey, fd, szRows, lineSum,
  };
}
