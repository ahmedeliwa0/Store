/* The chosen period: the two ends of the range the sales screen is showing,
   the week row under the year view, and the day chips under the month and week
   views. The chosen range, the chosen day and the weeks of a month all come
   from the page. Behaviour is unchanged. */

export interface PeriodDeps {
  range: () => string;
  wday: () => number;
  ywk: () => number;
  openDay: () => any;
  monthWeeks: (y?: number, wd?: number) => any[];
}

export function createPeriod(pg: PeriodDeps) {
function rng(){const d=new Date();d.setHours(0,0,0,0);
  if(pg.range()==='all')return[0,Infinity];
  if(pg.range()==='month'){d.setDate(1);if(pg.wday()>=0){const W=pg.monthWeeks(),w=W[pg.wday()]||W[W.length-1],a=new Date(d.getFullYear(),d.getMonth(),w[0]),e=new Date(d.getFullYear(),d.getMonth(),w[1]+1);return[a.getTime(),pg.wday()<W.length-1?e.getTime():Infinity]}return[d.getTime(),Infinity]}
  if(pg.range()==='year'){const y=d.getFullYear();if(pg.wday()>=0){const cm=pg.wday()===new Date().getMonth();if(pg.ywk()>=0){const W=pg.monthWeeks(y,pg.wday()),k=Math.min(pg.ywk(),W.length-1),w=W[k];return[new Date(y,pg.wday(),w[0]).getTime(),k===W.length-1&&cm?Infinity:new Date(y,pg.wday(),w[1]+1).getTime()]}const a=new Date(y,pg.wday(),1),e=new Date(y,pg.wday()+1,1);return[a.getTime(),cm?Infinity:e.getTime()]}return[new Date(y,0,1).getTime(),Infinity]}
  if(pg.range()==='week'){d.setDate(d.getDate()-(d.getDay()+1)%7);
    if(pg.wday()>=0){d.setDate(d.getDate()+pg.wday());const e=new Date(d);e.setDate(e.getDate()+1);return[d.getTime(),e.getTime()]}
    return[d.getTime(),Infinity]}
  const cd=pg.openDay();return[cd?cd.open:d.getTime(),Infinity]}
function ywRow(){const W=pg.monthWeeks(new Date().getFullYear(),pg.wday());return `<div class="chips" id="ywk" style="padding-top:0"><button class="chip ${pg.ywk()<0?'on':''}" data-yw="-1">الشهر كله</button>${W.map((w,i)=>`<button class="chip ${pg.ywk()===i?'on':''}" data-yw="${i}">${i<4?'أسبوع '+(i+1)+' • '+w[0]+'-'+w[1]:Array.from({length:w[1]-w[0]+1},(_,k)=>w[0]+k).join(' . ')}</button>`).join('')}</div>`}
function dayChips(){if(pg.range()==='year'){const MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'],cm=new Date().getMonth();return `<div class="chips" id="dayc" style="padding-top:0"><button class="chip ${pg.wday()<0?'on':''}" data-wd="-1">السنة كلها</button>${MN.slice(0,cm+1).map((n,i)=>`<button class="chip ${pg.wday()===i?'on':''}" data-wd="${i}">${n}</button>`).join('')}</div>${pg.wday()>=0?ywRow():''}`}if(pg.range()==='month'){const W=pg.monthWeeks();return `<div class="chips" id="dayc" style="padding-top:0"><button class="chip ${pg.wday()<0?'on':''}" data-wd="-1">الشهر كله</button>${W.map((w,i)=>`<button class="chip ${pg.wday()===i?'on':''}" data-wd="${i}">${i<4?'أسبوع '+(i+1)+' • '+w[0]+'-'+w[1]:Array.from({length:w[1]-w[0]+1},(_,k)=>w[0]+k).join(' . ')}</button>`).join('')}</div>`}const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+1)%7);
  const nm=['السبت','الأحد','الإثنين','التلات','الأربع','الخميس','الجمعة'];
  return `<div class="chips" id="dayc" style="padding-top:0"><button class="chip ${pg.wday()<0?'on':''}" data-wd="-1">الأسبوع كله</button>${nm.map((n,i)=>{const x=new Date(d);x.setDate(x.getDate()+i);return `<button class="chip ${pg.wday()===i?'on':''}" data-wd="${i}">${n} ${x.getDate()}/${x.getMonth()+1}</button>`}).join('')}</div>`}
  return { rng, ywRow, dayChips };
}
